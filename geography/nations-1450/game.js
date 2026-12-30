/* Nations of 1450: game engine and screens (version 2: economy, market prices, development, ideas, envoys and treaties,
   armies and wars, colonies and trading posts, rulers, random events, two game lengths). No libraries. Save: localStorage nations1450. */
(function () {
  var D = window.N1450, C = window.N1450_CARDS;
  var NAT = D.NATIONS, MIN = D.MINORS, R = D.R, LANES = D.LANES, IT = D.ITEMS, B = D.BUILD, ID = D.IDEAS;
  var KEY = 'nations1450';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rnd = Math.random;
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var S = null; /* the saved game */
  var GS = window.MWGame ? MWGame({ name: 'Nations of 1450', key: 'n1450', area: 'ss', site: 'Social Studies Lab',
    where: function () { return S && S.me ? NAT[S.me].s + ', ' + yearOf(S.t) : 'Choosing a nation'; },
    notes: function () { return S && S.me ? journalText() : ''; } }) : { answer: function () {}, run: function () {}, box: function () {}, student: function () { return null; } };

  /* ---------- time ---------- */
  function TURNS() { return S && S.mode === 'grand' ? 40 : 16; }
  function STEP() { return S && S.mode === 'grand' ? 2 : 5; }
  function K() { return STEP() / 5; } /* how much of a 5-year period one turn is */
  function yearOf(t) { return 1450 + STEP() * t; }
  function epochOf(t) { return Math.floor((yearOf(t) - 1450) / 5); }

  /* ---------- helpers ---------- */
  function hemi(id) { return NAT[id] ? NAT[id].h : MIN[id] ? MIN[id][3] : 'old'; }
  function nm(id) { return NAT[id] ? NAT[id].s : MIN[id] ? MIN[id][0] : 'nobody'; }
  function full(id) { return NAT[id] ? NAT[id].n : MIN[id] ? MIN[id][0] : 'nobody'; }
  function icon(id) { return NAT[id] ? NAT[id].i : MIN[id] ? MIN[id][1] : '❔'; }
  function col(id) { return NAT[id] ? NAT[id].col : '#8a8f98'; }
  function isMinor(id) { return !!MIN[id]; }
  function regionsOf(id) { return Object.keys(S.own).filter(function (r) { return S.own[r] === id; }); }
  function activeRegions(id) { return regionsOf(id).filter(function (r) { return !S.occ[r]; }); }
  function routesOf(id) { return S.routes.filter(function (p) { return p[0] === id || p[1] === id; }).map(function (p) { return p[0] === id ? p[1] : p[0]; }); }
  function hasRoute(a, b) { return S.routes.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); }); }
  function rel(a, b) { var n = S.N[a]; return n && n.rel[b] != null ? n.rel[b] : 0; }
  function addRel(a, b, v) { [[a, b], [b, a]].forEach(function (p) { var n = S.N[p[0]]; if (!n) return; n.rel[p[1]] = Math.max(-100, Math.min(100, Math.round(((n.rel[p[1]] || 0) + v) * 10) / 10)); }); }
  function has(id, idea) { return !!(S.N[id].ideas && S.N[id].ideas[idea]); }
  function natIdea(id) { return !!S.N[id].natIdea; }
  function focus(id, f) { return S.N[id].focus === f; }
  function lvl(r, k) { return (S.bld[r] && S.bld[r][k]) || 0; }
  function dev(r) { return S.dev[r] || 1; }
  function cap(id) {
    if (isMinor(id)) return 3;
    var m = 0; regionsOf(id).forEach(function (r) { m += lvl(r, 'market'); });
    return 2 + m + (has(id, 'gov1') ? 1 : 0) + (has(id, 'fairs') ? 1 : 0) + (has(id, 'seatrade') ? 1 : 0) + (focus(id, 'trade') ? 1 : 0) + (id === 'ottoman' && natIdea(id) ? 1 : 0);
  }
  function ordersMax(id) { return has(id, 'gov2') ? 3 : 2; }
  function envoysMax(id) { return 1 + (has(id, 'council') ? 1 : 0) + (id === 'cherokee' && natIdea(id) ? 1 : 0); }
  function maxRegiments(id) { var s = 3; regionsOf(id).forEach(function (r) { s += dev(r) + (S.colony[r] != null ? -1 : 0); }); return Math.max(3, s); }
  function strength(id) {
    var n = S.N[id]; if (!n) return 1;
    var s = n.st;
    activeRegions(id).forEach(function (r) { s += 2 * lvl(r, 'wall'); });
    Object.keys(n.items).forEach(function (k) { s += (IT[k][4].st || 0); });
    if (has(id, 'roads')) s += 2; if (has(id, 'drill')) s += 3; if (focus(id, 'defend')) s += 3;
    if (natIdea(id) && id === 'france') s += 3; if (natIdea(id) && id === 'wichita') s += 1;
    return Math.max(1, r1(s * (n.pop / 100)));
  }
  function bname(id, k) { return (B[k].names && B[k].names[id]) || B[k].n; }
  function lanesAt(r) { return LANES.filter(function (l) { return l[0] === r || l[1] === r; }); }
  function other(l, r) { return l[0] === r ? l[1] : l[0]; }
  function hasPort(id) { return regionsOf(id).some(function (r) { return lvl(r, 'port'); }); }
  function nextTo(a, b) { return regionsOf(a).some(function (r) { return lanesAt(r).some(function (l) { return S.own[other(l, r)] === b; }); }); }
  function allies(id) { return Object.keys(S.N[id].allies || {}).filter(function (o) { return regionsOf(o).length; }); }
  function newWorldItems(id) { var h = hemi(id); return Object.keys(S.N[id].items).filter(function (k) { return IT[k][2] !== h; }); }
  function price(g) { return Math.max(1, (D.PRICE[g] || 1) + (S.price[g] || 0)); }
  function goodsOf(id) { var g = []; activeRegions(id).forEach(function (r) { R[r][4].forEach(function (x) { if (g.indexOf(x) < 0) g.push(x); }); }); return g; }
  function goodsVal(r) { return R[r][4].reduce(function (s, g) { return s + price(g); }, 0); }
  function capital(id) { var st = S.N[id].start, rs = regionsOf(id); return st && st[0] && S.own[st[0]] === id ? st[0] : rs[0]; }
  function tkey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  function treaty(a, b) { return S.treaty[tkey(a, b)] || {}; }
  function setTreaty(a, b, k, v) { var t = S.treaty[tkey(a, b)] || (S.treaty[tkey(a, b)] = {}); t[k] = v; }
  function atWar(a, b) { return S.wars.some(function (w) { return (w.A.indexOf(a) >= 0 && w.B.indexOf(b) >= 0) || (w.A.indexOf(b) >= 0 && w.B.indexOf(a) >= 0); }); }
  function warsOf(id) { return S.wars.filter(function (w) { return w.A.indexOf(id) >= 0 || w.B.indexOf(id) >= 0; }); }
  function foodCap(id) { return has(id, 'stores') ? 50 : 30; }
  function hasRuler(id) { return !!D.RULERS[id]; }
  function rulerName(id, y) { var L = D.RULERS[id]; if (!L) return D.LEADS[id] || ''; var nmx = L[0][1]; L.forEach(function (x) { if (x[0] <= y) nmx = x[1]; }); return nmx; }

  /* ---------- new game ---------- */
  function blank(id) {
    var d = NAT[id], m = MIN[id];
    var n = { w: d ? d.w : 4, f: d ? d.f : 6, k: d ? d.k : 2, kE: 0, hm: d ? d.hm : 60, st: d ? d.st : m[2], nav: d ? d.nav : (hemi(id) === 'new' ? 0 : 1),
      tech: { farming: 0, gov: 0 }, ideas: {}, natIdea: 0, items: {}, met: {}, known: {}, reached: {}, rel: {}, allies: {}, pop: 100, epi: -1, epiDue: -1, contactT: -1, banned: d && d.banned ? 1 : 0,
      start: [], maxR: 0, traded: {}, cd: 0, orders: 0, envoys: 0, tax: 'normal', tol: 'welcoming', loan: 0, focus: '', posts: [], wonWars: 0, why: [] };
    if (n.nav >= 1) n.ideas.coast = 1; if (n.nav >= 2) n.ideas.ocean = 1;
    var base = hemi(id) === 'old' && !D.OLD_NO_BASE[id] ? D.START_ITEMS.old : [];
    base.concat(D.START_ITEMS[id] || []).forEach(function (k) { n.items[k] = 1; });
    return n;
  }
  function freshFields() { return { occ: {}, dev: {}, colony: {}, siege: {}, culture: {}, price: {}, treaty: {}, wars: [], truce: {}, tribute: [], epoch: -1, ruler: {}, gen: 0, evSeen: {} }; }
  function newGame(me, mode) {
    S = { v: 2, mode: mode === 'grand' ? 'grand' : 'classic', me: me, t: 0, own: {}, bld: {}, routes: [], N: {}, log: [], ex: [], q: { right: 0, total: 0 }, queue: [], news: [], done: false, contact: false, seed: Date.now() };
    var ff = freshFields(); Object.keys(ff).forEach(function (k) { S[k] = ff[k]; });
    Object.keys(NAT).concat(Object.keys(MIN)).forEach(function (id) { S.N[id] = blank(id); });
    Object.keys(R).forEach(function (r) { S.own[r] = R[r][3]; S.bld[r] = {}; S.culture[r] = R[r][3]; if (R[r][3]) S.N[R[r][3]].start.push(r); });
    Object.keys(R).forEach(function (r) { S.dev[r] = R[r][3] ? 2 : 1; });
    Object.keys(S.N).forEach(function (id) { var c = S.N[id].start[0]; if (c) S.dev[c] = 3; });
    ['beijing', 'nanjing', 'cairo', 'tenoch', 'vijay', 'cusco', 'constantinople', 'paris', 'venice'].forEach(function (r) { S.dev[r] = 4; });
    ['lisbon', 'seville', 'bristol', 'nanjing', 'guangzhou', 'venice', 'cairo', 'calicut', 'malacca', 'kilwa', 'anatolia'].forEach(function (r) { S.bld[r].port = 1; });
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
    var extra = { portugal: ['venice', 'mamluk', 'morocco', 'england', 'france', 'castile', 'granada'], castile: ['venice', 'mamluk', 'portugal', 'france', 'england', 'morocco', 'granada'], england: ['portugal', 'castile', 'france', 'venice'], france: ['england', 'castile', 'portugal', 'venice'],
      ottoman: ['venice', 'mamluk', 'byzantium', 'timurid', 'muscovy'], mali: ['morocco', 'mamluk', 'songhai'], ming: ['joseon', 'japan', 'malacca', 'timurid', 'calicut', 'kilwa'], kongo: [],
      mexica: ['tlaxcala', 'purepecha', 'totonac', 'maya'], inca: ['chimor', 'quitu'], haudenosaunee: ['wendat', 'chesapeake'], cherokee: ['coosa', 'chesapeake'], caddo: ['wichita', 'coosa'], wichita: ['caddo', 'pueblo'], taino: ['calusa', 'maya'] };
    Object.keys(extra).forEach(function (id) { extra[id].forEach(function (o) { S.N[id].met[o] = 1; S.N[o].met[id] = 1; regionsOf(o).forEach(function (r) { S.N[id].known[r] = 1; }); regionsOf(id).forEach(function (r) { S.N[o].known[r] = 1; }); }); });
    ['calicut', 'kilwa', 'malacca'].forEach(function (r) { S.N.ming.known[r] = 1; });
    ['azores'].forEach(function (r) { S.N.portugal.known[r] = 1; S.N.portugal.reached[r] = 1; S.N.castile.known[r] = 1; });
    Object.keys(S.N).forEach(function (a) { Object.keys(S.N[a].met).forEach(function (b) { if (S.N[a].rel[b] == null) S.N[a].rel[b] = 10; }); });
    D.REL.forEach(function (p) { if (S.N[p[0]] && S.N[p[1]]) { S.N[p[0]].rel[p[1]] = p[2]; S.N[p[1]].rel[p[0]] = p[2]; } });
    S.N.haudenosaunee.allies = {}; /* the Five Nations are one player */
    Object.keys(NAT).forEach(function (id) { S.ruler[id] = rulerName(id, 1450); });
    var n = S.N[me]; n.orders = ordersMax(me); n.envoys = envoysMax(me);
    S.queue.push({ k: 'intro' });
    S.queue.push({ k: 'focus', first: 1 });
    S.epoch = 0;
    queueCards(0);
    save();
  }

  /* ---------- saving (version 1 games are upgraded) ---------- */
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function upgrade(s) {
    if (s.v === 2) return s;
    var ff = freshFields(); Object.keys(ff).forEach(function (k) { if (s[k] == null) s[k] = ff[k]; });
    s.mode = 'classic'; s.epoch = s.t;
    Object.keys(R).forEach(function (r) { if (s.own[r] === undefined) s.own[r] = R[r][3]; if (!s.bld[r]) s.bld[r] = {}; if (s.dev[r] == null) s.dev[r] = R[r][3] ? 2 : 1; if (s.culture[r] === undefined) s.culture[r] = R[r][3]; });
    Object.keys(NAT).concat(Object.keys(MIN)).forEach(function (id) {
      var n = s.N[id]; if (!n) return;
      n.ideas = n.ideas || {}; if (n.nav >= 1) n.ideas.coast = 1; if (n.nav >= 2) n.ideas.ocean = 1; if (n.nav >= 3) n.ideas.stars = 1;
      if (n.tech) { if (n.tech.farming >= 1) n.ideas.farm1 = 1; if (n.tech.farming >= 2) n.ideas.farm2 = 1; if (n.tech.gov >= 1) n.ideas.gov1 = 1; if (n.tech.gov >= 2) n.ideas.gov2 = 1; }
      ['natIdea', 'loan', 'wonWars', 'envoys'].forEach(function (k) { if (n[k] == null) n[k] = 0; });
      n.tax = n.tax || 'normal'; n.tol = n.tol || 'welcoming'; n.focus = n.focus || ''; n.posts = n.posts || []; n.why = n.why || [];
      if (n.start && n.start[0] && s.dev[n.start[0]] < 3) s.dev[n.start[0]] = 3;
    });
    Object.keys(NAT).forEach(function (id) { s.ruler[id] = s.ruler[id] || ''; });
    s.N[s.me].envoys = 1;
    s.v = 2; s.upgraded = 1;
    return s;
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!s || !s.me || !NAT[s.me] || (s.v !== 1 && s.v !== 2)) return null; return upgrade(s); } catch (e) { return null; } }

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
  function news(txt, mine) { S.news.push({ t: S.t, x: txt, m: mine ? 1 : 0 }); S.log.push({ t: S.t, x: txt, m: mine ? 1 : 0 }); if (S.log.length > 400) S.log.shift(); }
  function exLog(txt, a, b) { S.ex.push({ t: S.t, x: txt }); var mine = a === S.me || b === S.me; if (mine || (S.N[S.me].met[a] || S.N[S.me].met[b]) && S.news.filter(function (e) { return e.ex; }).length < 4) { news(txt, mine); S.news[S.news.length - 1].ex = 1; } else S.exMore = (S.exMore || 0) + 1; }
  function knowsOf(id) { return id === S.me || S.N[S.me].met[id]; }

  /* ---------- economy ---------- */
  function taxMult(id) { var t = S.N[id].tax; return t === 'light' ? 0.75 : t === 'heavy' ? 1.3 : 1; }
  function routeValue(id, o) {
    var mine = goodsOf(id), add = goodsOf(o).filter(function (g) { return mine.indexOf(g) < 0; }).map(price).sort(function (a, b) { return b - a; }).slice(0, 2);
    var v = 0.6 + add.reduce(function (s, p) { return s + p * 0.25; }, 0);
    if (has(id, 'guilds')) v += 1; if (natIdea(id) && (id === 'england' || id === 'caddo')) v += 1;
    if (natIdea(id) && id === 'ottoman' && hemi(o) === 'old') v += 0.5;
    if (treaty(id, o).pact) v += 0.5;
    return r1(v);
  }
  function postValue(r) { return r1(1 + goodsVal(r) * 0.25); }
  function regionIncome(id, r) { var n = S.N[id]; var v = (0.3 * dev(r) + goodsVal(r) * 0.15 + lvl(r, 'market') * 1.5 + lvl(r, 'port') * (has(id, 'yards') ? 1.5 : 1)) * (n.pop / 100) * taxMult(id); if (has(id, 'taxrec')) v *= 1.2; return v; }
  function budget(id) {
    var n = S.N[id], rs = activeRegions(id), k = K(), inc = [], exp = [], food = [], fcost = 0, know = [];
    var tax = rs.reduce(function (s, r) { return s + regionIncome(id, r); }, 0); inc.push(['Taxes from your regions', tax]);
    var tr = routesOf(id).filter(function (o) { return !atWar(id, o); }).reduce(function (s, o) { return s + routeValue(id, o); }, 0); if (tr) inc.push(['Trade routes', tr]);
    var po = (n.posts || []).filter(function (r) { return S.own[r] && S.own[r] !== id && !atWar(id, S.own[r]); }).reduce(function (s, r) { return s + postValue(r); }, 0); if (po) inc.push(['Trading posts', po]);
    var host = 0; Object.keys(S.N).forEach(function (o) { (S.N[o].posts || []).forEach(function (r) { if (S.own[r] === id && o !== id) host += 1; }); }); if (host) inc.push(['Foreign trading posts in your lands', host]);
    var it = Object.keys(n.items).reduce(function (s, x) { return s + (IT[x][4].w || 0); }, 0); if (it) inc.push(['Cash crops', it]);
    if (natIdea(id) && (id === 'castile' || id === 'kongo')) inc.push([D.NATIDEA[id][0], 2]);
    S.tribute.forEach(function (tb) { if (tb.to === id) inc.push(['Tribute from ' + nm(tb.from), tb.amt]); if (tb.from === id) exp.push(['Tribute to ' + nm(tb.to), tb.amt]); });
    var tot = inc.reduce(function (s, x) { return s + x[1]; }, 0);
    if (has(id, 'banking')) { inc.push(['Banking', tot * 0.1]); }
    var up = n.st * ((has(id, 'drill') || (id === 'france' && natIdea(id))) ? 0.2 : 0.3); if (up) exp.push(['Army upkeep (' + n.st + ' regiments)', up]);
    if (n.loan) exp.push(['Loan interest', 1]);
    var p = n.pop / 100;
    rs.forEach(function (r) { fcost += 0.5 + 0.5 * dev(r); });
    var fr = rs.reduce(function (s, r) { return s + (1 + 0.5 * dev(r) + lvl(r, 'farm') * (2 + (id === 'mexica' && natIdea(id) ? 1 : 0)) + farming(id)) * p; }, 0); food.push(['Farms and fields', fr]);
    var fi = Object.keys(n.items).reduce(function (s, x) { return s + (IT[x][4].f || 0); }, 0); if (fi) food.push(['Crops and animals', fi]);
    if (focus(id, 'farm')) food.push(['Your leader\'s focus on farming', 2]);
    if (natIdea(id) && (id === 'mexica' || id === 'wichita')) food.push([D.NATIDEA[id][0], 2]);
    food.push(['Feeding your people', -fcost]);
    know.push(['Your people', 1]);
    var sc = rs.reduce(function (s, r) { return s + lvl(r, 'school') * (2 + (has(id, 'scholars') ? 1 : 0)); }, 0); if (sc) know.push(['Schools', sc]);
    var ik = Object.keys(n.items).reduce(function (s, x) { return s + (IT[x][4].k || 0); }, 0); if (ik) know.push(['Ideas from far away (like printing)', ik]);
    var dk = (has(id, 'writing') ? 1 : 0) + (has(id, 'math') ? 1 : 0); if (dk) know.push(['Writing and mathematics', dk]);
    if (focus(id, 'learn')) know.push(['Your leader\'s focus on learning', 1]);
    if (natIdea(id) && id === 'ming') know.push([D.NATIDEA[id][0], 2]); if (natIdea(id) && id === 'mali') know.push([D.NATIDEA[id][0], 1]);
    var sum = function (a) { return a.reduce(function (s, x) { return s + x[1]; }, 0); };
    return { inc: inc, exp: exp, food: food, know: know, w: (sum(inc) - sum(exp)) * k, f: sum(food) * k, k: sum(know) * k, k5: k };
  }
  function farming(id) { return (has(id, 'farm1') ? 1 : 0) + (has(id, 'farm2') ? 1 : 0); }
  function harmonyFactors(id) {
    var n = S.N[id], rs = regionsOf(id), f = [];
    if (n.f >= 8) f.push(['Plenty of food stored', 1]);
    if (rs.length > 4) f.push(['A large realm is harder to hold together', -(rs.length - 4)]);
    if (n.tax === 'light') f.push(['Light taxes', 1]); if (n.tax === 'heavy') f.push(['Heavy taxes', -3]);
    warsOf(id).forEach(function (w) { f.push(['War weariness (war with ' + nm(w.A.indexOf(id) >= 0 ? w.B[0] : w.A[0]) + ')', -2]); });
    var unrest = rs.filter(function (r) { return S.culture[r] && S.culture[r] !== id; }).length;
    if (unrest) f.push(['Regions with other peoples (' + (n.tol === 'welcoming' ? 'welcoming policy' : 'strict policy') + ')', n.tol === 'welcoming' ? -0.5 * unrest : -1.5 * unrest]);
    if (n.tol === 'strict') f.push(['Strict policy: your own people feel united', 1]);
    if (has(id, 'roads')) f.push(['Roads and bridges', 1]);
    if (focus(id, 'people')) f.push(['Your leader cares for the people', 1]);
    if (natIdea(id) && ['mali', 'inca', 'haudenosaunee', 'cherokee'].indexOf(id) >= 0) f.push([D.NATIDEA[id][0], 1]);
    if (S.occ && rs.some(function (r) { return S.occ[r]; })) f.push(['Enemy armies hold some of your lands', -3]);
    if (n.hm > 60) f.push(['People expect more as times get better', -Math.ceil((n.hm - 60) / 8)]);
    if (n.hm < 35) f.push(['People rally together in hard times', 2]);
    return f;
  }
  function production(id) {
    var n = S.N[id], rs = regionsOf(id); if (!rs.length) return;
    if (isMinor(id)) { /* small peoples just recover */ if (n.pop < 100) n.pop = Math.min(100, n.pop + 2 * K()); return; }
    var b = budget(id), k = K();
    n.w = r1(n.w + b.w); n.f = r1(n.f + b.f); n.k = r1(n.k + b.k); n.kE += b.k;
    var hf = harmonyFactors(id), dh = hf.reduce(function (s, x) { return s + x[1]; }, 0) * k;
    n.why = hf;
    if (n.f > foodCap(id)) n.f = foodCap(id);
    if (n.f < 0) { n.f = 0; dh -= has(id, 'stores') ? 4 : 8; n.why.push(['Famine: food ran out', has(id, 'stores') ? -4 : -8]); if (id === S.me) news('🍂 Your food ran out. People are hungry and unhappy.', 1); }
    if (n.w < 0) { if (id === S.me) news('💸 Your treasury is empty. Unpaid soldiers go home (regiments −2) and people are unhappy (harmony −5).', 1); n.w = 0; n.st = Math.max(1, n.st - 2); dh -= 5; }
    n.hm = Math.max(0, Math.min(100, Math.round(n.hm + dh)));
    if (n.pop < 100) n.pop = Math.min(100, Math.round(n.pop + 2 * k));
    if (n.st > maxRegiments(id) + 2) n.st = maxRegiments(id) + 2;
    n.maxR = Math.max(n.maxR, routesOf(id).length);
  }
  function growColonies() {
    Object.keys(S.colony).forEach(function (r) { var t0 = S.colony[r]; if (t0 == null) return; var age = (S.t - t0) * K(); if (S.dev[r] < 3 && age >= (S.dev[r]) * 3) { S.dev[r]++; if (S.own[r] === S.me) news('🏝️ Your colony on ' + R[r][0] + ' grows (development ' + S.dev[r] + ').', 1); } });
  }
  function spreadItems() {
    S.routes.forEach(function (p) {
      if (atWar(p[0], p[1])) return;
      [[p[0], p[1]], [p[1], p[0]]].forEach(function (q) {
        var a = S.N[q[0]], b = S.N[q[1]];
        Object.keys(a.items).forEach(function (k) {
          if (b.items[k] || k === 'caravel' && isMinor(q[1])) return;
          if (rnd() < 0.3 * K()) {
            b.items[k] = 1;
            if (IT[k][2] !== hemi(q[1])) exLog(IT[k][0] + ' ' + IT[k][1] + ' reach ' + full(q[1]) + ' through trade with ' + nm(q[0]) + '.', q[0], q[1]);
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
      Object.keys(near).forEach(function (o) { var m = S.N[o]; if (hemi(o) === 'new' && m.epi < 0 && m.epiDue < 0 && rnd() < near[o] * K()) { m.epiDue = S.t + 1; } });
    });
  }
  function epidemics() {
    Object.keys(S.N).forEach(function (id) {
      var n = S.N[id]; if (n.epiDue < 0 || n.epiDue > S.t || n.epi >= 0) return;
      n.epiDue = -1; n.epi = S.t;
      if (id === S.me) { S.queue.push({ k: 'epi' }); return; }
      n.pop = Math.round(n.pop * 0.6); n.hm = Math.max(0, n.hm - 15);
      if (knowsOf(id) || hemi(S.me) === 'new') news('🦠 A terrible sickness spreads through ' + full(id) + '. Many people die.', 0);
    });
  }
  function transfer(r, to, why) {
    var from = S.own[r]; if (from === to) return;
    S.own[r] = to; delete S.occ[r]; delete S.siege[r];
    if (from) { Object.keys(S.N[from].items).forEach(function (k) { if (!S.N[to].items[k] && rnd() < 0.5 && !(k === 'caravel')) { S.N[to].items[k] = 1; if (IT[k][2] !== hemi(to)) exLog(IT[k][0] + ' ' + IT[k][1] + ' reach ' + full(to) + '.', to, from); } }); }
    if (from && !regionsOf(from).length) { S.routes = S.routes.filter(function (p) { return p[0] !== from && p[1] !== from; }); S.wars.forEach(function (w) { w.A = w.A.filter(function (x) { return x !== from; }); w.B = w.B.filter(function (x) { return x !== from; }); }); S.wars = S.wars.filter(function (w) { return w.A.length && w.B.length; }); }
    reach(to, r);
    if (why) news(why, from === S.me || to === S.me);
  }

  /* history that happens in the world when nobody plays that nation (by 5-year period) */
  function scripted(t) {
    var me = S.me, ai = function (id) { return id !== me; }, nr = function (id, r) { return ai(id) && !S.N[id].reached[r]; };
    if (t === 1) { if (S.own.constantinople === 'byzantium') transfer('constantinople', 'ottoman', '🏛️ The Ottomans capture Constantinople (1453).'); if (S.own.bordeaux === 'england') transfer('bordeaux', 'france', '⚜️ France wins back Bordeaux and the Hundred Years\' War ends (1453).'); }
    if (t === 2) { ['venice', 'france'].forEach(function (id) { if (!S.N[id].items.printing) { S.N[id].items.printing = 1; if (knowsOf(id)) news('🖨️ Printing presses reach ' + nm(id) + '.', 0); } }); if (ai('mexica') && S.own.totonac === 'totonac') transfer('totonac', 'mexica', '🌼 The Mexica make the Totonac coast pay tribute.'); if (ai('portugal') && !S.own.capeverde) { S.own.capeverde = 'portugal'; S.colony.capeverde = S.t; reach('portugal', 'capeverde'); news('🏝️ Portugal settles the empty Cape Verde Islands.', 0); } if (ai('portugal') && !S.own.azores) { S.own.azores = 'portugal'; S.colony.azores = S.t; } }
    if (t === 4) { if (ai('inca') && S.own.chimor === 'chimor') transfer('chimor', 'inca', '☀️ The Inca bring Chimor into their empire (about 1470).'); if (nr('portugal', 'akan')) reach('portugal', 'akan'); }
    if (t === 5) { if (ai('castile')) { S.N.castile.st += 2; S.N.castile.hm += 8; } if (ai('mali') && S.own.djenne === 'mali') transfer('djenne', 'songhai', '🛶 Songhai takes Djenné from Mali (1473).'); S.N.portugal.items.printing = 1; S.N.castile.items.printing = 1; S.N.england.items.printing = 1; if (ai('portugal') && !S.own.saotome) { S.own.saotome = 'portugal'; S.colony.saotome = S.t; } }
    if (t === 6) { if (nr('portugal', 'soyo')) { reach('portugal', 'benin'); reach('portugal', 'soyo', 'by sea'); } }
    if (t === 7) { if (nr('portugal', 'cape')) reach('portugal', 'cape'); }
    if (t === 8) { if (ai('castile') && S.own.granada === 'granada') transfer('granada', 'castile', '🏰 Castile takes Granada (1492).'); if (nr('castile', 'lucayan')) { reach('castile', 'canaries'); reach('castile', 'lucayan', 'when its ships cross the Atlantic'); news('⛵ Ships from Castile cross the Atlantic and reach the Lucayan Islands (1492).', 0); } if (ai('inca') && S.own.quitu === 'quitu') transfer('quitu', 'inca', '☀️ The Inca conquer the lands around Quito.'); }
    if (t === 9) { if (nr('castile', 'ayiti')) { reach('castile', 'cuba'); reach('castile', 'ayiti'); } if (ai('castile') && S.own.canaries === 'guanche') transfer('canaries', 'castile', '🏝️ Castile completes its conquest of the Canary Islands (1496).'); if (nr('england', 'mikmaq')) { reach('england', 'mikmaq', 'when John Cabot crosses the Atlantic'); news('⛵ An English ship reaches North America (1497).', 0); } if (nr('portugal', 'calicut')) { reach('portugal', 'kilwa'); reach('portugal', 'calicut', 'when Vasco da Gama sails to India'); news('⛵ Portuguese ships reach Calicut in India (1498).', 0); } }
    if (t === 10) { if (nr('portugal', 'tupi')) { reach('portugal', 'tupi', 'when Cabral lands in Brazil'); news('⛵ Portuguese ships reach Brazil (1500).', 0); } if (ai('portugal') && S.N.portugal.reached.calicut && S.N.portugal.posts.indexOf('calicut') < 0) S.N.portugal.posts.push('calicut'); }
    if (t === 11) { if (ai('castile') && ai('taino') && S.own.ayiti === 'taino') transfer('ayiti', 'castile', '⛓️ Castile takes control of Ayiti (Hispaniola) and forces Taíno people to work in mines and fields.'); if (nr('france', 'mikmaq')) reach('france', 'mikmaq', 'when Breton fishermen reach Newfoundland'); }
    if (t === 12) { if (ai('castile') && ai('taino')) { ['boriken', 'cuba'].forEach(function (r) { if (S.own[r] === 'taino') transfer(r, 'castile', '⛓️ Castile takes control of ' + R[r][0] + '. Taíno people resist.'); }); } if (nr('portugal', 'malacca')) { reach('portugal', 'malacca', 'when its ships reach Malacca'); if (ai('portugal') && S.own.malacca === 'malacca') transfer('malacca', 'portugal', '⚓ Portugal captures Malacca (1511).'); } }
    if (t === 13) { if (nr('castile', 'calusa')) reach('castile', 'calusa', 'when Juan Ponce de León reaches Florida'); if (nr('castile', 'maya')) reach('castile', 'maya'); if (nr('portugal', 'guangzhou')) reach('portugal', 'guangzhou', 'when its ships reach China'); }
    if (t === 14) { if (nr('castile', 'tenoch')) { reach('castile', 'totonac'); reach('castile', 'tenoch', 'when Hernán Cortés lands'); } if (ai('castile') && ai('mexica') && S.own.tenoch === 'mexica' && S.N.castile.met.mexica) { transfer('tenoch', 'castile', '🏹 Tenochtitlan falls to the Spanish and their Indigenous allies (1521).'); if (S.own.tribute === 'mexica') transfer('tribute', 'castile'); } }
    if (t === 15) { var inca = S.N.inca; if (S.contact && inca.epi < 0 && inca.epiDue < 0) inca.epiDue = S.t; }
    D.PRICEFX.forEach(function (p) { if (p[0] === t) { S.price[p[1]] = (S.price[p[1]] || 0) + p[2]; if (p[3]) news('📈 Market news: ' + p[3], 0); } });
  }

  /* the computer's choices for nations nobody is playing */
  function aiTurn(id) {
    var n = S.N[id]; if (!regionsOf(id).length) return;
    var k = ordersMax(id), tries = 0, explorer = ['portugal', 'castile', 'england', 'france'].indexOf(id) >= 0;
    n.tax = n.hm < 40 ? 'light' : (n.w < 3 && n.hm > 60 ? 'heavy' : 'normal');
    while (k > 0 && tries++ < 8) {
      var opts = [];
      var free = cap(id) - routesOf(id).length;
      if (free > 0) {
        var ps = Object.keys(n.met).filter(function (o) { return regionsOf(o).length && !hasRoute(id, o) && rel(id, o) >= 0 && !atWar(id, o) && routesOf(o).length < cap(o); });
        if (ps.length) { ps.sort(function (a, b) { return rel(id, b) - rel(id, a); }); opts.push([6 + rnd() * 3, function () { doTrade(id, ps[0]); }]); }
      }
      var fr = frontier(id).filter(function (f) { var y = f.l[3] || 1450; return yearOf(S.t) >= y - 3; });
      if (fr.length && n.w >= 2) { var f = fr[Math.floor(rnd() * fr.length)]; opts.push([(explorer ? 6 : 3) + rnd() * 3, function () { doExplore(id, f); }]); }
      var bk = ['farm', 'market', 'school', 'wall', 'port'][Math.floor(rnd() * 5)], br = regionsOf(id).filter(function (r) { return lvl(r, bk) < 2 && (bk !== 'port' || R[r][5]); })[0];
      if (br && n.w >= bcost(id, br, bk) + 2) opts.push([4 + rnd() * 2, function () { doBuild(id, br, bk); }]);
      var dr = regionsOf(id).filter(function (r) { return dev(r) < 6; }).sort(function (a, b) { return dev(a) - dev(b); })[0];
      if (dr && n.w >= devCost(dr) + 3) opts.push([3 + rnd() * 2, function () { doDevelop(id, dr); }]);
      var av = Object.keys(ID).filter(function (x) { return canLearn(id, x) && n.k >= ideaCost(id, x); });
      if (!n.natIdea && n.k >= natCost()) av.push('nat');
      if (av.length) { var pick = av.filter(function (x) { return explorer && ID[x] && ID[x][2] === 'Sea'; })[0] || av[Math.floor(rnd() * av.length)]; opts.push([5 + rnd() * 2, function () { doLearn(id, pick); }]); }
      if (n.st < maxRegiments(id) * 0.6 && n.w >= 6) opts.push([3 + rnd() * 2 + (warsOf(id).length ? 5 : 0), function () { doRecruit(id); }]);
      if (n.hm < 45 && n.f >= 4) opts.push([5, function () { doFestival(id); }]);
      if (!opts.length) break;
      opts.sort(function (a, b) { return b[0] - a[0]; });
      opts[0][1](); k--;
    }
    /* envoys */
    var low = Object.keys(n.met).filter(function (o) { return rel(id, o) < 30 && regionsOf(o).length && !atWar(id, o); });
    if (low.length && rnd() < 0.6) addRel(id, low[Math.floor(rnd() * low.length)], 20);
    var friends = Object.keys(n.met).filter(function (o) { return rel(id, o) >= 70 && !n.allies[o] && regionsOf(o).length && !isMinor(o) && o !== S.me; });
    if (friends.length && rnd() < 0.2 && allies(id).length < 2) { var fo = friends[0]; n.allies[fo] = 1; S.N[fo].allies[id] = 1; if (knowsOf(id) && knowsOf(fo)) news('🤝 ' + nm(id) + ' and ' + nm(fo) + ' form an alliance.', 0); }
    if (n.loan && n.w > 15) { n.w -= 10; n.loan = 0; }
    /* rare wars against weaker, unfriendly neighbors */
    if (!warsOf(id).length && yearOf(S.t) > 1455 && rnd() < 0.05 * K()) {
      var tg = Object.keys(n.met).filter(function (o) { return regionsOf(o).length && rel(id, o) <= -30 && nextTo(id, o) && !S.truce[tkey(id, o)] && !treaty(id, o).kin && strength(id) >= strength(o) * 1.3; });
      if (tg.length) declareWar(id, tg[Math.floor(rnd() * tg.length)]);
    }
  }

  function ideaCost(id, x) {
    var c = ID[x][3], n = S.N[id];
    if (x === 'ocean') { if (n.items.astrolabe) c -= 2; if (n.items.caravel) c -= 3; }
    if (ID[x][2] === 'Sea' && has(id, 'math')) c -= 2;
    if (x === 'coast' && id === 'taino' && natIdea(id)) c = 0;
    if (routesOf(id).some(function (o) { return S.N[o].ideas && S.N[o].ideas[x]; })) c -= 2; /* ideas spread along trade routes */
    return Math.max(1, c);
  }
  function canLearn(id, x) { var n = S.N[id]; if (n.ideas[x]) return false; var need = ID[x][4]; return !need || !!n.ideas[need]; }
  function natCost() { return 7; }
  function techCost(id, tk) { var map = { nav: ['coast', 'ocean', 'stars'][S.N[id].nav], farming: ['farm1', 'farm2'][farming(id)], gov: has(id, 'gov2') ? null : has(id, 'gov1') ? 'gov2' : 'gov1' }; var x = map[tk]; return x && canLearn(id, x) ? ideaCost(id, x) : null; }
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
  function exploreCost(id, f) { return { w: f.l[2] >= 2 ? (id === 'portugal' && natIdea(id) ? 2 : 3) : 2, f: f.l[2] === 1 && id === 'taino' && natIdea(id) ? 0 : 1 }; }
  function doExplore(id, f) {
    var n = S.N[id], c = exploreCost(id, f); n.w -= c.w; n.f = Math.max(0, n.f - c.f);
    var chance = n.nav >= 3 || has(id, 'stars') ? 0.95 : 0.75; if (id === 'portugal' && natIdea(id)) chance += 0.1;
    var ok = f.l[2] < 2 || rnd() < chance;
    if (!ok) { if (id === S.me) news('🌊 Storms turn your expedition back before it reaches ' + R[f.to][0] + '. You can try again.', 1); return false; }
    var wasNew = !n.known[f.to];
    reach(id, f.to, 'on your expedition');
    if (id === S.me) news('🧭 Your explorers reach ' + R[f.to][0] + (wasNew ? ', a place your people had never heard of' : '') + '.', 1);
    else if (knowsOf(id) && S.N[S.me].known[f.to]) news('🧭 Explorers from ' + nm(id) + ' reach ' + R[f.to][0] + '.', 0);
    if (!S.own[f.to]) { S.own[f.to] = id; S.colony[f.to] = S.t; S.dev[f.to] = 1; if (id === S.me) news('🏝️ Nobody lives on ' + R[f.to][0] + '. Your people start a colony there.', 1); }
    return true;
  }
  function doAlly(id, o) { S.N[id].allies[o] = 1; S.N[o].allies[id] = 1; addRel(id, o, 10); if (o === S.me || id === S.me) news('🤝 ' + (id === S.me ? 'You and ' + full(o) : full(id) + ' and you') + ' are now allies.', 1); }
  function bcost(id, r, k) { var c = B[k].c * (lvl(r, k) + 1); if (k === 'port' && has(id, 'yards')) c -= 1; return c; }
  function doBuild(id, r, k) { S.N[id].w -= bcost(id, r, k); S.bld[r][k] = lvl(r, k) + 1; return true; }
  function devCost(r) { return 3 + 2 * dev(r); }
  function doDevelop(id, r) { S.N[id].w -= devCost(r); S.dev[r] = dev(r) + 1; return true; }
  function doLearn(id, x) {
    var n = S.N[id];
    if (x === 'nat') { n.k -= natCost(); n.natIdea = 1; return true; }
    n.k -= ideaCost(id, x); n.ideas[x] = 1;
    var fx = ID[x][6];
    if (fx.nav) n.nav = Math.max(n.nav, fx.nav);
    if (fx.farming) n.tech.farming = Math.max(n.tech.farming, fx.farming);
    if (fx.gov) { n.tech.gov = Math.max(n.tech.gov, fx.gov); if (fx.gov === 1) n.hm = Math.min(100, n.hm + 10); }
    return true;
  }
  function doRecruit(id) { var n = S.N[id], add = Math.min(3, Math.max(0, maxRegiments(id) - n.st)); if (!add) return false; n.w -= 4; n.st += add; return add; }
  function festGain(id) { var n = S.N[id]; return n.lastFest != null && (S.t - n.lastFest) * K() < 3 ? 4 : 10; }
  function doFestival(id) { var n = S.N[id], g = festGain(id); n.f -= 3; n.hm = Math.min(100, n.hm + g); n.lastFest = S.t; return true; }
  function contest(att, def) { return att * (0.7 + rnd() * 0.6) > def * (0.7 + rnd() * 0.6); }

  /* ---------- wars ---------- */
  function canReach(a, b) {
    var na = S.N[a];
    return regionsOf(a).some(function (r) { return lanesAt(r).some(function (l) { var o = S.own[other(l, r)]; return o === b && (l[2] <= na.nav) && (l[2] < 2 || hasPort(a)); }); }) ||
      (na.nav >= 2 && hasPort(a) && regionsOf(b).some(function (r) { return na.reached[r] && R[r][5]; }));
  }
  function declareWar(a, b) {
    var w = { A: [a], B: [b], score: 0, t0: S.t, last: '' };
    S.wars.push(w);
    allies(b).forEach(function (x) { if (x !== a && !atWar(x, b) && rel(x, a) < 50 && rnd() < 0.7 && !S.truce[tkey(x, a)]) { w.B.push(x); if (knowsOf(x)) news('🤝 ' + nm(x) + ' joins the war on the side of ' + nm(b) + '.', x === S.me || a === S.me); } });
    allies(a).forEach(function (x) { if (x !== b && w.B.indexOf(x) < 0 && rel(x, b) < 50 && rnd() < 0.5) { w.A.push(x); if (knowsOf(x)) news('🤝 ' + nm(x) + ' joins the war on the side of ' + nm(a) + '.', x === S.me || b === S.me); } });
    addRel(a, b, -40);
    Object.keys(S.N[a].met).forEach(function (x) { if (x !== b && w.A.indexOf(x) < 0) addRel(a, x, -5); });
    var involves = w.A.concat(w.B).indexOf(S.me) >= 0;
    if (involves && a !== S.me) S.queue.push({ k: 'warDeclared', by: a });
    else if (knowsOf(a) || knowsOf(b)) news('⚔️ ' + full(a) + ' goes to war with ' + full(b) + '.', involves);
    return w;
  }
  function sideStrength(side, foe) { return side.reduce(function (s, x, i) { var f = strength(x) * (i === 0 ? 1 : 0.6); if (i > 0 && !foe.some(function (e) { return canReach(x, e) || nextTo(x, e); })) f *= 0.5; return s + f; }, 0); }
  function regionValue(r) { return 10 + dev(r) * 3 + (S.N[S.own[r]] && S.N[S.own[r]].start[0] === r ? 10 : 0); }
  function warTurn(w) {
    var a = w.A[0], b = w.B[0]; if (!a || !b) return;
    var FA = sideStrength(w.A, w.B) * (0.75 + rnd() * 0.5), FB = sideStrength(w.B, w.A) * (0.75 + rnd() * 0.5), win = FA >= FB ? 'A' : 'B';
    var W = win === 'A' ? w.A : w.B, L = win === 'A' ? w.B : w.A, ratio = Math.max(FA, FB) / Math.max(1, Math.min(FA, FB));
    var lead = L[0]; S.N[lead].st = Math.max(1, S.N[lead].st - Math.max(1, Math.round(S.N[lead].st * 0.1)));
    w.score += (win === 'A' ? 1 : -1) * Math.round(6 * K() + 2);
    var txt = (win === 'A' ? nm(a) : nm(b)) + '\'s army wins a campaign';
    /* a siege: the winners press on an enemy region next to their lands (or lands they already hold) */
    var tgt = null;
    W.forEach(function (x) { if (tgt) return; regionsOf(x).concat(Object.keys(S.occ).filter(function (r) { return S.occ[r] === x; })).forEach(function (r) { lanesAt(r).forEach(function (l) { var o = other(l, r); if (!tgt && L.indexOf(S.own[o]) >= 0 && !S.occ[o] && (l[2] <= S.N[x].nav) && (l[2] < 2 || hasPort(x))) tgt = [o, x]; }); }); });
    if (!tgt) W.forEach(function (x) { if (tgt || S.N[x].nav < 2 || !hasPort(x)) return; L.forEach(function (e) { regionsOf(e).forEach(function (r) { if (!tgt && !S.occ[r] && R[r][5] && S.N[x].reached[r]) tgt = [r, x]; }); }); });
    if (tgt) {
      var r = tgt[0], walls = lvl(r, 'wall') + (has(S.own[r], 'walls') ? 1 : 0);
      S.siege[r] = (S.siege[r] || 0) + Math.max(10, (25 * Math.min(2, ratio) - walls * 10) * K() * 1.6);
      txt += ' and besieges ' + R[r][0];
      if (S.siege[r] >= 100) { S.occ[r] = tgt[1]; delete S.siege[r]; w.score += (win === 'A' ? 1 : -1) * regionValue(r); txt += '. ' + R[r][0] + ' surrenders and is now held by ' + nm(tgt[1]); }
    }
    w.last = txt + '.';
    w.A.concat(w.B).forEach(function (x) { S.N[x].hm = Math.max(0, S.N[x].hm - 0); });
    if (w.A.concat(w.B).indexOf(S.me) >= 0) news('⚔️ ' + w.last, 1); else if (knowsOf(a) && knowsOf(b) && rnd() < 0.5) news('⚔️ ' + w.last, 0);
  }
  function takeable(list) { return list.filter(function (r) { return r !== capital(S.own[r]); }); }
  function occBy(w, side) { var S2 = side === 'A' ? w.A : w.B, O = side === 'A' ? w.B : w.A; return Object.keys(S.occ).filter(function (r) { return S2.indexOf(S.occ[r]) >= 0 && O.indexOf(S.own[r]) >= 0; }); }
  function endWar(w, terms) {
    var a = w.A[0], b = w.B[0];
    (terms.take || []).forEach(function (r) { var to = S.occ[r]; transfer(r, to, '📜 ' + R[r][0] + ' passes to ' + nm(to) + ' in the peace treaty.'); });
    Object.keys(S.occ).forEach(function (r) { if (w.A.indexOf(S.occ[r]) >= 0 || w.B.indexOf(S.occ[r]) >= 0) { delete S.occ[r]; } });
    Object.keys(S.siege).forEach(function (r) { if (w.A.concat(w.B).indexOf(S.own[r]) >= 0) delete S.siege[r]; });
    if (terms.tribute) S.tribute.push({ from: terms.tribute[0], to: terms.tribute[1], amt: 2, left: Math.round(5 / K()) });
    if (terms.winner) S.N[terms.winner].wonWars++;
    w.A.forEach(function (x) { w.B.forEach(function (y) { S.truce[tkey(x, y)] = S.t + Math.round(5 / K()); }); });
    S.wars = S.wars.filter(function (x) { return x !== w; });
    news('🕊️ Peace between ' + w.A.map(nm).join(' and ') + ' and ' + w.B.map(nm).join(' and ') + (terms.label ? ': ' + terms.label : '') + '.', w.A.concat(w.B).indexOf(S.me) >= 0);
  }
  function aiPeace(w) {
    var me = S.me, mine = w.A.indexOf(me) >= 0 || w.B.indexOf(me) >= 0, age = (S.t - w.t0) * K();
    if (w.score >= 25) { var occ = takeable(occBy(w, 'A')); var t = { take: occ.slice(0, 2), winner: w.A[0], label: occ.length ? 'regions change hands' : 'tribute is paid' }; if (!occ.length) t.tribute = [w.B[0], w.A[0]];
      if (mine && w.B.indexOf(me) >= 0) { S.queue.push({ k: 'peaceOffer', w: S.wars.indexOf(w), terms: t, from: w.A[0] }); return; }
      if (!mine || w.A[0] !== me) { if (rnd() < 0.6) endWar(w, t); } return; }
    if (w.score <= -25) { var occ2 = takeable(occBy(w, 'B')); var t2 = { take: occ2.slice(0, 2), winner: w.B[0], label: occ2.length ? 'regions change hands' : 'tribute is paid' }; if (!occ2.length) t2.tribute = [w.A[0], w.B[0]];
      if (mine && w.A.indexOf(me) >= 0) { S.queue.push({ k: 'peaceOffer', w: S.wars.indexOf(w), terms: t2, from: w.B[0] }); return; }
      if (!mine || w.B[0] !== me) { if (rnd() < 0.6) endWar(w, t2); } return; }
    if (age >= 4 && Math.abs(w.score) < 15 && rnd() < 0.35) {
      if (mine) { var enemy = w.A.indexOf(me) >= 0 ? w.B[0] : w.A[0]; S.queue.push({ k: 'peaceOffer', w: S.wars.indexOf(w), terms: { label: 'nobody gains anything (white peace)' }, from: enemy }); }
      else endWar(w, { label: 'nobody gains anything' });
    }
  }

  /* ---------- player actions ---------- */
  function spend() { var n = S.N[S.me]; n.orders--; save(); render(); }
  function act(kind, a, b) {
    var me = S.me, n = S.N[me], msg = '';
    var envoyKinds = { envoy: 1, gift: 1, ally: 1, join: 1, pact: 1, kin: 1 };
    if (envoyKinds[kind]) { if (n.envoys <= 0) return; } else if (n.orders <= 0) return;
    if (kind === 'trade') { doTrade(me, a); msg = '🤝 You open a trade route with ' + full(a) + '. It earns about 💰' + routeValue(me, a) + ' every 5 years, and crops and ideas can spread along it.'; }
    if (kind === 'explore') { var f = frontier(me).filter(function (x) { return x.to === a; })[0]; if (!f) return; doExplore(me, f); spend(); toast(S.news[S.news.length - 1].x); return; }
    if (kind === 'build') { doBuild(me, a, b); msg = B[b].i + ' You build ' + bname(me, b).toLowerCase() + (lvl(a, b) > 1 ? ' (level 2)' : '') + ' in ' + R[a][0] + '.'; }
    if (kind === 'develop') { doDevelop(me, a); msg = '🏘️ ' + R[a][0] + ' grows: more people, more workshops, more taxes (development ' + dev(a) + ').'; }
    if (kind === 'learn') { doLearn(me, a); msg = a === 'nat' ? D.NATIDEA[me][1] + ' Your people adopt ' + D.NATIDEA[me][0] + '. ' + D.NATIDEA[me][2] + '.' : ID[a][1] + ' Your people learn ' + ID[a][0].toLowerCase() + '. ' + ID[a][5] + '.'; }
    if (kind === 'recruit') { var add = doRecruit(me); msg = '🚩 You raise ' + add + ' more regiments. You now have ' + n.st + '. Each one costs upkeep.'; }
    if (kind === 'fest') { doFestival(me); msg = '🎉 You hold ' + festName(me) + '. Harmony rises.'; }
    if (kind === 'post') { n.w -= 6; n.posts.push(a); addRel(me, S.own[a], 5); msg = '🏬 ' + full(S.own[a]) + ' lets you open a trading post in ' + R[a][0] + '. It earns about 💰' + postValue(a) + ' every 5 years, and they earn a little too.'; }
    if (kind === 'war') { declareWar(me, a); n.hm = Math.max(0, n.hm - 5); msg = '⚔️ You declare war on ' + full(a) + '. Wars cost wealth and harmony, and other nations trust you less. Watch the Army tab.'; }
    if (kind === 'envoy' || kind === 'gift') { var g = kind === 'gift'; if (g) n.w -= 3; addRel(me, a, (g ? 35 : 20) + (has(me, 'council') ? 5 : 0)); msg = (g ? '🎁 Your gifts reach ' : '🕊️ Your envoys visit ') + full(a) + '. They feel friendlier toward you.'; }
    if (kind === 'ally') { doAlly(me, a); msg = '🤝 You and ' + full(a) + ' are now allies. Allies may join each other\'s wars.'; }
    if (kind === 'pact') { setTreaty(me, a, 'pact', 1); addRel(me, a, 5); msg = '📜 You sign a trade agreement with ' + full(a) + '. Your trade route with them earns more, and friendship grows each turn.'; }
    if (kind === 'kin') { setTreaty(me, a, 'kin', 1); addRel(me, a, 15); msg = '💍 ' + (hasRuler(me) ? 'A royal marriage' : 'An exchange of families and gifts') + ' joins your leading families with ' + full(a) + '. They will not go to war with you, and friendship grows each turn.'; }
    if (kind === 'join') { var ok = rnd() < 0.65; if (ok) { regionsOf(a).forEach(function (r) { transfer(r, me); }); n.hm = Math.max(0, n.hm - (me === 'inca' && natIdea(me) ? 2 : 5)); msg = '🤝 ' + full(a) + ' agrees to join your nation. Its people keep their own leaders and customs, but now send you goods and work.'; } else { addRel(me, a, -10); msg = '🙅 ' + full(a) + ' says no. They want to stay independent.'; } }
    if (msg) news(msg, 1);
    if (envoyKinds[kind]) { n.envoys--; save(); render(); } else spend();
    toast(msg);
  }
  function festName(id) { return { inca: 'Inti Raymi, the festival of the Sun', haudenosaunee: 'a Green Corn Ceremony', cherokee: 'a Green Corn Ceremony', taino: 'an areíto, with songs and dances that tell your history', caddo: 'a Turkey Dance and feast', ming: 'a Lantern Festival' }[id] || 'a great festival'; }

  /* ---------- turn flow ---------- */
  function endTurn() {
    var me = S.me;
    Object.keys(NAT).forEach(function (id) { if (id !== me) aiTurn(id); });
    S.N[me].maxR = Math.max(S.N[me].maxR, routesOf(me).length);
    S.wars.slice().forEach(function (w) { if (S.wars.indexOf(w) >= 0) warTurn(w); });
    S.wars.slice().forEach(function (w) { if (S.wars.indexOf(w) >= 0) aiPeace(w); });
    S.t++;
    S.news = []; S.exMore = 0;
    if (S.t >= TURNS()) { S.done = true; finish(); return; }
    var e = epochOf(S.t), newEpoch = e !== S.epoch;
    if (newEpoch) { S.epoch = e; scripted(e); }
    Object.keys(S.truce).forEach(function (k) { if (S.truce[k] <= S.t) delete S.truce[k]; });
    S.tribute.forEach(function (tb) { tb.left--; }); S.tribute = S.tribute.filter(function (tb) { return tb.left > 0 && regionsOf(tb.from).length; });
    Object.keys(S.treaty).forEach(function (k) { var p = k.split('|'), t = S.treaty[k]; if (t.pact || t.kin) addRel(p[0], p[1], 3 * K()); });
    Object.keys(S.N).forEach(function (id) { production(id); });
    growColonies(); spreadItems(); spreadDisease(); epidemics(); pressure(); rulers(); randomEvent();
    S.N[me].orders = ordersMax(me); S.N[me].envoys = envoysMax(me);
    S.queue.unshift({ k: 'news' });
    if (newEpoch) queueCards(e);
    save(); render(); nextModal();
  }
  function queueCards(e) {
    var me = S.me, nq = (C.NQ[me] || []).filter(function (c) { return c.t === e; })[0];
    S.queue.push({ k: 'card', id: nq ? 'n:' + me + ':' + e : 'g:' + e });
    C.D.forEach(function (d, i) {
      if (d.t !== e) return;
      if (d.who === me) S.queue.push({ k: 'dec', i: i });
      else applyFx(d.who, d.o[d.h].fx, true);
    });
  }
  function rulers() {
    var y = yearOf(S.t);
    Object.keys(NAT).forEach(function (id) {
      if (!hasRuler(id)) return;
      var r = rulerName(id, y);
      if (r !== S.ruler[id]) {
        var old = S.ruler[id]; S.ruler[id] = r;
        if (id === S.me) S.queue.push({ k: 'focus', ruler: r, old: old });
        else { S.N[id].focus = D.FOCUS[Math.floor(rnd() * D.FOCUS.length)][0]; if (knowsOf(id)) news('👑 ' + nm(id) + ' has a new ruler: ' + r + '.', 0); }
      }
    });
    if (!hasRuler(S.me)) { var g = Math.floor((y - 1450) / 20); if (g > (S.gen || 0)) { S.gen = g; S.queue.push({ k: 'focus', gen: 1 }); } }
  }
  function randomEvent() {
    var me = S.me, n = S.N[me]; if (rnd() > 0.35 * Math.max(0.6, K())) return;
    var coast = regionsOf(me).some(function (r) { return R[r][5]; }), crown = hasRuler(me);
    var list = D.EVENTS.filter(function (ev) {
      if ((S.evSeen[ev.id] || -99) > S.t - 6) return false;
      if (ev.who === 'old' && hemi(me) !== 'old') return false; if (ev.who === 'new' && hemi(me) !== 'new') return false;
      if (ev.who === 'coast' && !coast) return false; if (ev.coast && !coast) return false;
      if (ev.who === 'crown' && !crown) return false; if (ev.who === 'council' && crown) return false;
      return true;
    });
    if (!list.length) return;
    var ev = list[Math.floor(rnd() * list.length)]; S.evSeen[ev.id] = S.t;
    S.queue.push({ k: 'event', id: ev.id });
  }
  /* colonizers press nations of the Americas that the player leads */
  function pressure() {
    var me = S.me, n = S.N[me];
    if (hemi(me) !== 'new' || yearOf(S.t) < 1495 || !regionsOf(me).length) return;
    if (n.cd > 0) { n.cd -= K(); return; }
    var cols = ['castile', 'portugal', 'england', 'france'].filter(function (c) { return c !== me && S.N[c].met[me] && S.N[c].nav >= 2 && rel(c, me) < 30 && !treaty(c, me).kin && !atWar(c, me); });
    if (!cols.length || rnd() > 0.35 * K()) return;
    S.queue.push({ k: 'demand', by: cols[Math.floor(rnd() * cols.length)] });
    n.cd = 2;
  }
  function applyFx(id, fx, quiet) {
    var n = S.N[id], out = [];
    if (fx.f) n.f = Math.max(0, n.f + fx.f);
    if (fx.w) n.w = Math.max(0, n.w + fx.w);
    if (fx.k) { n.k += fx.k; n.kE += Math.max(0, fx.k); }
    if (fx.hm) n.hm = Math.max(0, Math.min(100, n.hm + fx.hm));
    if (fx.st) n.st += fx.st;
    if (fx.pop) n.pop = Math.max(20, n.pop + fx.pop);
    if (fx.dev) { var c = capital(id); if (c) S.dev[c] = Math.min(6, dev(c) + fx.dev); }
    if (fx.unban) n.banned = 0;
    if (fx.rel && typeof fx.rel === 'number') Object.keys(n.met).forEach(function (o) { addRel(id, o, fx.rel); });
    else if (fx.rel) addRel(id, fx.rel[0], fx.rel[1]);
    if (fx.item) n.items[fx.item] = 1;
    if (fx.join) { var j = fx.join; regionsOf(j).forEach(function (r) { transfer(r, id); }); meet(id, j); }
    if (fx.gamble) { if (rnd() < 0.5) { out.push('The storm turns away. Lucky this time.'); } else { n.f = Math.max(0, n.f - 4); n.hm = Math.max(0, n.hm - 10); out.push('The storm hits. Gardens and boats are lost (food −4, harmony −10).'); } }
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
      case 'getSpice': return rs.some(function (r) { return R[r][4].some(function (x) { return D.SPICE[x]; }); }) || Object.keys(n.traded).some(function (o) { return goodsOf(o).some(function (x) { return D.SPICE[x]; }); }) || (n.posts || []).some(function (r) { return R[r][4].some(function (x) { return D.SPICE[x]; }); });
      case 'crossAtlantic': return Object.keys(n.met).some(function (o) { return hemi(o) === 'new'; });
      case 'reachNA': return Object.keys(n.reached).some(function (r) { return R[r][1] < -50 && R[r][2] > 15; });
      case 'harmony50': return n.hm >= 50; case 'harmony60': return n.hm >= 60; case 'harmony70': return n.hm >= 70;
      case 'know25': return n.kE >= 25 / (S.mode === 'grand' ? 1 : 1); case 'know30': return n.kE >= 30; case 'know40': return n.kE >= 40;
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
    var devT = regionsOf(id).reduce(function (s, r) { return s + dev(r); }, 0);
    var pts = g * 10 + regionsOf(id).length * 3 + devT + n.maxR * 3 + allies(id).length * 3 + (n.posts || []).length * 3 + newWorldItems(id).length * 2 + Object.keys(n.ideas).length + Math.round(n.kE / 3) + Math.round(n.w / 3) + Math.round(n.hm / 5) + Math.round(n.pop / 10) + n.wonWars * 3;
    return { g: g, pts: pts };
  }
  function finish() {
    var me = S.me, L = legacy(me);
    GS.run(NAT[me].s + ': ' + L.g + ' of 3 goals, ' + (L.pts + S.q.right * 2) + ' legacy points' + (S.mode === 'grand' ? ' (grand campaign)' : ''));
    save(); render(); showEnd();
  }

  /* ---------- screens ---------- */
  var view = { x: 0, y: 0, w: 1140, h: 444 }, panel = 'orders', sub = null;
  function show(id) { ['menu', 'game'].forEach(function (s) { $(s).classList.toggle('hide', s !== id); }); document.body.classList.toggle('ingame', id === 'game'); }
  function menu() {
    show('menu');
    var s = load(); $('cont').classList.toggle('hide', !s);
    if (s) $('contTxt').textContent = 'Continue as ' + NAT[s.me].s + (s.done ? ' (finished, see your results)' : ', ' + (1450 + (s.mode === 'grand' ? 2 : 5) * s.t));
    var groups = ['The Americas', 'Europe', 'Africa', 'Asia'], h = '';
    groups.forEach(function (gname) {
      h += '<h3 class="grpH">' + gname + '</h3><div class="pick">';
      Object.keys(NAT).forEach(function (id) { var d = NAT[id]; if (d.grp !== gname) return;
        h += '<button type="button" class="nat" data-n="' + id + '" style="--c:' + d.col + '"><span class="ni" aria-hidden="true">' + d.i + '</span><b>' + esc(d.n) + '</b><small>' + esc(d.wh) + '</small></button>'; });
      h += '</div>';
    });
    $('nations').innerHTML = h;
  }
  function modeChosen() { var g = document.querySelector('input[name="mode"]:checked'); return g ? g.value : 'classic'; }
  function startAs(id) {
    var s = load();
    if (s && !s.done && !confirm('Start a new game as ' + NAT[id].s + '? Your saved game as ' + NAT[s.me].s + ' will be replaced.')) return;
    newGame(id, modeChosen()); enterGame();
  }
  function enterGame() { show('game'); fitMine(); render(); if (S.done) showEnd(); else nextModal(); }

  function render() {
    if (!S) return;
    var me = S.me, n = S.N[me], d = NAT[me], b = budget(me), sign = function (v) { return (v >= 0 ? '+' : '') + r1(v); };
    $('gTitle').innerHTML = '<span aria-hidden="true">' + d.i + '</span> ' + esc(d.s);
    $('gYear').textContent = yearOf(S.t) + ' · Turn ' + (Math.min(S.t, TURNS() - 1) + 1) + ' of ' + TURNS() + (S.mode === 'grand' ? ' · Grand campaign' : '');
    $('stats').innerHTML = [['💰', 'Wealth', Math.floor(n.w), sign(b.w)], ['🌽', 'Food', Math.floor(n.f), sign(b.f)], ['📜', 'Knowledge', Math.floor(n.k), sign(b.k)], ['❤️', 'Harmony', n.hm, ''], ['🛡️', 'Strength', strength(me), ''], ['👪', 'People', n.pop + '%', '']]
      .map(function (s) { return '<span class="st" title="' + s[1] + '"><span aria-hidden="true">' + s[0] + '</span><b>' + s[2] + '</b>' + (s[3] ? '<em class="' + (s[3][0] === '-' ? 'neg' : 'pos') + '">' + s[3] + '</em>' : '') + '<small>' + s[1] + '</small></span>'; }).join('') +
      (warsOf(me).length ? '<span class="st war"><span aria-hidden="true">⚔️</span><b>At war</b></span>' : '');
    $('ordLeft').textContent = (n.orders > 0 ? n.orders + ' order' + (n.orders > 1 ? 's' : '') : 'No orders') + ' and ' + n.envoys + ' envoy' + (n.envoys === 1 ? '' : 's') + ' left this turn';
    $('endTurn').classList.toggle('pulse', n.orders <= 0);
    $('endTurn').textContent = S.t >= TURNS() - 1 ? 'Finish the game ▶' : 'End turn ▶';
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
      h += '<g class="rg' + (mine ? ' mine' : '') + (n.reached[r] ? '' : ' far') + (S.occ[r] ? ' occ' : '') + '" data-r="' + r + '" transform="translate(' + p[0] + ',' + p[1] + ')">';
      h += '<circle r="' + rad + '" style="fill:' + (metO ? (o ? col(o) : '#c9c9c9') : '#9aa2ad') + ';stroke-width:' + (2 * k) + 'px"/>';
      if (S.occ[r] && metO) h += '<circle class="occring" r="' + (rad + 3 * k) + '" style="stroke:' + col(S.occ[r]) + ';stroke-width:' + (2.5 * k) + 'px"/>';
      if (S.siege[r] && (o === me || n.met[o])) h += '<text class="sg" x="' + (rad + 2 * k) + '" y="' + (rad) + '" style="font-size:' + (fs * 1.1) + 'px">⚔️</text>';
      if ((n.posts || []).indexOf(r) >= 0) h += '<text class="sg" x="' + (-rad * 2.4) + '" y="' + (rad) + '" style="font-size:' + (fs * 1.1) + 'px">🏬</text>';
      if (mine && S.colony[r] != null) h += '<text class="sg" x="' + (-rad * 2.4) + '" y="' + (rad) + '" style="font-size:' + (fs * 1.1) + 'px">🏝️</text>';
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
    panel = 'region'; sub = { k: 'region', r: r }; drawPanel(); $('pbody').scrollTop = 0;
    if (matchMedia('(max-width: 899px)').matches) $('panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- side panel ---------- */
  var TABS = [['orders', 'Orders'], ['realm', 'Realm'], ['nations', 'Diplomacy'], ['ideas', 'Ideas'], ['army', 'Army'], ['exchange', 'Exchange'], ['goals', 'Goals'], ['journal', 'Journal']];
  function drawPanel() {
    var t = ''; TABS.forEach(function (x) { t += '<button type="button" role="tab" aria-selected="' + (panel === x[0]) + '" class="tab' + (panel === x[0] ? ' on' : '') + '" data-tab="' + x[0] + '">' + x[1] + (x[0] === 'army' && warsOf(S.me).length ? ' ⚔️' : '') + '</button>'; });
    $('tabs').innerHTML = t;
    var h = '';
    if (panel === 'orders') h = ordersHtml();
    if (panel === 'realm') h = realmHtml();
    if (panel === 'nations') h = nationsHtml();
    if (panel === 'ideas') h = ideasHtml();
    if (panel === 'army') h = armyHtml();
    if (panel === 'exchange') h = exchangeHtml();
    if (panel === 'goals') h = goalsHtml();
    if (panel === 'journal') h = journalHtml();
    if (panel === 'region') h = regionHtml(sub.r);
    $('pbody').innerHTML = h;
  }
  var ORD = [
    ['trade', '🤝', 'Trade', 'Open a trade route with a nation you have met. Earns wealth every turn. Crops and ideas spread along trade routes.'],
    ['explore', '🧭', 'Explore', 'Send explorers to a place next to what you know. Empty islands become colonies. Ocean voyages need open-ocean navigation and a harbor.'],
    ['build', '🏗️', 'Build', 'Build fields, markets, schools, walls or harbors in your regions.'],
    ['develop', '🏘️', 'Develop a region', 'Grow a region\'s towns and workshops. More development means more taxes, food and soldiers.'],
    ['learn', '📜', 'Learn an idea', 'Spend knowledge on a new idea. Ideas your trade partners know cost less.'],
    ['recruit', '🚩', 'Raise regiments', 'Add up to 3 regiments for 💰4. Regiments defend you, but each one costs upkeep.'],
    ['post', '🏬', 'Trading post', 'Ask a friendly nation for a trading post in one of its ports. Costs 💰6 and earns wealth every turn.'],
    ['fest', '🎉', 'Festival', 'Bring your people together. Costs 🌽3. Harmony +10 (less if you held one recently).'],
    ['war', '⚔️', 'Declare war', 'Go to war with an unfriendly neighbor. Wars cost wealth and harmony, and other nations trust you less.']];
  function ordersHtml() {
    var me = S.me, n = S.N[me];
    if (sub && sub.k && sub.k !== 'region') return subHtml();
    var h = '<p class="mut">' + (n.orders > 0 ? 'Pick an order. You have <b>' + n.orders + '</b> left this turn.' : 'You have used all your orders. Press <b>End turn</b> when you are ready.') + ' Diplomacy uses envoys instead: you have <b>' + n.envoys + '</b> (Diplomacy tab).</p><div class="ords">';
    ORD.forEach(function (o) { h += '<button type="button" class="ord" data-ord="' + o[0] + '"' + (n.orders <= 0 ? ' disabled' : '') + '><span class="oi" aria-hidden="true">' + o[1] + '</span><b>' + o[2] + '</b><small>' + o[3] + '</small></button>'; });
    h += '<button type="button" class="ord" data-tab="nations"' + (n.envoys <= 0 ? ' disabled' : '') + '><span class="oi" aria-hidden="true">🕊️</span><b>Diplomacy (' + n.envoys + ' envoy' + (n.envoys === 1 ? '' : 's') + ')</b><small>Send envoys or gifts, sign treaties, form alliances, or invite a small neighbor to join you.</small></button>';
    h += '</div>';
    return h;
  }
  function back() { return '<button type="button" class="g sm" data-back="1">◀ Back to orders</button>'; }
  function gl(g) { return (D.GOODS[g] || '') + ' ' + g + ' <small>(💰' + price(g) + ')</small>'; }
  function subHtml() {
    var me = S.me, n = S.N[me], k = sub.k, h = back(), list = '';
    if (k === 'trade') {
      h += '<h3>🤝 Open a trade route</h3><p class="mut">You have ' + routesOf(me).length + ' of ' + cap(me) + ' routes. A route earns more when the partner has goods you lack, and valuable goods earn the most. Partners must feel at least neutral toward you.</p>';
      var full0 = routesOf(me).length >= cap(me);
      var ps = Object.keys(n.met).filter(function (o) { return regionsOf(o).length && !hasRoute(me, o); }).sort(function (a, b) { return routeValue(me, b) - routeValue(me, a); });
      if (full0) h += '<p class="warn">All your trade routes are in use. Build a market or learn Markets and fairs to add room. You can end a route on the Diplomacy tab.</p>';
      ps.forEach(function (o) { var ok = !full0 && rel(me, o) >= 0 && !atWar(me, o) && routesOf(o).length < cap(o), g = goodsOf(o).filter(function (x) { return goodsOf(me).indexOf(x) < 0; });
        list += '<button type="button" class="row-btn" data-do="trade" data-a="' + o + '"' + (ok ? '' : ' disabled') + '><span aria-hidden="true">' + icon(o) + '</span><span><b>' + esc(full(o)) + ' · 💰' + routeValue(me, o) + ' every 5 years</b><small>' + (g.length ? 'New goods for you: ' + g.map(function (x) { return (D.GOODS[x] || '') + ' ' + x; }).join(', ') : 'Goods you already have') + ' · ' + feel(rel(me, o)) + (atWar(me, o) ? ' · at war' : '') + (routesOf(o).length >= cap(o) ? ' · no room for more routes' : '') + '</small></span></button>'; });
      h += list || '<p>You have not met anyone you can trade with yet. Explore to meet new nations.</p>';
    }
    if (k === 'explore') {
      var fr = frontier(me);
      h += '<h3>🧭 Send explorers</h3><p class="mut">Pick a place, or tap a glowing route on the map. Your navigation: <b>' + D.TECH.nav.lv[n.nav] + '</b>' + (hasPort(me) ? '' : ', and you have no harbor yet') + (n.banned ? '. The court has stopped ocean voyages' : '') + '.</p>';
      fr.forEach(function (f) { var o = S.own[f.to], c = exploreCost(me, f); list += '<button type="button" class="row-btn" data-do="explore" data-a="' + f.to + '"' + (n.w >= c.w ? '' : ' disabled') + '><span aria-hidden="true">' + (f.l[2] >= 2 ? '🌊' : f.l[2] === 1 ? '⛵' : '🥾') + '</span><span><b>' + (n.known[f.to] ? esc(R[f.to][0]) : 'Unknown lands beyond ' + esc(R[f.from][0])) + ' · 💰' + c.w + (c.f ? ' 🌽' + c.f : '') + '</b><small>From ' + esc(R[f.from][0]) + ' by ' + (f.l[2] >= 2 ? 'open ocean (some voyages turn back)' : f.l[2] === 1 ? 'sea along the coast' : 'land or river') + (n.known[f.to] ? (o ? ' · ' + esc(full(o)) : ' · nobody lives there') : '') + '</small></span></button>'; });
      var blocked = []; Object.keys(n.reached).forEach(function (r) { lanesAt(r).forEach(function (l) { var o = other(l, r); if (!n.reached[o] && l[2] > n.nav && blocked.indexOf(l[2]) < 0) blocked.push(l[2]); }); });
      h += list || '<p>There is nowhere new you can reach right now.</p>';
      if (blocked.length) h += '<p class="mut">Some routes need better navigation: ' + blocked.sort().map(function (b) { return D.TECH.nav.lv[b].toLowerCase(); }).join(', ') + '. Learn sea ideas on the Ideas tab.</p>';
      if (n.nav >= 2 && !hasPort(me)) h += '<p class="mut">To sail the open ocean, build a harbor in a coastal region first.</p>';
    }
    if (k === 'build') {
      h += '<h3>🏗️ Build</h3><p class="mut">You have 💰' + Math.floor(n.w) + '. Each building can be built twice in a region. Level 2 costs double and gives double.</p>';
      regionsOf(me).forEach(function (r) {
        list += '<div class="dip"><div><b>' + esc(R[r][0]) + '</b> <small>development ' + dev(r) + ' · ' + R[r][4].map(gl).join(', ') + (S.occ[r] ? ' · held by ' + esc(nm(S.occ[r])) : '') + '</small></div><div class="row">';
        Object.keys(B).forEach(function (bk) { if (B[bk].coast && !R[r][5]) return; var lv = lvl(r, bk), c = bcost(me, r, bk); list += '<button type="button" class="sm' + (lv ? ' g' : '') + '" data-do="build" data-a="' + r + '" data-b="' + bk + '"' + (lv >= 2 || n.w < c || S.occ[r] ? ' disabled' : '') + ' title="' + esc(B[bk].fx) + '">' + B[bk].i + ' ' + esc(bname(me, bk)) + (lv >= 2 ? ' ✓✓' : lv ? ' ✓ → level 2 (💰' + c + ')' : ' (💰' + c + ')') + '</button>'; });
        list += '</div></div>';
      });
      h += list + '<p class="mut small">' + Object.keys(B).map(function (bk) { return B[bk].i + ' ' + esc(bname(me, bk)) + ': ' + B[bk].fx; }).join('<br>') + '</p>';
    }
    if (k === 'develop') {
      h += '<h3>🏘️ Develop a region</h3><p class="mut">Development (1 to 6) stands for how many people, towns and workshops a region has. Each level adds taxes, food and room for 1 more regiment, but also feeds more people. You have 💰' + Math.floor(n.w) + '.</p>';
      regionsOf(me).forEach(function (r) { var c = devCost(r); list += '<button type="button" class="row-btn" data-do="develop" data-a="' + r + '"' + (dev(r) >= 6 || n.w < c || S.occ[r] ? ' disabled' : '') + '><span aria-hidden="true">🏘️</span><span><b>' + esc(R[r][0]) + ': ' + dev(r) + (dev(r) < 6 ? ' → ' + (dev(r) + 1) + ' (💰' + c + ')' : ' (highest)') + '</b><small>' + R[r][4].map(gl).join(', ') + ' · taxes about 💰' + r1(regionIncome(me, r)) + ' every 5 years</small></span></button>'; });
      h += list;
    }
    if (k === 'learn') { panel = 'ideas'; sub = null; return ideasHtml(); }
    if (k === 'recruit') {
      var mx = maxRegiments(me);
      h += '<h3>🚩 Raise regiments</h3><p class="mut">You have <b>' + n.st + '</b> regiments. Your lands can support up to <b>' + mx + '</b> (more with development). Each regiment costs about 💰' + r1(n.st ? budget(me).exp.filter(function (x) { return /upkeep/.test(x[0]); }).reduce(function (s, x) { return s + x[1]; }, 0) / n.st : 0.25) + ' upkeep every 5 years. Your strength: ' + strength(me) + '.</p>';
      h += '<button type="button" data-do="recruit"' + (n.st >= mx || n.w < 4 ? ' disabled' : '') + '>Raise ' + Math.min(3, Math.max(0, mx - n.st)) + ' regiments (💰4)</button>';
      if (n.st > 3) h += ' <button type="button" class="g" data-do="disband">Send 2 regiments home (free, no order)</button>';
    }
    if (k === 'post') {
      h += '<h3>🏬 Open a trading post</h3><p class="mut">A trading post is a small trading station in another nation\'s port, opened with their agreement. Portugal built many in Africa and Asia. It costs 💰6, and the owner must like you (30 or more).</p>';
      var cand = Object.keys(n.reached).filter(function (r) { var o = S.own[r]; return o && o !== me && n.met[o] && R[r][5] && (n.posts || []).indexOf(r) < 0; });
      var mxp = 2 + (has(me, 'seatrade') ? 1 : 0) + (has(me, 'yards') ? 1 : 0);
      h += '<p class="mut">Posts: ' + (n.posts || []).length + ' of ' + mxp + '.</p>';
      cand.forEach(function (r) { var o = S.own[r], ok = rel(me, o) >= 30 && !atWar(me, o) && n.w >= 6 && (n.posts || []).length < mxp; list += '<button type="button" class="row-btn" data-do="post" data-a="' + r + '"' + (ok ? '' : ' disabled') + '><span aria-hidden="true">🏬</span><span><b>' + esc(R[r][0]) + ' · 💰' + postValue(r) + ' every 5 years</b><small>' + esc(full(o)) + ' · ' + feel(rel(me, o)) + ' · ' + R[r][4].map(gl).join(', ') + '</small></span></button>'; });
      h += list || '<p>You have not reached any foreign ports yet. Explore by sea first.</p>';
    }
    if (k === 'fest') { h += '<h3>🎉 ' + esc(festName(me)) + '</h3><p>Bring everyone together for songs, dances and food. Costs 🌽3. Harmony +' + festGain(me) + (festGain(me) < 10 ? ' (less, because you held one in the last 15 years)' : '') + '.</p><button type="button" data-do="fest"' + (n.f >= 3 ? '' : ' disabled') + '>Hold it</button>'; }
    if (k === 'war') {
      h += '<h3>⚔️ Declare war</h3><p class="mut">You can go to war with a nation that is unfriendly (below 0), that you can reach, and that you have no truce or family tie with. Your harmony drops by 5 right away and by about 2 every 5 years of war. Their allies may join them. The war is decided by campaigns and sieges each turn, shown on the Army tab, until someone makes peace.</p>';
      Object.keys(n.met).filter(function (o) { return regionsOf(o).length && !atWar(me, o); }).forEach(function (o) {
        var ok = rel(me, o) < 0 && canReach(me, o) && !S.truce[tkey(me, o)] && !treaty(me, o).kin;
        if (rel(me, o) >= 0 && !canReach(me, o)) return;
        list += '<button type="button" class="row-btn" data-do="war" data-a="' + o + '"' + (ok ? '' : ' disabled') + '><span aria-hidden="true">' + icon(o) + '</span><span><b>' + esc(full(o)) + '</b><small>Their strength ' + strength(o) + (allies(o).length ? ' plus allies: ' + allies(o).map(nm).join(', ') : '') + ' · yours ' + strength(me) + ' · ' + feel(rel(me, o)) + (S.truce[tkey(me, o)] ? ' · truce' : '') + (treaty(me, o).kin ? ' · family tie' : '') + (canReach(me, o) ? '' : ' · out of reach') + '</small></span></button>';
      });
      h += list || '<p>No unfriendly nation is within reach. That is usually a good thing.</p>';
    }
    return h;
  }
  function feel(v) { v = Math.round(v); return v >= 60 ? '😀 friendly (' + v + ')' : v >= 20 ? '🙂 warm (' + v + ')' : v >= 0 ? '😐 neutral (' + v + ')' : v >= -40 ? '😠 unfriendly (' + v + ')' : '😡 hostile (' + v + ')'; }
  function tbl(rows, total) { return '<table class="tbl"><tbody>' + rows.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td class="num">' + (x[1] >= 0 ? '+' : '') + r1(x[1]) + '</td></tr>'; }).join('') + (total != null ? '<tr class="me"><td>Every 5 years</td><td class="num">' + (total >= 0 ? '+' : '') + r1(total) + '</td></tr>' : '') + '</tbody></table>'; }
  function realmHtml() {
    var me = S.me, n = S.N[me], b = budget(me), d = NAT[me], h = '';
    var s5 = function (a) { return a.reduce(function (s, x) { return s + x[1]; }, 0); };
    h += '<h3>' + (hasRuler(me) ? '👑 ' + esc(S.ruler[me] || rulerName(me, yearOf(S.t))) : '🏛️ ' + esc(D.LEADS[me])) + '</h3>';
    var fc = D.FOCUS.filter(function (x) { return x[0] === n.focus; })[0];
    h += '<p>' + esc(d.gov) + '</p><p><b>Leader\'s focus:</b> ' + (fc ? fc[1] + ' (' + esc(fc[2]) + ')' : 'none yet') + ' · <b>Beliefs:</b> ' + esc(D.BELIEF[me]) + '</p>';
    h += '<h3>💰 Wealth</h3>' + tbl(b.inc.concat(b.exp.map(function (x) { return [x[0], -x[1]]; })), s5(b.inc) - s5(b.exp));
    h += '<div class="row"><span>Taxes:</span>' + ['light', 'normal', 'heavy'].map(function (t) { return '<button type="button" class="sm' + (n.tax === t ? '' : ' g') + '" data-do="tax" data-a="' + t + '" aria-pressed="' + (n.tax === t) + '">' + { light: 'Light (−25% wealth, harmony +1)', normal: 'Normal', heavy: 'Heavy (+30% wealth, harmony −3)' }[t] + '</button>'; }).join('') + '</div>';
    if (has(me, 'banking')) h += '<p class="row">' + (n.loan ? 'You owe a loan of 💰10 (interest 💰1 every 5 years). <button type="button" class="sm" data-do="repay"' + (n.w >= 10 ? '' : ' disabled') + '>Repay 💰10</button>' : '<button type="button" class="sm g" data-do="loan">Borrow 💰10 (interest 💰1 every 5 years)</button>') + '</p>';
    h += '<h3>🌽 Food</h3>' + tbl(b.food, s5(b.food)) + '<p class="mut small">You can store up to ' + foodCap(me) + ' food.</p>';
    h += '<h3>📜 Knowledge</h3>' + tbl(b.know, s5(b.know));
    var hf = harmonyFactors(me);
    h += '<h3>❤️ Why harmony changes</h3>' + tbl(hf, s5(hf));
    h += '<div class="row"><span>Policy toward other peoples:</span>' + ['welcoming', 'strict'].map(function (t) { return '<button type="button" class="sm' + (n.tol === t ? '' : ' g') + '" data-do="tol" data-a="' + t + '" aria-pressed="' + (n.tol === t) + '">' + (t === 'welcoming' ? 'Welcoming (less unrest in joined or won lands)' : 'Strict (own people +1, others unhappy)') + '</button>'; }).join('') + '</div>';
    h += '<h3>🏘️ Your regions</h3><table class="tbl"><thead><tr><th scope="col">Region</th><th scope="col">Dev.</th><th scope="col">Goods</th></tr></thead><tbody>' + regionsOf(me).map(function (r) { return '<tr><td>' + esc(R[r][0]) + (S.colony[r] != null ? ' 🏝️' : '') + (S.occ[r] ? ' (held by ' + esc(nm(S.occ[r])) + ')' : '') + (S.culture[r] && S.culture[r] !== me ? ' <small>(' + esc(nm(S.culture[r])) + ' people)</small>' : '') + '</td><td>' + dev(r) + '</td><td>' + R[r][4].map(function (g) { return D.GOODS[g] || g; }).join(' ') + '</td></tr>'; }).join('') + '</tbody></table>';
    if ((n.posts || []).length) h += '<p><b>Trading posts:</b> ' + n.posts.map(function (r) { return esc(R[r][0]) + ' (' + esc(nm(S.own[r])) + ')'; }).join(', ') + '</p>';
    return h;
  }
  function nationsHtml() {
    var me = S.me, n = S.N[me], h = '<p class="mut">You have <b>' + n.envoys + '</b> envoy' + (n.envoys === 1 ? '' : 's') + ' this turn. Envoys do diplomacy without using an order.</p>';
    var my = routesOf(me);
    if (my.length) { h += '<h3>Your trade routes (' + my.length + ' of ' + cap(me) + ')</h3>'; my.forEach(function (o) { h += '<div class="dip"><div><span aria-hidden="true">' + icon(o) + '</span> <b>' + esc(full(o)) + '</b> <small>💰' + routeValue(me, o) + ' every 5 years' + (atWar(me, o) ? ' · stopped by war' : '') + '</small></div><button type="button" class="sm g" data-do="endroute" data-a="' + o + '">End route</button></div>'; }); }
    h += '<h3>Nations you know</h3>';
    var ne = n.envoys <= 0;
    Object.keys(n.met).filter(function (o) { return regionsOf(o).length; }).sort(function (a, b) { return rel(me, b) - rel(me, a); }).forEach(function (o) {
      var r0 = rel(me, o), al = n.allies[o], tr = treaty(me, o), aNeed = me === 'haudenosaunee' && natIdea(me) ? 45 : 60, war = atWar(me, o);
      h += '<div class="dip"><details><summary><span aria-hidden="true">' + icon(o) + '</span> <b>' + esc(full(o)) + '</b> <small>' + feel(r0) + (al ? ' · ally' : '') + (tr.pact ? ' · trade agreement' : '') + (tr.kin ? ' · family tie' : '') + (hasRoute(me, o) ? ' · trading' : '') + (war ? ' · AT WAR' : '') + (S.truce[tkey(me, o)] ? ' · truce' : '') + '</small></summary>' +
        (NAT[o] ? '<p>' + esc(NAT[o].gov) + '</p><p><b>Leader:</b> ' + esc(hasRuler(o) ? S.ruler[o] || rulerName(o, yearOf(S.t)) : D.LEADS[o]) + '</p>' : '') + '<p><b>Lands:</b> ' + regionsOf(o).map(function (r) { return esc(R[r][0]); }).join(', ') + '</p><p><b>Goods:</b> ' + goodsOf(o).map(gl).join(', ') + '</p><p><b>Strength:</b> ' + strength(o) + (allies(o).length ? ' · <b>Allies:</b> ' + allies(o).map(nm).join(', ') : '') + (S.N[o].epi >= 0 ? ' · 🦠 struck by epidemic in ' + yearOf(S.N[o].epi) : '') + '</p></details>' +
        (war ? '' : '<div class="row">' +
        '<button type="button" class="sm g" data-do="envoy" data-a="' + o + '"' + (ne ? ' disabled' : '') + '>🕊️ Envoys (+20)</button>' +
        '<button type="button" class="sm g" data-do="gift" data-a="' + o + '"' + (ne || n.w < 3 ? ' disabled' : '') + '>🎁 Gifts 💰3 (+35)</button>' +
        (!tr.pact && r0 >= 30 ? '<button type="button" class="sm" data-do="pact" data-a="' + o + '"' + (ne ? ' disabled' : '') + '>📜 Trade agreement</button>' : '') +
        (!tr.kin && r0 >= 40 && !isMinor(o) ? '<button type="button" class="sm" data-do="kin" data-a="' + o + '"' + (ne ? ' disabled' : '') + '>💍 ' + (hasRuler(me) && hasRuler(o) ? 'Royal marriage' : 'Family tie') + '</button>' : '') +
        (!al && r0 >= aNeed ? '<button type="button" class="sm" data-do="ally" data-a="' + o + '"' + (ne ? ' disabled' : '') + '>🤝 Alliance</button>' : '') +
        (isMinor(o) && r0 >= 75 && n.hm >= 55 && nextTo(me, o) ? '<button type="button" class="sm" data-do="join" data-a="' + o + '"' + (ne ? ' disabled' : '') + '>🏳️ Invite to join</button>' : '') + '</div>') + '</div>';
    });
    h += '<p class="mut small">Trade agreement: friendship 30 or more; the route earns more and friendship grows. ' + (hasRuler(me) ? 'Royal marriage' : 'Family tie') + ': friendship 40; they will never declare war on you. Alliance: friendship 60; allies may join your wars.</p>';
    return h;
  }
  function ideasHtml() {
    var me = S.me, n = S.N[me], h = '<p class="mut">You have <b>📜' + Math.floor(n.k) + '</b> knowledge. Learning an idea uses an order. Ideas that a trade partner already knows cost 2 less, because ideas spread along trade routes (cultural diffusion).</p>';
    var ni = D.NATIDEA[me];
    h += '<h3>Your nation\'s own idea</h3><button type="button" class="row-btn idea' + (n.natIdea ? ' got' : '') + '" data-do="learn" data-a="nat"' + (n.natIdea || n.k < natCost() || n.orders <= 0 ? ' disabled' : '') + '><span aria-hidden="true">' + ni[1] + '</span><span><b>' + esc(ni[0]) + (n.natIdea ? ' ✓' : ' (📜' + natCost() + ')') + '</b><small>' + esc(ni[2]) + '</small></span></button>';
    ['Sea', 'Land', 'Government', 'Learning', 'Trade', 'Defense'].forEach(function (br) {
      h += '<h3>' + br + '</h3>';
      Object.keys(ID).filter(function (x) { return ID[x][2] === br; }).forEach(function (x) {
        var got = n.ideas[x], can = canLearn(me, x), c = ideaCost(me, x), need = ID[x][4];
        h += '<button type="button" class="row-btn idea' + (got ? ' got' : '') + '" data-do="learn" data-a="' + x + '"' + (got || !can || n.k < c || n.orders <= 0 ? ' disabled' : '') + '><span aria-hidden="true">' + ID[x][1] + '</span><span><b>' + esc(ID[x][0]) + (got ? ' ✓' : ' (📜' + c + ')') + '</b><small>' + esc(ID[x][5]) + (need && !n.ideas[need] ? ' · needs ' + esc(ID[need][0]) : '') + '</small></span></button>';
      });
    });
    return h;
  }
  function armyHtml() {
    var me = S.me, n = S.N[me], h = '<p><b>Regiments:</b> ' + n.st + ' of ' + maxRegiments(me) + ' · <b>Strength:</b> ' + strength(me) + ' (regiments, walls, horses and iron, ideas, people)</p>';
    h += '<div class="row"><button type="button" class="sm" data-ord="recruit"' + (n.orders <= 0 ? ' disabled' : '') + '>🚩 Raise regiments</button>' + (n.st > 3 ? '<button type="button" class="sm g" data-do="disband">Send 2 regiments home</button>' : '') + '</div>';
    var ws = warsOf(me);
    if (!ws.length) h += '<p>You are at peace.</p>';
    ws.forEach(function (w) {
      var side = w.A.indexOf(me) >= 0 ? 'A' : 'B', mine = side === 'A' ? w.A : w.B, foe = side === 'A' ? w.B : w.A, sc = side === 'A' ? w.score : -w.score;
      var held = occBy(w, side), lost = occBy(w, side === 'A' ? 'B' : 'A');
      h += '<div class="card mini war"><h3>⚔️ War with ' + foe.map(full).map(esc).join(' and ') + '</h3><p>Your side: ' + mine.map(nm).map(esc).join(', ') + ' (strength ' + r1(sideStrength(mine, foe)) + ') · Their side: ' + foe.map(nm).map(esc).join(', ') + ' (strength ' + r1(sideStrength(foe, mine)) + ')</p>' +
        '<p><b>War score:</b> ' + (sc >= 0 ? '+' : '') + sc + ' <span class="wl-bar" style="--p:' + Math.max(0, Math.min(100, 50 + sc)) + '%"><i></i></span></p>' +
        '<p><b>You hold:</b> ' + (held.map(function (r) { return esc(R[r][0]); }).join(', ') || 'nothing yet') + ' · <b>They hold:</b> ' + (lost.map(function (r) { return esc(R[r][0]); }).join(', ') || 'nothing') + '</p>' +
        Object.keys(S.siege).filter(function (r) { return mine.indexOf(S.own[r]) >= 0 || foe.indexOf(S.own[r]) >= 0; }).map(function (r) { return '<p class="small">Siege of ' + esc(R[r][0]) + ': ' + Math.round(S.siege[r]) + '% <span class="wl-bar" style="--p:' + Math.round(S.siege[r]) + '%"><i></i></span></p>'; }).join('') +
        (w.last ? '<p class="mut small">Last news: ' + esc(w.last) + '</p>' : '') +
        '<div class="row"><button type="button" class="sm g" data-do="white" data-a="' + S.wars.indexOf(w) + '">Offer white peace</button>' + (takeable(held).length ? '<button type="button" class="sm" data-do="takepeace" data-a="' + S.wars.indexOf(w) + '">Demand the lands you hold</button>' : '') + '<button type="button" class="sm g" data-do="tribpeace" data-a="' + S.wars.indexOf(w) + '">Demand tribute</button></div></div>';
    });
    h += '<p class="mut small">Each turn of war, the stronger side usually wins a campaign and besieges an enemy region. Walls and Fortifications slow sieges. When a siege reaches 100%, the region is held until peace. A peace treaty can hand over held regions, but never a capital. Peace offers do not use orders. The other side says yes when the war score is far enough in your favor.</p>';
    return h;
  }
  function regionHtml(r) {
    var me = S.me, n = S.N[me], o = S.own[r], d = R[r], h = '<button type="button" class="g sm" data-tab="orders">◀ Orders</button>';
    h += '<h3>' + esc(d[0]) + '</h3>';
    if (!n.known[r]) return h + '<p>Your people have not heard of this place.</p>';
    h += '<p><b>' + (o ? (o === me ? 'Yours' : (n.met[o] ? esc(full(o)) : 'People you have not met')) : 'Nobody lives here') + '</b>' + (n.reached[r] ? '' : ' · <i>heard of, not visited</i>') + (S.colony[r] != null ? ' · colony' : '') + (S.occ[r] ? ' · held by ' + esc(nm(S.occ[r])) + ' in a war' : '') + '</p>';
    h += '<p>' + esc(d[6]) + '</p><p><b>Goods:</b> ' + d[4].map(gl).join(', ') + ' · <b>Development</b> ' + dev(r) + ' · <b>Latitude</b> ' + Math.abs(d[2]).toFixed(0) + '°' + (d[2] >= 0 ? 'N' : 'S') + ', <b>longitude</b> ' + Math.abs(d[1]).toFixed(0) + '°' + (d[1] >= 0 ? 'E' : 'W') + '</p>';
    var bl = Object.keys(S.bld[r] || {}).filter(function (k) { return S.bld[r][k]; });
    if (bl.length && (o === me || n.reached[r])) h += '<p><b>Buildings:</b> ' + bl.map(function (k) { return B[k].i + ' ' + esc(bname(o, k)) + (S.bld[r][k] > 1 ? ' (level 2)' : ''); }).join(', ') + '</p>';
    if (S.siege[r]) h += '<p>⚔️ Under siege: ' + Math.round(S.siege[r]) + '%</p>';
    if (o && o !== me && n.met[o]) h += '<p>' + feel(rel(me, o)) + '</p>';
    if (o === me && !S.occ[r]) h += '<div class="row"><button type="button" class="sm" data-do="develop" data-a="' + r + '"' + (dev(r) >= 6 || n.w < devCost(r) || n.orders <= 0 ? ' disabled' : '') + '>🏘️ Develop (💰' + devCost(r) + ')</button><button type="button" class="sm g" data-ord="build">🏗️ Build here</button></div>';
    return h;
  }
  function exchangeHtml() {
    var me = S.me, n = S.N[me], h = '<p class="mut">Crops, animals and ideas spread along trade routes. When they cross between the Americas and the rest of the world, it is the <b>Columbian Exchange</b>.</p><h3>What your people have</h3><div class="items">';
    Object.keys(n.items).forEach(function (k) { var x = IT[k], fx = x[4], e = []; if (fx.f) e.push('🌽+' + fx.f); if (fx.w) e.push('💰+' + fx.w); if (fx.k) e.push('📜+' + fx.k); if (fx.st) e.push('🛡️+' + fx.st);
      h += '<details class="card mini"><summary><span aria-hidden="true">' + x[0] + '</span> ' + x[1] + (x[2] !== hemi(me) ? ' <span class="pill">from the ' + (x[2] === 'new' ? 'Americas' : 'Old World') + '</span>' : '') + ' <small>' + e.join(' ') + '</small></summary><p>' + esc(x[3]) + '</p></details>'; });
    h += '</div><h3>Market prices</h3><p class="mut small">What each good is worth. Prices change with history, like spices getting cheaper once ships sail straight to India.</p><div class="prices">';
    var gs = {}; Object.keys(n.known).forEach(function (r) { R[r][4].forEach(function (g) { gs[g] = 1; }); });
    Object.keys(gs).sort(function (a, b) { return price(b) - price(a) || (a < b ? -1 : 1); }).forEach(function (g) { var dlt = S.price[g] || 0; h += '<span class="pr">' + (D.GOODS[g] || '') + ' ' + g + ' <b>💰' + price(g) + '</b>' + (dlt ? (dlt > 0 ? ' <em class="pos">▲</em>' : ' <em class="neg">▼</em>') : '') + '</span>'; });
    h += '</div><h3>Across the ocean</h3>';
    h += S.ex.length ? '<ul class="lg">' + S.ex.slice().reverse().map(function (e) { return '<li><b>' + yearOf(e.t) + '</b> ' + esc(e.x) + '</li>'; }).join('') + '</ul>' : '<p>Nothing has crossed the ocean yet. In 1450 the two halves of the world do not know about each other.</p>';
    return h;
  }
  function goalsHtml() {
    var me = S.me, L = legacy(me), h = '<p class="mut">Each goal met at the end is worth 10 legacy points. You also earn points for regions, development, trade routes, trading posts, allies, ideas, knowledge, wealth, harmony, people, wars won and right answers.</p><ul class="goals">';
    NAT[me].goals.forEach(function (g) { var ok = goalMet(me, g[0]); h += '<li class="' + (ok ? 'ok' : '') + '"><span aria-hidden="true">' + (ok ? '✅' : '⬜') + '</span> ' + esc(g[1]) + ' <small>' + (ok ? '(met right now)' : '(not yet)') + '</small></li>'; });
    return h + '</ul><p><b>Legacy points right now:</b> ' + (L.pts + S.q.right * 2) + '</p><p><b>History questions:</b> ' + S.q.right + ' right on the first try out of ' + S.q.total + '.</p>';
  }
  function journalHtml() {
    var h = '<ul class="lg">'; S.log.slice(-80).reverse().forEach(function (e) { h += '<li' + (e.m ? ' class="mine"' : '') + '><b>' + yearOf(e.t) + '</b> ' + esc(e.x) + '</li>'; });
    return h + '</ul>';
  }
  function journalText() { return 'Nation: ' + NAT[S.me].n + '\nYear: ' + yearOf(S.t) + (S.mode === 'grand' ? ' (grand campaign)' : '') + '\n' + S.log.filter(function (e) { return e.m; }).slice(-25).map(function (e) { return yearOf(e.t) + ': ' + e.x; }).join('\n'); }

  /* ---------- modals (cards, news, decisions) ---------- */
  var lastFocus = null;
  function modal(html, onClose) {
    lastFocus = document.activeElement;
    $('mbody').innerHTML = html; $('modal').classList.remove('hide'); $('modal').scrollTop = 0; $('mbody').scrollTop = 0;
    var f = $('mbody').querySelector('button,[href]'); if (f) setTimeout(function () { f.focus(); }, 30);
    modal.onClose = onClose;
  }
  function closeModal() { $('modal').classList.add('hide'); if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {} var c = modal.onClose; modal.onClose = null; if (c) c(); }
  function next() { S.queue.shift(); save(); closeModal(); render(); nextModal(); }
  function choiceModal(head, body, opts, onPick) {
    modal(head + body + '<div class="choices">' + opts.map(function (o, i) { return '<button type="button" class="choice" data-c="' + i + '">' + esc(o[0]) + (o[1] ? '<small>' + o[1] + '</small>' : '') + '</button>'; }).join('') + '</div><div id="decOut" aria-live="polite"></div>', null);
    Array.prototype.forEach.call($('mbody').querySelectorAll('[data-c]'), function (b) { b.onclick = function () {
      var msg = onPick(+b.getAttribute('data-c'));
      $('mbody').querySelector('.choices').innerHTML = '<p class="picked">You chose: <b>' + esc(opts[+b.getAttribute('data-c')][0]) + '</b></p>';
      $('decOut').innerHTML = (msg ? '<p>' + esc(msg) + '</p>' : '') + '<button type="button" data-ok="1">Continue</button>';
      var ok = $('decOut').querySelector('button'); ok.focus(); ok.onclick = next;
      save(); render();
    }; });
  }
  function nextModal() {
    if (!S || !S.queue.length) { render(); return; }
    var q = S.queue[0], me = S.me, n = S.N[me];
    if (q.k === 'intro') {
      var d = NAT[me];
      modal('<div class="mhd" style="--c:' + d.col + '"><span class="big" aria-hidden="true">' + d.i + '</span><div><p class="kick">1450 · You lead</p><h2>' + esc(d.n) + '</h2></div></div><p>' + esc(d.about) + '</p><p><b>Government:</b> ' + esc(d.gov) + '</p><p><b>Leader:</b> ' + esc(hasRuler(me) ? S.ruler[me] : D.LEADS[me]) + '</p><h3>Your goals by 1530</h3><ul>' + d.goals.map(function (g) { return '<li>' + esc(g[1]) + '</li>'; }).join('') + '</ul><p class="mut">Each turn is ' + STEP() + ' years. Give ' + ordersMax(me) + ' orders and use your envoy, then press End turn. A history card with a question comes every 5 years. Right answers earn knowledge. The Realm tab shows where your wealth, food and harmony come from.</p><button type="button" data-ok="1">Begin</button>', null);
      $('mbody').querySelector('[data-ok]').onclick = next; return;
    }
    if (q.k === 'focus') {
      var head = q.first ? '<p class="kick">1450</p><h2>🎯 What will your leaders focus on?</h2>' : q.gen ? '<p class="kick">' + yearOf(S.t) + '</p><h2>🎯 A new generation of leaders</h2>' : '<p class="kick">' + yearOf(S.t) + '</p><h2>👑 A new ruler: ' + esc(q.ruler) + '</h2>';
      var body = q.first ? '<p>' + esc(hasRuler(me) ? S.ruler[me] + ' rules.' : D.LEADS[me] + ' lead your people.') + ' Pick a focus. It lasts until the next ruler or the next generation of leaders.</p>' : q.gen ? '<p>Twenty years have passed, and younger leaders now guide your people. Pick a new focus.</p>' : '<p>' + esc(q.old || 'The old ruler') + ' is gone. ' + esc(q.ruler) + ' now rules ' + esc(NAT[me].s) + '. What will the new reign focus on?</p>';
      choiceModal(head, body, D.FOCUS.map(function (f) { return [f[1].replace(/^\S+ /, ''), f[2]]; }), function (i) { n.focus = D.FOCUS[i][0]; news('🎯 Your leaders focus on ' + D.FOCUS[i][1].replace(/^\S+ /, '').toLowerCase() + '.', 1); return ''; });
      return;
    }
    if (q.k === 'news') {
      var mine = S.news.filter(function (e) { return e.m; }), world = S.news.filter(function (e) { return !e.m; });
      if (!S.news.length && !S.exMore) { S.queue.shift(); nextModal(); return; }
      modal('<p class="kick">' + yearOf(S.t) + '</p><h2>News from the last ' + STEP() + ' years</h2>' + (mine.length ? '<h3>Your nation</h3><ul class="lg">' + mine.map(function (e) { return '<li>' + esc(e.x) + '</li>'; }).join('') + '</ul>' : '') + (world.length || S.exMore ? '<h3>Around the world</h3><ul class="lg">' + world.map(function (e) { return '<li>' + esc(e.x) + '</li>'; }).join('') + (S.exMore ? '<li>🌎 ' + S.exMore + ' more crops, animals or ideas crossed the ocean between other nations. See the Exchange tab.</li>' : '') + '</ul>' : '') + '<button type="button" data-ok="1">Continue</button>', null);
      $('mbody').querySelector('[data-ok]').onclick = next; return;
    }
    if (q.k === 'card') { cardModal(q); return; }
    if (q.k === 'dec') {
      var dd = C.D[q.i];
      choiceModal('<p class="kick">' + yearOf(S.t) + ' · A decision</p><h2><span aria-hidden="true">' + dd.i + '</span> ' + esc(dd.title) + '</h2>', '<p>' + esc(dd.text) + '</p>', dd.o.map(function (o) { return [o.l, fxText(o.fx)]; }), function (i) { var o = dd.o[i], extra = applyFx(me, o.fx); news(dd.i + ' ' + dd.title + ': ' + o.l + '.', 1); return o.m + ' ' + extra; });
      return;
    }
    if (q.k === 'event') {
      var ev = D.EVENTS.filter(function (x) { return x.id === q.id; })[0]; if (!ev) { S.queue.shift(); nextModal(); return; }
      choiceModal('<p class="kick">' + yearOf(S.t) + ' · Event</p><h2><span aria-hidden="true">' + ev.i + '</span> ' + esc(ev.t) + '</h2>', '<p>' + esc(ev.x) + '</p>', ev.o.map(function (o) { return [o[0], fxText(o[1])]; }), function (i) { var o = ev.o[i], extra = applyFx(me, o[1]); news(ev.i + ' ' + ev.t + ': ' + o[0] + '.', 1); return (o[2] || '') + ' ' + extra; });
      return;
    }
    if (q.k === 'epi') {
      choiceModal('<p class="kick">' + yearOf(S.t) + '</p><h2><span aria-hidden="true">🦠</span> A new sickness</h2>', '<p>A sickness no one has seen before is spreading through your towns. It came from far away, from the newcomers across the ocean or from neighbors who met them. Historians now know these were diseases like smallpox and measles. Your people had never been exposed to them, so their bodies had no defenses.</p><p>No one at the time understood germs, and no choice could stop it. Across the Americas, the population fell by as much as 90 percent within a century, mostly from disease. Still, communities made choices about how to care for each other.</p>',
        [['Care for the sick together and share food', '👪 People fall to 65% · 🌽−3 · ❤️−5'], ['Move families to smaller, spread-out camps', '👪 People fall to 70% · 💰−3 · ❤️−12']],
        function (c) { if (c === 0) { n.pop = Math.round(n.pop * 0.65); n.f = Math.max(0, n.f - 3); n.hm = Math.max(0, n.hm - 5); } else { n.pop = Math.round(n.pop * 0.7); n.w = Math.max(0, n.w - 3); n.hm = Math.max(0, n.hm - 12); } news('🦠 Epidemic: ' + (c === 0 ? 'your people cared for the sick together.' : 'families moved to smaller camps.') + ' People: ' + n.pop + '%.', 1); return 'People: ' + n.pop + '%. Your people will slowly recover.'; });
      return;
    }
    if (q.k === 'demand') {
      var by = q.by, def = strength(me) * 1.5 + allies(me).reduce(function (s, a) { return s + strength(a) * 0.5; }, 0), att = 3 + strength(by) * 0.4 + Math.max(0, S.t - Math.max(0, n.contactT)) * 0.6 * K();
      choiceModal('<p class="kick">' + yearOf(S.t) + '</p><h2><span aria-hidden="true">' + icon(by) + '</span> Demands from ' + esc(nm(by)) + '</h2>', '<p>Soldiers and officials from ' + esc(full(by)) + ' demand gold, food and workers, and say your lands now belong to their ruler. Many nations of the Americas faced demands like this, and they answered in different ways.</p><p class="mut">Your strength with allies: <b>' + r1(def) + '</b>. Their strength here: about <b>' + r1(att) + '</b>.</p>',
        [['Pay tribute to avoid a fight', '💰−4 · 🌽−2 · ❤️−10 · they become friendlier'], ['Refuse and defend your lands', 'If you hold out: ❤️+5. If not: you lose a region and ❤️−12.']],
        function (c) {
          var msg;
          if (c === 0) { n.w = Math.max(0, n.w - 4); n.f = Math.max(0, n.f - 2); n.hm = Math.max(0, n.hm - 10); addRel(me, by, 15); msg = 'You pay tribute to ' + nm(by) + '. Your people resent it, but there is no fighting this time.'; }
          else if (contest(def, att)) { n.hm = Math.min(100, n.hm + 5); addRel(me, by, -20); n.cd = 3; msg = 'Your people hold out. ' + nm(by) + '\'s soldiers pull back, for now.'; }
          else { var rs = regionsOf(me), cp = rs.filter(function (r) { return n.start.indexOf(r) !== 0; }), r = (cp.length ? cp : rs)[cp.length ? cp.length - 1 : 0]; transfer(r, by); n.hm = Math.max(0, n.hm - 12); msg = nm(by) + ' now claims ' + R[r][0] + ' and demands tribute from it. Its people still live there and keep resisting.'; }
          news((c === 0 ? '💰 ' : '🛡️ ') + msg, 1); return msg;
        });
      return;
    }
    if (q.k === 'warDeclared') {
      var w0 = warsOf(me).filter(function (w) { return w.A[0] === q.by; })[0];
      modal('<p class="kick">' + yearOf(S.t) + '</p><h2>⚔️ ' + esc(full(q.by)) + ' declares war on you</h2><p>' + esc(full(q.by)) + ' has gone to war with you' + (w0 && w0.A.length > 1 ? ', with ' + w0.A.slice(1).map(nm).join(' and ') : '') + '.' + (w0 && w0.B.length > 1 ? ' Your allies ' + w0.B.filter(function (x) { return x !== me; }).map(nm).join(' and ') + ' join on your side.' : '') + ' Raise regiments and build walls to defend, or offer peace on the Army tab.</p><button type="button" data-ok="1">To the Army tab</button>', null);
      $('mbody').querySelector('[data-ok]').onclick = function () { panel = 'army'; sub = null; next(); }; return;
    }
    if (q.k === 'peaceOffer') {
      var w = S.wars[q.w]; if (!w) { S.queue.shift(); nextModal(); return; }
      var t = q.terms, desc = t.take && t.take.length ? 'You give up ' + t.take.map(function (r) { return R[r][0]; }).join(' and ') + '.' : t.tribute ? 'You pay 💰2 tribute every 5 years, for 25 years.' : 'Nobody gains anything.';
      choiceModal('<p class="kick">' + yearOf(S.t) + '</p><h2>🕊️ ' + esc(full(q.from)) + ' offers peace</h2>', '<p>' + esc(desc) + '</p>', [['Accept peace', ''], ['Keep fighting', '']], function (c) { if (c === 0) { endWar(w, t); return 'The war is over.'; } return 'The war goes on.'; });
      return;
    }
    S.queue.shift(); nextModal();
  }
  function fxText(fx) { var e = []; if (fx.f) e.push('🌽' + (fx.f > 0 ? '+' : '') + fx.f); if (fx.w) e.push('💰' + (fx.w > 0 ? '+' : '') + fx.w); if (fx.k) e.push('📜+' + fx.k); if (fx.hm) e.push('❤️' + (fx.hm > 0 ? '+' : '') + fx.hm); if (fx.st) e.push('🛡️+' + fx.st); if (fx.pop) e.push('👪' + fx.pop + '%'); if (fx.dev) e.push('🏘️ capital +1 development');
    if (fx.rel && typeof fx.rel === 'number') e.push(fx.rel > 0 ? 'neighbors friendlier' : 'neighbors less friendly'); else if (fx.rel) e.push(nm(fx.rel[0]) + (fx.rel[1] > 0 ? ' friendlier' : ' less friendly'));
    if (fx.join) e.push(MIN[fx.join][0] + ' joins you'); if (fx.unban) e.push('ocean voyages allowed again'); if (fx.item) e.push(IT[fx.item][0] + ' ' + IT[fx.item][1]); if (fx.gamble) e.push('a gamble'); if (fx.defend) e.push('a test of strength'); return e.join(' · '); }
  function cardById(id) { var p = id.split(':'); if (p[0] === 'g') return C.G[+p[1]]; return (C.NQ[p[1]] || []).filter(function (c) { return c.t === +p[2]; })[0]; }
  function cardModal(q) {
    var c = cardById(q.id), me = S.me;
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
        $('qOk').focus(); $('qOk').onclick = next;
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
    var crossed = S.ex.length, n = S.N[me];
    var html = '<div class="mhd" style="--c:' + d.col + '"><span class="big" aria-hidden="true">' + d.i + '</span><div><p class="kick">1530 · The end of your reign</p><h2>' + esc(d.n) + '</h2></div></div>' +
      '<p class="stars" aria-label="' + stars + ' of 3 stars">' + '★★★'.slice(0, stars) + '<span class="dim">' + '★★★'.slice(stars) + '</span></p>' +
      '<p class="big2"><b>' + tot + '</b> legacy points <small>(' + L.pts + ' for your nation + ' + S.q.right * 2 + ' for ' + S.q.right + ' first-try answers)</small></p>' +
      '<h3>Your goals</h3><ul class="goals">' + d.goals.map(function (g) { var ok = goalMet(me, g[0]); return '<li class="' + (ok ? 'ok' : '') + '">' + (ok ? '✅ ' : '❌ ') + esc(g[1]) + '</li>'; }).join('') + '</ul>' +
      '<p><b>Your nation in 1530:</b> ' + regionsOf(me).length + ' regions with ' + regionsOf(me).reduce(function (s, r) { return s + dev(r); }, 0) + ' development · ' + n.maxR + ' trade routes at most · ' + (n.posts || []).length + ' trading posts · ' + allies(me).length + ' allies · ' + Object.keys(n.ideas).length + ' ideas · ' + n.wonWars + ' wars won · harmony ' + n.hm + ' · people ' + n.pop + '% · ' + newWorldItems(me).length + ' crops, animals or ideas from across the ocean.</p>' +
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
  function peace(kind, wi) {
    var w = S.wars[wi]; if (!w) return;
    var me = S.me, side = w.A.indexOf(me) >= 0 ? 'A' : 'B', sc = side === 'A' ? w.score : -w.score, foe = side === 'A' ? w.B[0] : w.A[0], held = takeable(occBy(w, side));
    var ok = false, t = null, why = '';
    if (kind === 'white') { ok = sc >= -10 && ((S.t - w.t0) * K() >= 2 || sc >= 0); t = { label: 'nobody gains anything (white peace)' }; why = 'They want more: the war score needs to be at least −10, and the war must have gone on a while.'; }
    if (kind === 'takepeace') { var need = held.reduce(function (s, r) { return s + regionValue(r); }, 0) * 0.8; ok = sc >= need; t = { take: held, winner: me, label: 'regions change hands' }; why = 'They refuse. You need a war score of about ' + Math.round(need) + ' to take those lands.'; }
    if (kind === 'tribpeace') { ok = sc >= 15; t = { tribute: [foe, me], winner: me, label: 'tribute is paid' }; why = 'They refuse. You need a war score of at least 15.'; }
    if (ok) { endWar(w, t); toast('🕊️ ' + nm(foe) + ' accepts. The war is over.'); } else toast('🙅 ' + why);
    save(); render();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.n) { startAs(b.dataset.n); return; }
    if (b.dataset.tab) { panel = b.dataset.tab; sub = null; drawPanel(); return; }
    if (b.dataset.ord) { sub = { k: b.dataset.ord }; panel = 'orders'; if (sub.k === 'learn') { panel = 'ideas'; sub = null; } drawPanel(); if (sub && sub.k === 'explore') drawMap(); $('pbody').scrollTop = 0; return; }
    if (b.dataset.back) { sub = null; drawPanel(); drawMap(); return; }
    var dd = b.dataset.do; if (!dd || !S) return;
    var me = S.me, n = S.N[me];
    if (dd === 'endroute') { var o = b.dataset.a; S.routes = S.routes.filter(function (p) { return !((p[0] === me && p[1] === o) || (p[1] === me && p[0] === o)); }); addRel(me, o, -10); news('You end your trade route with ' + full(o) + '.', 1); save(); render(); return; }
    if (dd === 'tax') { n.tax = b.dataset.a; save(); render(); return; }
    if (dd === 'tol') { n.tol = b.dataset.a; save(); render(); return; }
    if (dd === 'loan') { n.loan = 1; n.w += 10; news('🏦 You borrow 💰10.', 1); save(); render(); return; }
    if (dd === 'repay') { n.loan = 0; n.w -= 10; news('🏦 You repay your loan.', 1); save(); render(); return; }
    if (dd === 'disband') { n.st = Math.max(1, n.st - 2); news('🏠 You send 2 regiments home. Upkeep goes down.', 1); save(); render(); return; }
    if (dd === 'white' || dd === 'takepeace' || dd === 'tribpeace') { peace(dd, +b.dataset.a); return; }
    act(dd, b.dataset.a, b.dataset.b);
    if (panel === 'orders') sub = null; render();
  });
  $('endTurn').onclick = function () {
    if (S.done) { showEnd(); return; }
    if (S.queue.length) { nextModal(); return; }
    var n = S.N[S.me];
    if (n.orders > 0 && !confirm('You still have ' + n.orders + ' order' + (n.orders > 1 ? 's' : '') + ' left. End the turn anyway?')) return;
    sub = null; endTurn();
  };
  $('cont').onclick = function () { S = load(); if (S) { if (S.upgraded) { delete S.upgraded; toast('Your saved game was updated to the new, deeper version. Check the new Realm, Ideas and Army tabs.'); } enterGame(); } };
  $('howBtn').onclick = function () { $('how').open = true; $('how').scrollIntoView({ behavior: 'smooth' }); };
  $('toMenu').onclick = function () { save(); S = null; menu(); };
  $('modal').addEventListener('keydown', function (e) { if (e.key === 'Tab') { var f = $('mbody').querySelectorAll('button:not([disabled]),[href]'); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  mapEvents();
  GS.box($('save'));
  window.N1450G = { get S() { return S; }, endTurn: endTurn, act: act, frontier: frontier, legacy: legacy, goalMet: goalMet, budget: budget, strength: strength, declareWar: declareWar, newGame: function (id, m) { newGame(id, m); enterGame(); }, nextModal: nextModal };
  menu();
})();

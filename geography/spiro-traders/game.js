/* Spiro Mound Traders · Walker Labs. Trade by canoe from Spiro around AD 1200. */
(function () {
'use strict';
var D = window.SPD, MP = window.SP_MAP, G = D.G, P = D.P;
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var SEAS = ['Spring', 'Summer', 'Fall', 'Winter'], SEI = ['🌱', '☀️', '🍂', '❄️'];
var CAP = 12, FOOD = 2;
var KP = 'mwSpiroTraders', KS = 'mwSpiroTradersSave';
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var prog = function () { try { return JSON.parse(localStorage.getItem(KP) || '{}'); } catch (e) { return {}; } };
var saveProg = function (p) { try { localStorage.setItem(KP, JSON.stringify(p)); } catch (e) {} };
var S = null;
var GS = window.MWGame ? MWGame({ name: 'Spiro Mound Traders', key: 'spiro', area: 'ss', site: 'Social Studies Lab',
  where: function () { return S ? mis().t + ', ' + SEAS[S.season] + ' ' + S.year : 'Menu'; } }) : { answer: function () {}, run: function () {}, box: function () {}, student: function () { return null; } };
GS.box($('save'));

function mis() { return S.mid === 'free' ? D.FREE : D.M.filter(function (m) { return m.id === S.mid; })[0]; }
function say(t) { $('live').textContent = ''; setTimeout(function () { $('live').textContent = t; }, 30); }
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(a) { return a[rnd(a.length)]; }
function lc(g) { return G[g].lc || G[g].n.toLowerCase(); }
function nm(id) { return (P[id].the === false ? '' : 'the ') + P[id].n; }
function Nm(id) { var t = nm(id); return t.charAt(0).toUpperCase() + t.slice(1); }
function gi(g) { return G[g].i + ' ' + G[g].n; }
function cnt(o) { var n = 0; for (var k in o) n += o[k] || 0; return n; }
function add(o, g, n) { o[g] = (o[g] || 0) + n; if (o[g] <= 0) delete o[g]; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function hearts(n) { var s = ''; for (var i = 0; i < 5; i++) s += i < n ? '♥' : '♡'; return '<span class="hearts" aria-label="' + n + ' of 5 hearts">' + s + '</span>'; }
function worth(o) { var v = 0; for (var k in o) v += (G[k] ? G[k].v : 0) * (o[k] || 0); return v; }
function persist() { try { if (S && !S.over) localStorage.setItem(KS, JSON.stringify(S)); } catch (e) {} }
function clearSave() { try { localStorage.removeItem(KS); } catch (e) {} }
function seasonsLeft() { return mis().turns - S.used; }

/* ---------- map ---------- */
var SVGNS = 'http://www.w3.org/2000/svg';
function pj(p) { return [(p[0] - MP.lon0) * MP.c * MP.k, (MP.lat1 - p[1]) * MP.k]; }
function pathOf(names) { return names.map(function (n) { return pj(D.N[n]); }); }
function d(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); }
function drawMap() {
  var m = $('map'); m.setAttribute('viewBox', '0 0 ' + MP.W + ' ' + MP.H);
  var h = '<path class="land" d="' + MP.land + '"/><path class="lake" d="' + MP.lakes + '"/>';
  h += '<g id="g-st"><path class="stl" d="' + MP.states + '"/><path class="bdl" d="' + MP.borders + '"/></g>';
  MP.rivers.forEach(function (r) { h += '<path class="riv" style="stroke-width:' + (r[1] === 1 ? 3.2 : r[1] === 2 ? 2.4 : 1.5) + '" d="' + r[2] + '"/>'; });
  function t(cls, ll, txt, anchor) { var p = pj(ll); return '<text class="' + cls + '" x="' + p[0].toFixed(0) + '" y="' + p[1].toFixed(0) + '" stroke-width="4"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + esc(txt) + '</text>'; }
  h += t('wt', [-90.8, 27.6], 'Gulf of Mexico', 'middle') + t('wt', [-87.2, 48.1], 'Lake Superior', 'middle') + t('wt', [-86.2, 43.0], 'Lake Michigan', 'end');
  h += t('gt', [-100.6, 40.2], 'Great Plains', 'middle') + t('gt', [-92.6, 37.3], 'Ozark Plateau', 'middle') + t('gt', [-81.6, 37.6], 'Appalachian Mts.', 'middle');
  h += '<g id="g-nm">' + t('rt', [-92.2, 35.5], 'Arkansas R.', 'middle') + t('rt', [-90.6, 33.0], 'Mississippi R.', 'start') + t('rt', [-86.0, 37.85], 'Ohio R.', 'middle') + t('rt', [-94.6, 39.55], 'Missouri R.', 'middle') + t('rt', [-97.2, 33.55], 'Red R.', 'middle') + t('rt', [-96.6, 35.62], 'Canadian R.', 'middle') + t('rt', [-88.45, 36.3], 'Tennessee R.', 'end') + '</g>';
  if (window.WLGfx && WLGfx.q.fancy) { var rf = ''; MP.rivers.forEach(function (r) { if (r[1] <= 2) rf += '<path class="rivflow" d="' + r[2] + '"/>'; }); h += '<g pointer-events="none">' + rf + '</g>'; }
  h += '<g id="g-route"></g><g id="g-pl"></g><g id="g-canoe"></g>';
  m.innerHTML = h;
  if (window.WLMapArt) WLMapArt.apply(m, { W: MP.W, H: MP.H, lat: function (y) { return MP.lat1 - y / MP.k; }, lon: function (x) { return MP.lon0 + x / (MP.c * MP.k); }, land: 'path.land', water: 'path.lake', res: 1150, pad: 120, shallow: 5, nonScaling: true });
}
var LAB = { red: [0, 46, 'middle'], ouach: [26, 8, 'start'], plains: [0, 46, 'middle'], cahokia: [26, 8, 'start'], gulf: [0, 46, 'middle'], apps: [0, 46, 'middle'], lakes: [0, 46, 'middle'] };
function drawPlaces() {
  var g = $('g-pl'); if (!g) return;
  var M0 = mis(), home = pj(D.N.spiro), h = '';
  D.ALL.forEach(function (id) {
    var p = P[id], xy = pj(p.pos), open = M0.open.indexOf(id) >= 0, sel = S.sel === id;
    var lab = p.n, lp = LAB[id] || [0, -30, 'middle'];
    h += '<g class="pl' + (open ? '' : ' off') + (sel ? ' sel' : '') + '" data-p="' + id + '" ' + (open ? 'tabindex="0" role="button" aria-label="' + esc(p.n + ', ' + p.L + ' season trip' + (S.met[id] ? '' : ', not visited yet')) + '"' : 'aria-hidden="true"') + '>' +
      '<circle cx="' + xy[0].toFixed(0) + '" cy="' + xy[1].toFixed(0) + '" r="20"/><text class="pe" x="' + xy[0].toFixed(0) + '" y="' + (xy[1] + 9).toFixed(0) + '" text-anchor="middle">' + p.i + '</text>' +
      '<text class="pn" stroke-width="5" x="' + (xy[0] + lp[0]).toFixed(0) + '" y="' + (xy[1] + lp[1]).toFixed(0) + '" text-anchor="' + lp[2] + '">' + esc(lab) + '</text></g>';
  });
  h += '<g class="home"><circle cx="' + home[0].toFixed(0) + '" cy="' + home[1].toFixed(0) + '" r="13"/><text class="pn" stroke-width="5" x="' + (home[0] + 4).toFixed(0) + '" y="' + (home[1] - 22).toFixed(0) + '" text-anchor="middle">⭐ Spiro</text></g>';
  g.innerHTML = h;
  Array.prototype.forEach.call(g.querySelectorAll('.pl:not(.off)'), function (el) {
    var go = function () { if (S.view === 'home' || S.view === 'plan') { S.sel = el.getAttribute('data-p'); S.view = 'plan'; render(); } };
    el.addEventListener('click', go);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}
function drawRoute(id) {
  var g = $('g-route'); if (!g) return;
  g.innerHTML = id ? '<path class="route" d="' + d(pathOf(P[id].path)) + '"/>' : '';
}
function canoeAt(xy) { var g = $('g-canoe'); g.innerHTML = xy ? '<g class="canoe" transform="translate(' + xy[0].toFixed(1) + ' ' + xy[1].toFixed(1) + ')"><circle r="19" fill="#f2b632" stroke="#5a2d0c" stroke-width="3"/><text y="9" text-anchor="middle" font-size="24" stroke="none">🛶</text></g>' : ''; }
function animate(pts, ms, cb) {
  var L = [0]; for (var i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  var tot = L[L.length - 1] || 1;
  if (RM) { canoeAt(pts[pts.length - 1]); setTimeout(cb, 150); return; }
  var t0 = null;
  function f(ts) {
    if (!t0) t0 = ts; var u = Math.min(1, (ts - t0) / ms), want = u * tot, j = 1;
    while (j < L.length - 1 && L[j] < want) j++;
    var a = pts[j - 1], b = pts[j], seg = (L[j] - L[j - 1]) || 1, w = (want - L[j - 1]) / seg;
    canoeAt([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]);
    if (u < 1) requestAnimationFrame(f); else cb();
  }
  requestAnimationFrame(f);
}

/* ---------- prices ---------- */
function stockOf(id) { var s = {}, h = P[id].have; for (var k in h) s[k] = h[k]; if (mis().drought && id === 'red') s.corn = 8; if (mis().drought && id === 'plains') s.robe = 10; return s; }
function wants(id, g) { return P[id].want.indexOf(g) >= 0 || (mis().drought && id === 'plains' && g === 'corn'); }
/* what a good you give is worth to them (0 = they will not take it) */
function giveVal(id, g) {
  if (P[id].have[g] || (mis().drought && id === 'red' && g === 'corn')) return 0;
  var m = wants(id, g) ? 1.6 : 1;
  if (mis().drought && id === 'plains' && g === 'corn') m = 2.5;
  var sold = (S.sold[id] && S.sold[id][g]) || 0;
  m *= Math.max(0.5, Math.pow(0.9, sold));
  m *= 1 + 0.05 * (S.hearts[id] || 0);
  return Math.max(1, Math.round(G[g].v * m));
}
/* what a good you take costs */
function takeVal(id, g) {
  var r = (P[id].rate && P[id].rate[g]) || 0.55;
  r *= 1 - 0.04 * (S.hearts[id] || 0);
  return Math.max(1, Math.round(G[g].v * r));
}

/* ---------- start / save ---------- */
function newState(mid) {
  var M0 = mid === 'free' ? D.FREE : D.M.filter(function (m) { return m.id === mid; })[0];
  var st = {}; for (var k in M0.store) st[k] = M0.store[k];
  var hs = {}; D.ALL.forEach(function (id) { hs[id] = (id === 'red' || id === 'ouach' || id === 'plains') ? 1 : 0; });
  return { v: 1, mid: mid, season: M0.season, year: M0.year, used: 0, store: st, shop: [], hearts: hs, met: {}, sold: {}, hunger: 0, log: [], view: 'home', sel: null, trip: null, qN: 0, qR: 0, pq: {}, trips: 0, done: false };
}
function start(mid) { S = newState(mid); clearSave(); showGame(); intro(); }
function showGame() { $('menu').classList.add('hide'); $('done').classList.add('hide'); $('game').classList.remove('hide'); drawMap(); render(); scrollTo(0, 0); }
function intro() {
  var M0 = mis();
  box('<h2 id="boxh">' + M0.i + ' ' + esc(M0.t) + '</h2><p>' + esc(M0.intro) + '</p>' + goalsHTML() + '<div class="msg fact">💡 ' + esc(M0.tip) + '</div><p class="mut">You have ' + M0.turns + ' seasons, starting in ' + SEAS[M0.season].toLowerCase() + ' ' + M0.year + '.</p><div class="row"><button id="bx1">Start trading</button></div>', function () { $('bx1').onclick = closeBox; });
}

/* ---------- overlay ---------- */
var lastFocus = null;
function box(html, after) {
  lastFocus = document.activeElement;
  $('box').innerHTML = html; $('ov').classList.remove('hide');
  if (after) after();
  var f = $('box').querySelector('button'); if (f) f.focus();
}
function closeBox() { $('ov').classList.add('hide'); $('box').innerHTML = ''; try { if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus(); } catch (e) {} }
$('ov').addEventListener('keydown', function (e) {
  if (e.key !== 'Tab') return;
  var f = $('box').querySelectorAll('button:not([disabled])'); if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
});

/* ---------- render ---------- */
function goalsHTML(live) {
  var M0 = mis(), g = M0.goals, keys = Object.keys(g);
  if (!keys.length) return '<p><b>Goal:</b> build the richest storehouse you can. Score = storehouse worth + 5 for each friendship heart − 10 for each hungry season.</p>';
  var h = '<ul class="goals">';
  keys.forEach(function (k) { var have = S.store[k] || 0, ok = have >= g[k]; h += '<li><span class="gi">' + G[k].i + '</span><span>' + g[k] + ' ' + esc(G[k].n) + (live ? ' <span class="mut">(' + have + ' in storehouse)</span>' : '') + '</span>' + (live ? '<span class="chk ' + (ok ? 'ok' : 'mut') + '">' + (ok ? '✓ done' : have + '/' + g[k]) + '</span>' : '') + '</li>'; });
  h += '<li><span class="gi">🌽</span><span>Keep every family fed' + (live ? ' <span class="mut">(hungry seasons: ' + S.hunger + ')</span>' : '') + '</span>' + (live ? '<span class="chk ' + (S.hunger ? 'bad' : 'ok') + '">' + (S.hunger ? '✗' : '✓') + '</span>' : '') + '</li>';
  return h + '</ul>';
}
function goalsMet() { var g = mis().goals, k; for (k in g) if ((S.store[k] || 0) < g[k]) return false; return Object.keys(g).length > 0; }
function upkeep(s) { return s === 3 ? 4 : 3; }
function renderBar() {
  var c = S.store.corn || 0;
  $('bar').innerHTML = '<span class="pill">' + SEI[S.season] + ' ' + SEAS[S.season] + ' ' + S.year + '</span><span class="pill">⏳ ' + seasonsLeft() + ' season' + (seasonsLeft() === 1 ? '' : 's') + ' left</span><span class="pill' + (c < upkeep(S.season) + FOOD ? ' low' : '') + '">🌽 ' + c + ' corn</span><span class="pill">📦 Storehouse worth ' + worth(S.store) + '</span>' + (S.hunger ? '<span class="pill low">😟 ' + S.hunger + ' hungry season' + (S.hunger > 1 ? 's' : '') + '</span>' : '') + '<button class="g sm" id="b-menu">☰ Missions</button><button class="g sm" id="b-book">📖 Spiro Story</button>';
  $('b-menu').onclick = function () { persist(); menu(); };
  $('b-book').onclick = book;
}
function render() {
  renderBar(); drawPlaces();
  var v = S.view;
  if (v === 'home') { drawRoute(null); canoeAt(null); homeView(); }
  else if (v === 'plan') { drawRoute(S.sel); canoeAt(null); planView(); }
  else if (v === 'pack') { drawRoute(S.sel); packView(); }
  else if (v === 'market') { drawRoute(S.trip.dest); canoeAt(pj(P[S.trip.dest].pos)); marketView(); }
  else if (v === 'travel') { $('side').innerHTML = '<div class="card"><h3>🛶 On the river</h3><p>' + esc(P[S.trip.dest].how) + '.</p></div>'; }
  $('t-st').onclick = function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); $('g-st').style.display = on ? '' : 'none'; };
  $('t-nm').onclick = function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); $('g-nm').style.display = on ? '' : 'none'; };
}
function storeTable(o, emptyMsg) {
  var ks = D.ORDER.filter(function (k) { return o[k]; });
  if (!ks.length) return '<p class="mut">' + esc(emptyMsg || 'Empty.') + '</p>';
  return '<table class="stores"><tbody>' + ks.map(function (k) { return '<tr><td class="ic" aria-hidden="true">' + G[k].i + '</td><td>' + esc(G[k].n) + '</td><td class="n">' + o[k] + '</td></tr>'; }).join('') + '</tbody></table>';
}
function shopCap(home) { return home ? 5 : 3; }
function homeView() {
  persist();
  var M0 = mis(), left = seasonsLeft();
  var h = '<div class="card"><h3>🏛️ The leaders want</h3>' + goalsHTML(true) + (goalsMet() ? '<div class="msg good">✅ You have everything the leaders asked for. You can finish now or keep trading to build up the storehouse.</div><button id="b-fin">Show the leaders now</button>' : '') + '</div>';
  h += '<div class="card"><h3>🧺 What next this ' + SEAS[S.season].toLowerCase() + '?</h3>';
  if (left <= 0) h += '<p>No seasons left.</p><button id="b-end">See how you did</button>';
  else h += '<div class="acts"><button id="b-plan">🛶 Plan a trade trip</button><button class="g" id="b-stay">🏡 Stay home this season</button></div><p class="mut" style="margin:8px 0 0;font-size:14px">Tip: tap a trade partner on the map. Staying home lets the workshop make up to ' + shopCap(true) + ' items instead of ' + shopCap(false) + ', and the crew catches fish (+2 corn).</p>';
  h += '</div>';
  /* workshop */
  h += '<div class="card"><h3>🛠️ Workshop</h3><p class="mut" style="margin:0 0 6px;font-size:14px">Put raw materials in the workshop. Craftworkers finish up to ' + shopCap(false) + ' items each season (' + shopCap(true) + ' if you stay home).</p><div class="list">';
  D.RECIPES.forEach(function (r) {
    var raw = r[0], fin = r[1], have = S.store[raw] || 0, inq = S.shop.filter(function (x) { return x === fin; }).length;
    h += '<div class="step"><span class="ic" aria-hidden="true">' + G[fin].i + '</span><div><b>' + esc(G[fin].n) + '</b><small>1 ' + esc(G[raw].n) + ' (worth ' + G[raw].v + ') → 1 ' + esc(G[fin].n) + ' (worth ' + G[fin].v + '). You have ' + have + ' ' + esc(lc(raw)) + '.</small></div><div class="ctl"><button class="g sm" data-un="' + fin + '" aria-label="Take 1 ' + esc(G[raw].n) + ' back out"' + (inq ? '' : ' disabled') + '>−</button><output aria-label="In the workshop">' + inq + '</output><button class="g sm" data-sh="' + raw + '" aria-label="Put 1 ' + esc(G[raw].n) + ' in the workshop"' + (have ? '' : ' disabled') + '>+</button></div></div>';
  });
  h += '</div>' + (S.shop.length ? '<p style="margin:8px 0 0;font-size:14px">In the workshop: <b>' + S.shop.length + '</b> item' + (S.shop.length > 1 ? 's' : '') + ' (done in about ' + Math.ceil(S.shop.length / shopCap(false)) + ' season' + (S.shop.length > shopCap(false) ? 's' : '') + ').</p>' : '') + '</div>';
  h += '<div class="card"><h3>🏠 Storehouse</h3>' + storeTable(S.store, 'The storehouse is empty.') + '<p class="mut" style="margin:6px 0 0;font-size:13px">Every season families eat ' + upkeep(0) + ' corn (' + upkeep(3) + ' in winter). Spiro families make 1 pottery and 1 cloth each season. Corn is harvested in the fall' + (M0.drought ? ', but the drought will make the harvest small' : '') + '.</p></div>';
  if (S.log.length) h += '<div class="card"><h3>📜 Trader\'s log</h3><ol class="log" reversed>' + S.log.slice(-12).reverse().map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol></div>';
  $('side').innerHTML = h;
  if ($('b-fin')) $('b-fin').onclick = finish;
  if ($('b-end')) $('b-end').onclick = finish;
  if ($('b-plan')) $('b-plan').onclick = function () { S.view = 'plan'; render(); };
  if ($('b-stay')) $('b-stay').onclick = stayHome;
  Array.prototype.forEach.call($('side').querySelectorAll('[data-sh]'), function (b) { b.onclick = function () { var raw = b.getAttribute('data-sh'); var fin = D.RECIPES.filter(function (r) { return r[0] === raw; })[0][1]; if (!S.store[raw]) return; add(S.store, raw, -1); S.shop.push(fin); homeView(); renderBar(); focusSame('[data-sh="' + raw + '"]'); }; });
  Array.prototype.forEach.call($('side').querySelectorAll('[data-un]'), function (b) { b.onclick = function () { var fin = b.getAttribute('data-un'), i = S.shop.lastIndexOf(fin); if (i < 0) return; S.shop.splice(i, 1); add(S.store, G[fin].made, 1); homeView(); renderBar(); focusSame('[data-un="' + fin + '"]'); }; });
}
function focusSame(sel) { var el = $('side').querySelector(sel); if (el && !el.disabled) el.focus(); else { var o = el && el.parentNode.querySelector('button:not([disabled])'); if (o) o.focus(); } }

function blockReason(id) {
  var p = P[id], left = seasonsLeft(), arr = (S.season + Math.floor(p.L / 2)) % 4;
  if (p.L > left) return 'Not enough seasons left: this trip takes ' + p.L + ' and you have ' + left + '.';
  if (p.north && (S.season === 3 || arr === 3)) return 'Lake Superior will be frozen and the trails snowed in. Go north in spring or summer.';
  if ((S.store.corn || 0) < FOOD * p.L) return 'Not enough corn to feed the paddlers (' + FOOD * p.L + ' corn needed).';
  return '';
}
function tagList(id) {
  var p = P[id], h = '<div class="tags">';
  Object.keys(stockOf(id)).forEach(function (g) { h += '<span class="tag have">Has ' + G[g].i + ' ' + esc(G[g].n) + '</span>'; });
  h += '</div><div class="tags" style="margin-top:4px">';
  D.ORDER.filter(function (g) { return wants(id, g); }).forEach(function (g) { h += '<span class="tag want">Wants ' + G[g].i + ' ' + esc(G[g].n) + '</span>'; });
  return h + '</div>';
}
function planView() {
  var M0 = mis(), h = '<div class="card"><h3>🛶 Plan a trade trip</h3><p class="mut" style="margin:0 0 8px;font-size:14px">Pick a trade partner. Trips are counted in seasons there and back.</p><div class="dest" role="group" aria-label="Trade partners">';
  M0.open.forEach(function (id) {
    var p = P[id], why = blockReason(id);
    h += '<button data-d="' + id + '" aria-pressed="' + (S.sel === id) + '"><b>' + p.i + ' ' + esc(p.n) + '</b> · ' + p.L + ' season' + (p.L > 1 ? 's' : '') + ' ' + hearts(S.hearts[id] || 0) + '<small>' + esc(p.who) + (why ? ' · <span class="bad">' + esc(why) + '</span>' : '') + '</small></button>';
  });
  h += '</div></div>';
  if (S.sel && M0.open.indexOf(S.sel) >= 0) {
    var p = P[S.sel], why = blockReason(S.sel);
    h += '<div class="card"><h3>' + p.i + ' ' + esc(p.n) + '</h3><p style="margin:0 0 6px">' + esc(p.about) + '</p><p class="mut" style="margin:0 0 6px;font-size:14px">Route: ' + esc(p.how) + '. Round trip: ' + p.L + ' season' + (p.L > 1 ? 's' : '') + '. Paddlers eat ' + FOOD * p.L + ' corn.</p>' + tagList(S.sel) +
      (why ? '<div class="msg bad">' + esc(why) + '</div>' : '') + '<div class="acts" style="margin-top:10px"><button id="b-pack"' + (why ? ' disabled' : '') + '>Pack the canoe →</button><button class="g" id="b-back">Back</button></div></div>';
  } else h += '<div class="card"><button class="g" id="b-back">Back</button></div>';
  $('side').innerHTML = h;
  Array.prototype.forEach.call($('side').querySelectorAll('[data-d]'), function (b) { b.onclick = function () { S.sel = b.getAttribute('data-d'); render(); var n = $('b-pack'); if (n && !n.disabled) n.focus(); }; });
  $('b-back').onclick = function () { S.view = 'home'; S.sel = null; render(); };
  if ($('b-pack')) $('b-pack').onclick = function () { S.load = {}; S.view = 'pack'; render(); };
}
function packView() {
  var p = P[S.sel], food = FOOD * p.L, used = cnt(S.load) + food, room = CAP - used;
  var h = '<div class="card"><h3>📦 Pack the canoe for ' + esc(nm(S.sel)) + '</h3><p style="margin:0 0 6px">The canoe holds <b>' + CAP + '</b> loads. Food for the paddlers takes <b>' + food + '</b>.</p><div class="meter" style="--c:' + (room ? '#8a4b14' : '#c92a2a') + '" role="img" aria-label="' + used + ' of ' + CAP + ' loads"><i style="width:' + (100 * used / CAP) + '%"></i></div><p style="margin:4px 0 8px;font-size:14px"><b>' + used + ' of ' + CAP + '</b> loads used · ' + room + ' left</p>' + tagList(S.sel) + '<div class="list" style="margin-top:8px">';
  var any = false;
  D.ORDER.forEach(function (g) {
    var have = (S.store[g] || 0) - (g === 'corn' ? food : 0), n = S.load[g] || 0;
    if (have <= 0 && !n) return; any = true;
    var w = wants(S.sel, g), hv = P[S.sel].have[g];
    h += '<div class="step"><span class="ic" aria-hidden="true">' + G[g].i + '</span><div><b>' + esc(G[g].n) + '</b> ' + (w ? '<span class="tag want">They want it</span>' : hv ? '<span class="tag no">They have plenty</span>' : '') + '<small>' + (have - n) + ' left at home · worth ' + G[g].v + '</small></div><div class="ctl"><button class="g sm" data-m="' + g + '" aria-label="Load 1 less ' + esc(G[g].n) + '"' + (n ? '' : ' disabled') + '>−</button><output aria-label="Loaded">' + n + '</output><button class="g sm" data-p="' + g + '" aria-label="Load 1 more ' + esc(G[g].n) + '"' + (n < have && room > 0 ? '' : ' disabled') + '>+</button></div></div>';
  });
  if (!any) h += '<p class="mut">Nothing to load. You can still go and look, or give a gift.</p>';
  var after = (S.store.corn || 0) - food - (S.load.corn || 0);
  h += '</div>' + (after < upkeep(S.season) * p.L ? '<div class="msg bad">⚠ Only ' + after + ' corn will be left at home, and families eat about ' + upkeep(S.season) * p.L + ' while you are gone' + (S.season + p.L > 2 && S.season <= 2 ? ' (the fall harvest will help)' : '') + '.</div>' : '') +
    '<div class="acts" style="margin-top:10px"><button id="b-go">🛶 Set off</button><button class="g" id="b-back">Back</button></div></div>';
  $('side').innerHTML = h;
  Array.prototype.forEach.call($('side').querySelectorAll('[data-p]'), function (b) { b.onclick = function () { var g = b.getAttribute('data-p'); add(S.load, g, 1); packView(); focusSame('[data-p="' + g + '"]'); }; });
  Array.prototype.forEach.call($('side').querySelectorAll('[data-m]'), function (b) { b.onclick = function () { var g = b.getAttribute('data-m'); add(S.load, g, -1); packView(); focusSame('[data-m="' + g + '"]'); }; });
  $('b-back').onclick = function () { S.view = 'plan'; render(); };
  $('b-go').onclick = setOff;
}

/* ---------- trip ---------- */
function setOff() {
  var id = S.sel, p = P[id], food = FOOD * p.L;
  add(S.store, 'corn', -food);
  for (var g in S.load) add(S.store, g, -S.load[g]);
  S.trip = { dest: id, cargo: S.load, food: food - p.L, depart: S.season, gifted: false, generous: false, bonus: 0, notes: [] };
  S.load = {}; S.view = 'travel'; S.trips++;
  render(); say('Setting off for ' + nm(id) + '.');
  var pts = pathOf(p.path);
  animate(pts, Math.min(3600, 1100 + p.L * 900), function () { tripEvent('go', arrive); });
}
function arrSeason() { return (S.trip.depart + Math.floor(P[S.trip.dest].L / 2)) % 4; }
function loseLoad(n) {
  var out = [];
  for (var i = 0; i < n; i++) { var ks = Object.keys(S.trip.cargo); if (!ks.length) break; var g = pick(ks); add(S.trip.cargo, g, -1); out.push(lc(g)); }
  return out;
}
var EV = [
  { id: 'flood', ok: function (c) { return c.season === 0 && c.leg === 'go'; }, t: '🌧️ Spring flood', x: 'Heavy spring rains have flooded the river. The water is fast and brown and full of floating trees.', f: 'Rivers rise in spring when rain falls and snow melts upstream.',
    ch: [['Wait on high ground for the water to drop', function () { if ((S.store.corn || 0) > 0) add(S.store, 'corn', -1); return 'You wait three days. The paddlers eat a little extra food (1 corn from home).'; }],
      ['Paddle on through the flood', function () { if (Math.random() < 0.45) { var l = loseLoad(1); return l.length ? 'A wave swamps the canoe! You lose 1 ' + l[0] + '.' : 'A wave swamps the canoe, but you had nothing to lose.'; } return 'The fast water carries you along safely. Lucky!'; }]] },
  { id: 'shallow', ok: function (c) { return c.season === 1 && (c.dest === 'plains' || c.dest === 'red' || c.dest === 'ouach'); }, t: '🏜️ Low water', x: 'Summer heat has made the river low. Sandbars block the way.', f: 'Carrying a canoe and its cargo over land around a shallow or blocked part of a river is called a portage.',
    ch: [['Carry the canoe and cargo around the shallow stretch', function () { return 'Hard, slow work, but nothing is lost.'; }],
      ['Try to float over the sandbars', function () { if (Math.random() < 0.4) { var l = loseLoad(1); return l.length ? 'The canoe scrapes and tips. You lose 1 ' + l[0] + '.' : 'The canoe scrapes and tips, but nothing falls out.'; } return 'You slide over the sandbars. Lucky!'; }]] },
  { id: 'storm', ok: function (c) { return c.dest === 'gulf' && (c.arr === 1 || c.arr === 2); }, w: 3, t: '⛈️ Gulf storm', x: 'Dark clouds roll in from the Gulf of Mexico and the wind is rising.', f: 'Hurricanes and big storms are most common on the Gulf of Mexico in late summer and fall.',
    ch: [['Pull ashore and wait it out', function () { if ((S.store.corn || 0) > 0) add(S.store, 'corn', -1); return 'The storm howls for two days. You stay safe on shore (1 corn eaten from home).'; }],
      ['Keep paddling along the coast', function () { if (Math.random() < 0.55) { var l = loseLoad(2); return l.length ? 'Huge waves wash over the canoe! You lose ' + l.join(' and ') + '.' : 'Huge waves wash over the canoe, but nothing is lost.'; } return 'You race the storm and reach shelter just in time.'; }]] },
  { id: 'waves', ok: function (c) { return c.dest === 'lakes'; }, w: 2, t: '🌬️ Waves on Lake Superior', x: 'Strong winds whip up big waves on the open lake.', f: 'Lake Superior is so big that storms can make waves taller than a person.',
    ch: [['Wait on the beach for calm water', function () { return 'You wait a day. The wind dies down and you paddle on safely.'; }],
      ['Cross the open bay now', function () { if (Math.random() < 0.5) { var l = loseLoad(1); return l.length ? 'A wave crashes into the canoe. You lose 1 ' + l[0] + '.' : 'A wave crashes into the canoe, but nothing is lost.'; } return 'You make it across. That was close!'; }]] },
  { id: 'current', ok: function (c) { return c.leg === 'go' && (c.dest === 'cahokia' || c.dest === 'lakes' || c.dest === 'apps'); }, w: 2, t: '💪 Paddling upstream', x: 'Going up the Mississippi River means paddling against a strong current.', f: 'Paddlers going upstream stayed close to the riverbank, where the water moves more slowly.',
    ch: [['Stay close to the riverbank', function () { return 'The slower water near the bank makes the work easier. Nothing lost.'; }],
      ['Paddle up the middle of the river', function () { if (Math.random() < 0.35) { var l = loseLoad(1); return l.length ? 'A floating tree slams into the canoe! You lose 1 ' + l[0] + '.' : 'A floating tree slams into the canoe, but nothing is lost.'; } return 'Hard work, but you make it.'; }]] },
  { id: 'welcome', ok: function () { return true; }, t: '🍲 A friendly village', x: 'A village beside the river invites your crew to eat and rest.', f: 'Sharing food with visitors was an important way to show friendship and respect.',
    ch: [['Thank them and share some of your goods', function () { var ks = Object.keys(S.trip.cargo).sort(function (a, b) { return G[a].v - G[b].v; }); if (ks.length) { add(S.trip.cargo, ks[0], -1); S.trip.bonus += 3; return 'You give 1 ' + lc(ks[0]) + '. They send you off with dried corn (+3 corn for home).'; } S.trip.bonus += 1; return 'You have nothing to share, but they still give you a little food (+1 corn for home).'; }],
      ['Thank them and move on', function () { S.trip.bonus += 1; return 'They give your crew a meal and a little food for the trip (+1 corn for home).'; }]] }
];
function traderEvent(c) {
  var ks = Object.keys(S.trip.cargo).filter(function (g) { return G[g].v >= 3; });
  if (!ks.length) return null;
  var gv = pick(ks), opts = D.ORDER.filter(function (g) { return g !== gv && !G[g].made && G[g].v * 2 <= G[gv].v * 1.6 && G[g].v * 2 >= G[gv].v * 0.9; });
  if (!opts.length) return null;
  var gt = pick(opts);
  return { id: 'trader', t: '🛶 Traders on the river', x: 'You meet traders paddling the other way. They offer 2 ' + lc(gt) + ' (worth ' + G[gt].v * 2 + ') for 1 of your ' + lc(gv) + ' (worth ' + G[gv].v + ').', f: 'Goods often passed from trader to trader along the rivers before they reached their final home.',
    ch: [['Make the trade', function () { add(S.trip.cargo, gv, -1); add(S.trip.cargo, gt, 2); if (cnt(S.trip.cargo) + S.trip.food > CAP) { add(S.trip.cargo, gt, -1); return 'You trade, but there is only room for 1 ' + lc(gt) + ' in the canoe.'; } return 'You trade 1 ' + lc(gv) + ' for 2 ' + lc(gt) + '.'; }],
      ['Say no thanks', function () { return 'You wish them a good journey and paddle on.'; }]] };
}
function tripEvent(leg, cb) {
  if (Math.random() > (leg === 'go' ? 0.65 : 0.4)) { cb(); return; }
  var c = { season: leg === 'go' ? S.trip.depart : arrSeason(), leg: leg, dest: S.trip.dest, arr: arrSeason() };
  var pool = [];
  EV.forEach(function (e) { if (e.ok(c)) for (var i = 0; i < (e.w || 1); i++) pool.push(e); });
  var tr = traderEvent(c); if (tr) pool.push(tr);
  if (!pool.length) { cb(); return; }
  var e = pick(pool);
  box('<h2 id="boxh">' + e.t + '</h2><p>' + esc(e.x) + '</p><div class="qopts">' + e.ch.map(function (o, i) { return '<button data-c="' + i + '">' + esc(o[0]) + '</button>'; }).join('') + '</div><div id="evres"></div>', function () {
    Array.prototype.forEach.call($('box').querySelectorAll('[data-c]'), function (b) {
      b.onclick = function () {
        var r = e.ch[+b.getAttribute('data-c')][1]();
        S.trip.notes.push(e.t.replace(/^\S+\s/, '') + ': ' + r);
        Array.prototype.forEach.call($('box').querySelectorAll('[data-c]'), function (x) { x.disabled = true; });
        b.classList.add('right');
        $('evres').innerHTML = '<div class="msg">' + esc(r) + '</div><div class="msg fact">💡 ' + esc(e.f) + '</div><button id="evok">Continue</button>';
        $('evok').focus(); $('evok').onclick = function () { closeBox(); cb(); };
      };
    });
  });
}
function arrive() {
  var id = S.trip.dest;
  S.trip.stock = stockOf(id); S.trip.offer = {}; S.trip.ask = {};
  S.view = 'market'; render(); persist();
  if (!S.met[id]) {
    S.met[id] = true;
    var p = P[id], q = p.q, opts = shuffle(q.o.map(function (o, i) { return { t: o, r: i === 0 }; }));
    box('<h2 id="boxh">' + p.i + ' Welcome to ' + esc(nm(id)) + '</h2><p>' + esc(p.about) + '</p><div class="msg fact"><b>Your guide asks:</b> ' + esc(q.q) + ' <span class="mut">(Right on the first try earns a friendship heart.)</span></div><div class="qopts">' + opts.map(function (o, i) { return '<button data-o="' + i + '">' + esc(o.t) + '</button>'; }).join('') + '</div><div id="qres"></div>', function () {
      Array.prototype.forEach.call($('box').querySelectorAll('[data-o]'), function (b) {
        b.onclick = function () {
          var o = opts[+b.getAttribute('data-o')];
          Array.prototype.forEach.call($('box').querySelectorAll('[data-o]'), function (x, i) { x.disabled = true; if (opts[i].r) x.classList.add('right'); });
          if (!o.r) b.classList.add('wrong');
          GS.answer(q.s, o.r); S.pq[id] = o.r;
          if (o.r) S.hearts[id] = Math.min(5, (S.hearts[id] || 0) + 1);
          $('qres').innerHTML = (o.r ? '<p class="ok"><b>✅ Right! +1 ♥ friendship.</b> ' + esc(q.e) + '</p>' : explain(q, o.t)) + '<p class="mut" style="font-size:14px">First visit tip: giving a small gift shows respect and builds trust.</p><button id="qok">Start trading</button>';
          persist(); $('qok').focus(); $('qok').onclick = function () { closeBox(); render(); };
        };
      });
    });
  }
}
function explain(q, wrong) {
  if (window.MWExplain && MWExplain.wrong) return '<p class="bad"><b>❌ Not quite.</b></p>' + MWExplain.wrong({ q: q.q, answer: q.o[0], wrong: wrong, why: q.e, std: q.s, area: 'ss', from: 'Spiro Mound Traders' });
  return '<p class="bad"><b>❌ Not quite.</b> The answer is: ' + esc(q.o[0]) + '. ' + esc(q.e) + '</p>';
}

/* ---------- market ---------- */
function tradeTotals() {
  var id = S.trip.dest, give = 0, get = 0, g;
  for (g in S.trip.offer) give += giveVal(id, g) * S.trip.offer[g];
  for (g in S.trip.ask) get += takeVal(id, g) * S.trip.ask[g];
  return { give: give, get: get };
}
function marketView() {
  var id = S.trip.dest, p = P[id], T = S.trip, tt = tradeTotals();
  var load = cnt(T.cargo) + T.food, after = load - cnt(T.offer) + cnt(T.ask);
  var h = '<div class="card"><h3>' + p.i + ' Trading at ' + esc(nm(id)) + '</h3><p style="margin:0 0 4px">Friendship: ' + hearts(S.hearts[id] || 0) + ' <span class="mut" style="font-size:14px">Friends give better trades.</span></p>' + tagList(id) + '</div>';
  h += '<div class="card"><div class="cols"><div><h4>🛶 You offer</h4><div class="list">';
  var anyC = false;
  D.ORDER.forEach(function (g) {
    var n = T.cargo[g] || 0; if (!n) return; anyC = true;
    var v = giveVal(id, g), o = T.offer[g] || 0;
    h += '<div class="step"><span class="ic" aria-hidden="true">' + G[g].i + '</span><div><b>' + esc(G[g].n) + '</b><small>' + (v ? 'worth <b>' + v + '</b> to them' + (wants(id, g) ? ' · they want it' : '') : 'they have plenty') + ' · ' + (n - o) + ' left in canoe</small></div><div class="ctl"><button class="g sm" data-om="' + g + '" aria-label="Offer 1 less ' + esc(G[g].n) + '"' + (o ? '' : ' disabled') + '>−</button><output aria-label="Offered">' + o + '</output><button class="g sm" data-op="' + g + '" aria-label="Offer 1 more ' + esc(G[g].n) + '"' + (v && o < n ? '' : ' disabled') + '>+</button></div></div>';
  });
  if (!anyC) h += '<p class="mut">Your canoe is empty.</p>';
  h += '</div></div><div><h4>' + p.i + ' You ask for</h4><div class="list">';
  var anyS = false;
  D.ORDER.forEach(function (g) {
    var n = T.stock[g] || 0; if (!n) return; anyS = true;
    var v = takeVal(id, g), a = T.ask[g] || 0;
    h += '<div class="step"><span class="ic" aria-hidden="true">' + G[g].i + '</span><div><b>' + esc(G[g].n) + '</b><small>costs <b>' + v + '</b> each · ' + (n - a) + ' left' + (G[g].v > v + 1 ? ' · good deal' : '') + '</small></div><div class="ctl"><button class="g sm" data-am="' + g + '" aria-label="Ask for 1 less ' + esc(G[g].n) + '"' + (a ? '' : ' disabled') + '>−</button><output aria-label="Asked for">' + a + '</output><button class="g sm" data-ap="' + g + '" aria-label="Ask for 1 more ' + esc(G[g].n) + '"' + (a < n ? '' : ' disabled') + '>+</button></div></div>';
  });
  if (!anyS) h += '<p class="mut">They have nothing left to trade this visit.</p>';
  h += '</div></div></div>';
  var fair = tt.get > 0 && tt.give >= tt.get, full = after > CAP;
  var mx = Math.max(tt.give, tt.get, 1);
  h += '<div class="bal"><span>You offer</span><div class="meter" style="--c:#2e7d4f"><i style="width:' + (100 * tt.give / mx) + '%"></i></div><b>' + tt.give + '</b><span>You ask for</span><div class="meter" style="--c:#2f6fde"><i style="width:' + (100 * tt.get / mx) + '%"></i></div><b>' + tt.get + '</b></div>';
  h += '<p style="margin:0 0 8px;font-size:15px" id="tmsg">' + (!tt.get ? 'Pick what you would like and what you will give.' : full ? '<span class="bad">The canoe would hold ' + after + ' loads, more than ' + CAP + '. Ask for less or offer more.</span>' : fair ? '<span class="ok">That is a fair trade for them.' + (tt.give > tt.get * 1.3 ? ' It is very generous!' : '') + '</span>' : '<span class="bad">Not fair to them yet. Offer about ' + (tt.get - tt.give) + ' more, or ask for less.</span>') + '</p>';
  h += '<p class="mut" style="margin:0 0 8px;font-size:13px">Canoe after this trade: ' + after + ' of ' + CAP + ' loads (' + T.food + ' are food for the trip home).</p>';
  h += '<div class="acts"><button id="b-trade"' + (fair && !full ? '' : ' disabled') + '>🤝 Make the trade</button><button class="g" id="b-clear">Clear</button></div></div>';
  h += '<div class="card"><h3>🎁 Give a gift</h3><p style="margin:0 0 6px;font-size:15px">' + (T.gifted ? 'You already gave a gift this visit. Thank you!' : 'Give 1 good as a gift to earn a friendship heart (once each visit).') + '</p>' + (T.gifted ? '' : '<div class="acts">' + Object.keys(T.cargo).filter(function (g) { return T.cargo[g] - (T.offer[g] || 0) > 0; }).sort(function (a, b) { return G[a].v - G[b].v; }).map(function (g) { return '<button class="g sm" data-gift="' + g + '">' + G[g].i + ' Give ' + esc(lc(g)) + '</button>'; }).join('') + '</div>') + '</div>';
  h += '<div class="card"><h3>🛶 In your canoe</h3>' + storeTable(T.cargo, 'Nothing yet.') + '<div class="acts" style="margin-top:10px"><button id="b-home">Head home to Spiro →</button></div></div>';
  $('side').innerHTML = h;
  function bind(attr, fn) { Array.prototype.forEach.call($('side').querySelectorAll('[' + attr + ']'), function (b) { b.onclick = function () { var g = b.getAttribute(attr); fn(g); marketView(); focusSame('[' + attr + '="' + g + '"]'); }; }); }
  bind('data-op', function (g) { add(T.offer, g, 1); });
  bind('data-om', function (g) { add(T.offer, g, -1); });
  bind('data-ap', function (g) { add(T.ask, g, 1); });
  bind('data-am', function (g) { add(T.ask, g, -1); });
  Array.prototype.forEach.call($('side').querySelectorAll('[data-gift]'), function (b) { b.onclick = function () { var g = b.getAttribute('data-gift'); add(T.cargo, g, -1); T.gifted = true; var was = S.hearts[id] || 0; S.hearts[id] = Math.min(5, was + 1); S.log.push('Gave 1 ' + lc(g) + ' as a gift at ' + nm(id) + '.'); say('Gift given. Friendship ' + S.hearts[id] + ' of 5.'); marketView(); var nb = $('b-home'); if (nb) nb.focus(); }; });
  $('b-clear').onclick = function () { T.offer = {}; T.ask = {}; marketView(); };
  $('b-trade').onclick = doTrade;
  $('b-home').onclick = headHome;
}
function doTrade() {
  var id = S.trip.dest, T = S.trip, tt = tradeTotals(), g;
  if (!(tt.get > 0 && tt.give >= tt.get)) return;
  var gave = [], got = [];
  for (g in T.offer) { add(T.cargo, g, -T.offer[g]); S.sold[id] = S.sold[id] || {}; S.sold[id][g] = (S.sold[id][g] || 0) + T.offer[g]; gave.push(T.offer[g] + ' ' + lc(g)); }
  for (g in T.ask) { add(T.cargo, g, T.ask[g]); add(T.stock, g, -T.ask[g]); got.push(T.ask[g] + ' ' + lc(g)); }
  var msg = 'Traded ' + gave.join(', ') + ' for ' + got.join(', ') + ' at ' + nm(id) + '.';
  if (tt.give > tt.get * 1.3 && !T.generous) { T.generous = true; S.hearts[id] = Math.min(5, (S.hearts[id] || 0) + 1); msg += ' They are grateful for your generosity (+1 ♥).'; }
  S.log.push(msg); T.offer = {}; T.ask = {};
  marketView(); say(msg);
  var m = $('tmsg'); if (m) m.innerHTML = '<span class="ok">🤝 ' + esc(msg) + '</span>';
  var b = $('b-home'); if (b) b.focus();
  persist();
}
function headHome() {
  var id = S.trip.dest, p = P[id];
  S.view = 'travel'; render();
  var pts = pathOf(p.path).slice().reverse();
  animate(pts, Math.min(3600, 1100 + p.L * 900), function () { tripEvent('back', back); });
}
function back() {
  var T = S.trip, p = P[T.dest], lines = [];
  for (var g in T.cargo) add(S.store, g, T.cargo[g]);
  if (T.bonus) add(S.store, 'corn', T.bonus);
  lines.push('You unload ' + (cnt(T.cargo) ? cnt(T.cargo) + ' loads' : 'an empty canoe') + ' from ' + nm(T.dest) + '.');
  T.notes.forEach(function (n) { lines.push(n); });
  S.log.push('Back from ' + nm(T.dest) + ' with ' + (Object.keys(T.cargo).map(function (k) { return T.cargo[k] + ' ' + lc(k); }).join(', ') || 'nothing') + '.');
  S.trip = null; S.sel = null;
  var r = passSeasons(p.L, false);
  report('🏡 Back in Spiro', lines.concat(r));
}
function stayHome() {
  var lines = ['You stay home and help in the fields and the workshop. The crew catches fish (+2 corn).'];
  add(S.store, 'corn', 2);
  var r = passSeasons(1, true);
  var vis = visitor();
  report('🏡 A season at home', lines.concat(r), vis);
}
function visitor() {
  if (Math.random() > 0.5) return null;
  var from = pick(mis().open), gt = Object.keys(stockOf(from)).sort(function (a, b) { return G[b].v - G[a].v; })[0];
  var cand = D.ORDER.filter(function (g) { return wants(from, g) && (S.store[g] || 0) > 0 && g !== 'corn'; });
  if (!cand.length || !gt) return null;
  var gv = pick(cand), n = Math.min(4, Math.floor(giveVal(from, gv) / takeVal(from, gt)));
  if (n < 1 || n * G[gt].v < G[gv].v * 0.9) return null;
  return { from: from, gv: gv, gt: gt, n: n };
}
function passSeasons(n, home) {
  var out = [], M0 = mis();
  for (var i = 0; i < n; i++) {
    var se = S.season, made = [];
    var cap = home ? shopCap(true) : shopCap(false);
    for (var j = 0; j < cap && S.shop.length; j++) { var f = S.shop.shift(); add(S.store, f, 1); made.push(lc(f)); }
    add(S.store, 'pot', 1); add(S.store, 'cloth', 1);
    var lineS = SEI[se] + ' ' + SEAS[se] + ' ' + S.year + ': ';
    var bits = [];
    if (made.length) bits.push('craftworkers made ' + summarize(made));
    bits.push('families made 1 pottery and 1 cloth');
    if (se === 2) { var hv = M0.drought ? 4 : 12; add(S.store, 'corn', hv); bits.push((M0.drought ? 'the drought gave a small harvest' : 'the harvest brought in') + ' ' + hv + ' corn'); }
    var need = upkeep(se), c = S.store.corn || 0;
    if (c >= need) { add(S.store, 'corn', -need); bits.push('families ate ' + need + ' corn'); }
    else { S.store.corn = 0; if (!S.store.corn) delete S.store.corn; S.hunger++; bits.push('the corn ran out and families went hungry'); }
    for (var pid in S.sold) for (var g in S.sold[pid]) { S.sold[pid][g] = Math.max(0, S.sold[pid][g] - 1); }
    S.season = (se + 1) % 4; if (S.season === 0) S.year++;
    S.used++;
    out.push(lineS + bits.join(', ') + '.');
    if (S.used >= M0.turns) break;
  }
  return out;
}
function summarize(a) { var c = {}; a.forEach(function (x) { c[x] = (c[x] || 0) + 1; }); return Object.keys(c).map(function (k) { return c[k] + ' ' + k + (c[k] > 1 && !/s$/.test(k) ? 's' : ''); }).join(' and '); }
function report(title, lines, vis) {
  S.view = 'home'; render();
  var h = '<h2 id="boxh">' + title + '</h2><ul>' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
  if (S.hunger && lines.some(function (l) { return /went hungry/.test(l); })) h += '<div class="msg bad">😟 Families went hungry. Keep more corn at home, or trade for corn.</div>';
  if (vis) {
    var p = P[vis.from];
    h += '<div class="msg fact"><b>' + p.i + ' A visitor from ' + esc(nm(vis.from)) + '</b> offers ' + vis.n + ' ' + esc(lc(vis.gt)) + ' (worth ' + vis.n * G[vis.gt].v + ') for 1 ' + esc(lc(vis.gv)) + ' (worth ' + G[vis.gv].v + ') from your storehouse.</div><div class="acts" id="visb"><button id="v-yes">Trade</button><button class="g" id="v-no">No thanks</button></div>';
  }
  h += '<div class="row" style="margin-top:10px"><button id="rok">' + (seasonsLeft() <= 0 ? 'See how you did' : 'Continue') + '</button></div>';
  box(h, function () {
    if (vis) {
      $('v-yes').onclick = function () { if ((S.store[vis.gv] || 0) > 0) { add(S.store, vis.gv, -1); add(S.store, vis.gt, vis.n); S.log.push('A visitor from ' + nm(vis.from) + ' traded ' + vis.n + ' ' + lc(vis.gt) + ' for 1 ' + lc(vis.gv) + '.'); } $('visb').innerHTML = '<p class="ok">🤝 Traded.</p>'; render(); $('rok').focus(); };
      $('v-no').onclick = function () { $('visb').innerHTML = '<p class="mut">The visitor nods and heads home.</p>'; $('rok').focus(); };
    }
    $('rok').onclick = function () { closeBox(); if (seasonsLeft() <= 0) finish(); else { render(); persist(); } };
  });
  persist();
}

/* ---------- finish ---------- */
function score() { var hs = 0; for (var k in S.hearts) hs += S.hearts[k]; return worth(S.store) + 5 * hs - 10 * S.hunger; }
function finish() {
  closeBox();
  var M0 = mis(); S.over = true; clearSave();
  $('game').classList.add('hide'); $('done').classList.remove('hide'); scrollTo(0, 0);
  var met = goalsMet(), fed = !S.hunger, free = S.mid === 'free', sc = score();
  var stars = 0;
  if (free) stars = sc >= 600 ? 3 : sc >= 450 ? 2 : sc >= 300 ? 1 : 0;
  else stars = (met ? 1 : 0) + (met && fed ? 1 : 0);
  S.stars = stars;
  var h = '<div class="card"><h2>' + M0.i + ' ' + esc(M0.t) + (free ? ': final storehouse' : ': the leaders\' verdict') + '</h2>';
  if (free) h += '<p>Storehouse worth <b>' + worth(S.store) + '</b> + friendship <b>' + (sc - worth(S.store) + 10 * S.hunger) + '</b>' + (S.hunger ? ' − hungry seasons <b>' + 10 * S.hunger + '</b>' : '') + ' = <b>' + sc + ' points</b>.</p><p class="mut">Stars: 300, 450 and 600 points.</p>';
  else h += goalsHTML(true) + '<p>' + (met ? (fed ? '✅ The leaders are delighted: you brought everything they asked for and no family went hungry.' : '✅ You brought everything the leaders asked for, but some families went hungry.') : '❌ The storehouse is missing some of what the leaders asked for. Try a new plan!') + '</p>';
  h += '<p class="bigstar" id="stars" aria-label="' + stars + ' star' + (stars === 1 ? '' : 's') + '">' + '★★★'.slice(0, stars) + '<span class="mut">' + '★★★'.slice(0, 3 - stars).replace(/★/g, '☆') + '</span></p>';
  h += '<div class="msg fact"><b>📜 What really happened:</b> ' + esc(M0.real) + '</div>';
  if (M0.qs.length) h += '<div id="qrow"><p>Answer 4 questions about Spiro. Get 3 right on the first try for the last star.</p><button id="qgo">Start the questions</button></div>';
  h += '<h3 style="margin-top:14px">🛶 Your trips</h3><ol class="log">' + S.log.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>';
  h += '<div class="row" style="margin-top:14px"><button id="again">Play again</button><button class="g" id="tomenu">All missions</button><button class="g" id="dbook">📖 Spiro Story</button></div></div>';
  $('done').innerHTML = h;
  saveStars();
  GS.run(M0.t + ': ' + (free ? sc + ' points' : (met ? 'goals met' : 'goals not met') + (fed ? ', families fed' : ', ' + S.hunger + ' hungry seasons')) + ', ' + S.trips + ' trips');
  $('again').onclick = function () { start(S.mid); };
  $('tomenu').onclick = menu;
  $('dbook').onclick = book;
  if ($('qgo')) $('qgo').onclick = function () {
    quiz(M0.qs.slice(), 0, function () {
      if (S.qR >= 3) S.stars = Math.min(3, S.stars + 1);
      var st = S.stars; $('stars').innerHTML = '★★★'.slice(0, st) + '<span class="mut">' + '★★★'.slice(0, 3 - st).replace(/★/g, '☆') + '</span>'; $('stars').setAttribute('aria-label', st + ' star' + (st === 1 ? '' : 's'));
      saveStars();
      $('qrow').innerHTML = '<p>Questions: <b>' + S.qR + ' of ' + S.qN + '</b> right on the first try.' + (S.qR >= 3 ? ' ⭐ Star earned!' : '') + '</p>';
      GS.run(M0.t + ': questions ' + S.qR + '/' + S.qN);
    });
  };
}
function saveStars() { var pr = prog(); pr.stars = pr.stars || {}; pr.stars[S.mid] = Math.max(pr.stars[S.mid] || 0, S.stars || 0); if (S.mid === 'free') { pr.best = Math.max(pr.best || 0, score()); } saveProg(pr); }
function quiz(qs, i, done) {
  if (i >= qs.length) { closeBox(); done(); return; }
  var q = qs[i], opts = shuffle(q.o.map(function (o, k) { return { t: o, r: k === 0 }; }));
  box('<h2 id="boxh">Question ' + (i + 1) + ' of ' + qs.length + '</h2><p>' + esc(q.q) + '</p><div class="qopts">' + opts.map(function (o, k) { return '<button data-o="' + k + '">' + esc(o.t) + '</button>'; }).join('') + '</div><div id="qres"></div>', function () {
    var first = true;
    Array.prototype.forEach.call($('box').querySelectorAll('[data-o]'), function (b) {
      b.onclick = function () {
        var o = opts[+b.getAttribute('data-o')];
        if (first) { GS.answer(q.s, o.r); S.qN++; if (o.r) S.qR++; first = false; }
        Array.prototype.forEach.call($('box').querySelectorAll('[data-o]'), function (x, k) { x.disabled = true; if (opts[k].r) x.classList.add('right'); });
        if (!o.r) b.classList.add('wrong');
        $('qres').innerHTML = (o.r ? '<p class="ok"><b>✅ Right!</b> ' + esc(q.e) + '</p>' : explain(q, o.t)) + '<button id="qn">' + (i + 1 < qs.length ? 'Next question' : 'Finish') + '</button>';
        $('qn').focus(); $('qn').onclick = function () { quiz(qs, i + 1, done); };
      };
    });
  });
}

/* ---------- book ---------- */
function book() {
  var pr = prog(); pr.book = 1; saveProg(pr);
  box('<h2 id="boxh">📖 The Spiro Story</h2><div class="book">' + D.BOOK.map(function (b) { return '<div class="pg"><span class="e" aria-hidden="true">' + b[0] + '</span><div><h3 style="font-size:19px">' + esc(b[1]) + '</h3><p style="margin:2px 0 0">' + esc(b[2]) + '</p></div></div>'; }).join('') + '</div><div class="row" style="margin-top:12px"><button id="bkok">Close</button></div>', function () { $('bkok').onclick = closeBox; });
}

/* ---------- menu ---------- */
function menu() {
  S = null;
  $('game').classList.add('hide'); $('done').classList.add('hide'); $('menu').classList.remove('hide');
  var pr = prog(), st = pr.stars || {};
  var list = D.M.concat([D.FREE]), cols = ['#8a4b14', '#0b6e7a', '#c2410c', '#6b3fa0', '#2e7d4f', '#5a2d0c'];
  $('mlist').innerHTML = list.map(function (m, i) {
    var s = st[m.id] || 0;
    return '<button data-m="' + m.id + '" style="--c:' + cols[i] + '"><b>' + m.i + ' ' + esc(m.t) + '</b><small>' + esc(m.grade) + ' · ' + m.turns + ' seasons</small><small>' + esc(m.intro.split('. ')[0] + '.') + '</small><small class="st">' + (s ? '★★★'.slice(0, s) + '☆☆☆'.slice(0, 3 - s) : 'Not played yet') + (m.id === 'free' && pr.best ? ' · best ' + pr.best + ' points' : '') + '</small></button>';
  }).join('');
  Array.prototype.forEach.call($('mlist').querySelectorAll('[data-m]'), function (b) { b.onclick = function () { start(b.getAttribute('data-m')); }; });
  var sv = null; try { sv = JSON.parse(localStorage.getItem(KS) || 'null'); } catch (e) {}
  if (sv && sv.mid && !sv.over && sv.view !== 'travel') {
    var m0 = sv.mid === 'free' ? D.FREE : D.M.filter(function (m) { return m.id === sv.mid; })[0];
    if (m0) {
      $('cont').innerHTML = '<div class="cont"><b>Saved game:</b> ' + m0.i + ' ' + esc(m0.t) + ', ' + SEAS[sv.season] + ' ' + sv.year + '. <button id="b-cont">Continue</button></div>';
      $('b-cont').onclick = function () { S = sv; if (S.view === 'travel' || S.view === 'pack') S.view = 'home'; showGame(); };
    }
  } else $('cont').innerHTML = '';
}
$('bookbtn').onclick = book;
if (window.WLGfx) WLGfx.onChange(function () { if (!$('game').classList.contains('hide')) { drawMap(); render(); } });
window.__spiro = { get S() { return S; }, D: D, giveVal: function (a, b) { return giveVal(a, b); }, takeVal: function (a, b) { return takeVal(a, b); } };
menu();
})();

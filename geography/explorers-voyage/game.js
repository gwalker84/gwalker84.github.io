/* Explorer's Voyage: game logic for both modes (The First Voyages and Captain's Challenge). */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
var R = Math.random;
var rr = function (a, b) { return a + R() * (b - a); };
var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
var V = window.EV_VOYAGES, NAV = window.EV_NAV, LAND = window.EV_LAND;
var KP = 'mwExplorersVoyage', KS = 'mwExplorersVoyageSave';

var SUP = {
  food: { i: '🍞', n: 'Food', d: 'Hard biscuit, salted meat and fish, beans', per: 40, price: 2, u: 'rations' },
  water: { i: '💧', n: 'Fresh water', d: 'Wooden casks of drinking water', per: 30, price: 1, u: 'rations' },
  fresh: { i: '🥕', n: 'Fresh food', d: 'Fruit, onions, live chickens. Prevents scurvy, but spoils in a few weeks', per: 40, price: 5, u: 'rations' },
  wood: { i: '🪵', n: 'Wood and rope', d: 'Fixes storm damage. In a frozen winter camp you burn wood to stay warm', per: 1, price: 4, u: 'bundles' }
};
var KEYS = ['food', 'water', 'fresh', 'wood'];
var RAT = { full: 1, half: 0.6, short: 0.35 };
var RATN = { full: 'Full', half: 'Half', short: 'Short' };
var SAIL = { full: { x: 1.15, dmg: 1.6, n: 'Full sail' }, normal: { x: 1, dmg: 1, n: 'Normal' }, reefed: { x: 0.72, dmg: 0.45, n: 'Reefed (safer)' } };
var WIND = { /* history mode: [low, high] daily speed, storm chance, rain chance */
  'with': [0.85, 1.25, 0.03, 0.04], trade: [0.9, 1.2, 0.015, 0.05], against: [0.45, 1.35, 0.045, 0.05], calm: [0.3, 1.4, 0.03, 0.12],
  coast: [0.6, 1.25, 0.04, 0.05], river: [0.7, 1.1, 0.005, 0.05], strait: [0.5, 1.25, 0.045, 0.08], ice: [0.3, 1.3, 0.02, 0.03], pacific: [0.85, 1.15, 0.01, 0.06]
};
var WINDN = { 'with': 'The wind is behind you', trade: 'Trade winds', against: 'Headwinds', calm: 'Calms and squalls', coast: 'Coastal winds', river: 'River current and tides', strait: 'Gusty winds between mountains', ice: 'Ice and fog', pacific: 'Steady trade winds' };
var KEEP = { columbus: [0.95, 'All 90 sailors made the crossing.'], cabot: [0.95, 'All of about 20 sailors came home.'], magellan: [0.6, 'About 165 of 260 men reached Guam (55 of them deserted on the San Antonio).'], cartier: [0.78, 'About 85 of 110 men came home.'], hudson: [0.6, 'Only 8 of 23 men made it home.'] };
var CAMP = { 'San Julián': 0.55, 'Stadacona': 0.32, 'James Bay': 0.5 };
var DIRS = [['N', 0, 1, 'north'], ['NE', 0.707, 0.707, 'northeast'], ['E', 1, 0, 'east'], ['SE', 0.707, -0.707, 'southeast'], ['S', 0, -1, 'south'], ['SW', -0.707, -0.707, 'southwest'], ['W', -1, 0, 'west'], ['NW', -0.707, 0.707, 'northwest']];

var S = null, VY = null, MI = null, busy = false, lay = { wind: true, cur: false, grid: true }, mode = 'hist';
var prog = function () { try { return JSON.parse(localStorage.getItem(KP) || '{}'); } catch (e) { return {}; } };
var saveProg = function (p) { try { localStorage.setItem(KP, JSON.stringify(p)); } catch (e) {} };
var GS = window.MWGame ? MWGame({ name: "Explorer's Voyage", key: 'evoy', area: 'ss', site: 'Social Studies Lab',
  where: function () { return S ? (title() + ', day ' + S.day) : 'Menu'; }, notes: function () { return journal(); } })
  : { answer: function () {}, run: function () {}, box: function () {}, student: function () { return null; } };
GS.box($('save'));

/* ---------- map projection and land ---------- */
var X = function (lon) { return (lon + 180) * 10; }, Y = function (lat) { return (80 - lat) * 10; };
var LANDPATH = LAND.map(function (p) { return 'M' + p.map(function (q) { return X(q[0]).toFixed(0) + ' ' + Y(q[1]).toFixed(0); }).join('L') + 'Z'; }).join('');
var BOX = LAND.map(function (p) { var a = [999, -999, 999, -999]; p.forEach(function (q) { a[0] = Math.min(a[0], q[0]); a[1] = Math.max(a[1], q[0]); a[2] = Math.min(a[2], q[1]); a[3] = Math.max(a[3], q[1]); }); return a; });
function inLand(lon, lat) {
  for (var k = 0; k < LAND.length; k++) {
    var b = BOX[k]; if (lon < b[0] || lon > b[1] || lat < b[2] || lat > b[3]) continue;
    var p = LAND[k], c = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      if (((p[i][1] > lat) !== (p[j][1] > lat)) && (lon < (p[j][0] - p[i][0]) * (lat - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0])) c = !c;
    }
    if (c) return true;
  }
  return false;
}
function dist(a, b) { var dx = (a[0] - b[0]) * Math.cos((a[1] + b[1]) / 2 * Math.PI / 180), dy = a[1] - b[1]; return Math.hypot(dx, dy); }
var MI_PER_DEG = 69;

/* ---------- helpers ---------- */
function title() { return S.mode === 'hist' ? VY.name : MI.name; }
function dateOf(day) {
  var d0 = S.mode === 'hist' ? VY.start : MI.year + '-' + String(MI.month).padStart(2, '0') + '-01';
  var d = new Date(d0 + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + day);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
function used() { var s = S.stores; return s.food / SUP.food.per + s.water / SUP.water.per + s.fresh / SUP.fresh.per + s.wood; }
function room(k) { return Math.max(0, (S.hold - used()) * SUP[k].per); }
function add(k, amt) { var a = Math.min(amt, room(k)); S.stores[k] += a; return a; }
function daysOf(k) { var r = k === 'water' ? RAT[S.rw] : RAT[S.rf]; var amt = k === 'food' ? S.stores.food + S.stores.fresh : S.stores[k]; return S.crew ? amt / (S.crew * r) : 0; }
function log(t, cls) { S.log.unshift({ d: S.day, t: t, c: cls || '' }); if (S.log.length > 60) S.log.length = 60; }
function say(t) { $('live').textContent = t; }
function persist() { try { if (S && !S.over) localStorage.setItem(KS, JSON.stringify({ S: S })); } catch (e) {} }
function clearSave() { try { localStorage.removeItem(KS); } catch (e) {} }
function leg() { return VY.legs[S.leg]; }
function shipDef() { return NAV.SHIPS[S.ship]; }

/* ---------- menu ---------- */
function menu() {
  S = null; busy = false;
  var p = prog(), h = p.hist || {}, n = p.nav || {};
  $('m-hist').innerHTML = V.map(function (v) {
    var r = h[v.id];
    return '<button data-v="' + v.id + '" style="--c:#7a4b14"><b>' + v.icon + ' ' + esc(v.name) + '</b><small>' + esc(v.who) + ' for ' + esc(v.sponsor) + '</small><small>' + esc(v.goal) + '.</small>' +
      (r ? '<small class="st">' + '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) + '</small>' : '') + '</button>';
  }).join('');
  $('m-nav').innerHTML = NAV.MISSIONS.map(function (m) {
    var r = n[m.id], a = NAV.PORTS[m.from], b = NAV.PORTS[m.to];
    return '<button data-n="' + m.id + '" style="--c:#0b6e7a"><b>' + m.icon + ' ' + esc(m.name) + '</b><small>' + esc(a.s) + ' → ' + esc(b.s) + ' · ' + m.year + '</small><small>' + esc(m.sum) + '</small>' +
      (r ? '<small class="st">' + '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) + (r.days ? ' · Best: ' + r.days + ' days' : '') + '</small>' : '') + '</button>';
  }).join('');
  document.querySelectorAll('#m-hist button').forEach(function (b) { b.onclick = function () { startHist(b.dataset.v); }; });
  document.querySelectorAll('#m-nav button').forEach(function (b) { b.onclick = function () { startNav(b.dataset.n); }; });
  setMode(mode);
  var sv = null; try { sv = JSON.parse(localStorage.getItem(KS) || 'null'); } catch (e) {}
  if (sv && sv.S && !sv.S.over) {
    var nm = sv.S.mode === 'hist' ? (V.find(function (v) { return v.id === sv.S.id; }) || {}).name : (NAV.MISSIONS.find(function (m) { return m.id === sv.S.id; }) || {}).name;
    $('cont').innerHTML = nm ? '<div class="cont"><b>⚓ Voyage in progress:</b> ' + esc(nm) + ', day ' + sv.S.day + ', ' + sv.S.crew + ' sailors.<div class="row" style="margin-top:6px"><button id="resume">Continue the voyage</button><button class="g" id="drop">Start over</button></div></div>' : '';
    if (nm) { $('resume').onclick = function () { resume(sv.S); }; $('drop').onclick = function () { clearSave(); menu(); }; }
  } else $('cont').innerHTML = '';
  var g = ''; try { var s = GS.student(); g = s && String(s.grade || '').replace(/\D/g, ''); } catch (e) {}
  $('rec-6').classList.toggle('hide', g !== '6');
  show('menu');
}
function setMode(m) {
  mode = m;
  $('mode-hist').setAttribute('aria-pressed', m === 'hist'); $('mode-nav').setAttribute('aria-pressed', m === 'nav');
  $('list-hist').classList.toggle('hide', m !== 'hist'); $('list-nav').classList.toggle('hide', m !== 'nav');
}
$('mode-hist').onclick = function () { setMode('hist'); };
$('mode-nav').onclick = function () { setMode('nav'); };
function show(id) { ['menu', 'game', 'done'].forEach(function (s) { $(s).classList.toggle('hide', s !== id); }); if (id === 'done') $('game').classList.remove('hide'); }

/* ---------- starting ---------- */
function base(o) {
  return Object.assign({ day: 0, health: 90, morale: 70, hull: 100, stores: { food: 0, water: 0, fresh: 0, wood: 0 }, waterCap: 0, rf: 'full', rw: 'full', sail: 'normal',
    noFresh: 0, noLand: 0, log: [], choices: [], mutinies: 0, lastMut: -99, lost: 0, warned: {}, over: false, phase: 'provision', spent: 0, legx: 1, rel: 'ok', plan: 'hunt', qR: 0, qN: 0 }, o);
}
function startHist(id) {
  VY = V.find(function (v) { return v.id === id; }); MI = null;
  S = base({ mode: 'hist', id: id, crew: VY.crew, crew0: VY.crew, ships: VY.shipN, hold: VY.hold, money: VY.money, leg: 0, f: 0, campDays: 0, evDone: {}, pos: VY.legs[0].pts[0].slice(), trail: [VY.legs[0].pts[0].slice()] });
  log('The voyage begins at ' + VY.from + '.');
  show('game'); $('done').innerHTML = ''; draw(); bar();
  modal('<p class="mut" style="margin:0">' + VY.year + ' · ' + esc(VY.from) + '</p><h2 id="boxh">' + VY.icon + ' ' + esc(VY.who) + '</h2><p>' + esc(VY.intro) + '</p>' +
    '<div class="msg"><b>Ships:</b> ' + esc(VY.ships) + '<br><b>Crew:</b> ' + VY.crew + ' sailors<br><b>Sponsor:</b> ' + esc(VY.sponsor) + '<br><b>Goal:</b> ' + esc(VY.goal) + '</div>' +
    '<div class="row"><button id="go1">Pack the ships →</button><button class="g" id="back1">Back</button></div>', function () {
    $('go1').onclick = function () { closeModal(); provision(false); }; $('back1').onclick = function () { closeModal(); menu(); }; $('go1').focus();
  });
}
function startNav(id) {
  MI = NAV.MISSIONS.find(function (m) { return m.id === id; }); VY = null;
  var a = NAV.PORTS[MI.from];
  S = base({ mode: 'nav', id: id, ship: null, pos: [a.lon, a.lat], trail: [[a.lon, a.lat]], heading: null, checks: 0, nextCheck: 4, visited: {}, wj: 0, ws: 1 });
  show('game'); $('done').innerHTML = ''; draw(); bar();
  var b = NAV.PORTS[MI.to];
  modal('<p class="mut" style="margin:0">Captain\'s Challenge · ' + MI.year + '</p><h2 id="boxh">' + MI.icon + ' ' + esc(MI.name) + '</h2><p>' + esc(MI.sum) + '</p>' +
    '<div class="msg"><b>From:</b> ' + esc(a.n) + ' (' + ll(a.lon, a.lat) + ')<br><b>To:</b> ' + esc(b.n) + ' (' + ll(b.lon, b.lat) + ')<br><b>Straight-line distance:</b> about ' + num(dist([a.lon, a.lat], [b.lon, b.lat]) * MI_PER_DEG) + ' miles</div>' +
    '<p class="lbl">Choose your ship</p><div class="big2" id="shp">' + Object.keys(NAV.SHIPS).map(function (k) { var s = NAV.SHIPS[k]; return '<button data-s="' + k + '" aria-pressed="false"><b>' + s.i + ' ' + s.n + '</b><small>' + s.crew + ' sailors · hold: ' + s.hold + ' spaces · ' + s.money + ' coins</small><small>' + esc(s.d) + '</small></button>'; }).join('') + '</div>' +
    '<div class="row" style="margin-top:10px"><button class="g" id="back2">Back</button></div>', function () {
    document.querySelectorAll('#shp button').forEach(function (bt) {
      bt.onclick = function () { var s = NAV.SHIPS[bt.dataset.s]; S.ship = bt.dataset.s; S.crew = S.crew0 = s.crew; S.hold = s.hold; S.money = s.money; S.ships = 1; log('You take command of a ' + s.n.toLowerCase() + ' at ' + a.s + '.'); closeModal(); provision(false); };
    });
    $('back2').onclick = function () { closeModal(); menu(); }; document.querySelector('#shp button').focus();
  });
}
function resume(o) {
  S = o;
  if (S.mode === 'hist') { VY = V.find(function (v) { return v.id === S.id; }); MI = null; } else { MI = NAV.MISSIONS.find(function (m) { return m.id === S.id; }); VY = null; }
  if (!VY && !MI) { clearSave(); menu(); return; }
  show('game'); $('done').innerHTML = ''; draw(); bar();
  if (S.phase === 'provision') provision(S.portMul ? true : false, S.portMul); else side();
}
function ll(lon, lat) { return Math.abs(lat).toFixed(0) + '°' + (lat >= 0 ? 'N' : 'S') + ', ' + Math.abs(lon).toFixed(0) + '°' + (lon >= 0 ? 'E' : 'W'); }

/* ---------- provisioning ---------- */
function expected() {
  if (S.mode === 'nav') return 'The trip usually takes about ' + MI.par + ' days for a good navigator. Storms, calms and a bad route can make it much longer.';
  var d = 0, i = S.leg;
  for (; i < VY.legs.length; i++) { var l = VY.legs[i]; d += l.days; var st = l.port || (l.land && l.land.resupply); if (st && i >= S.leg) break; }
  var to = i < VY.legs.length ? VY.legs[i].to : 'the end of the voyage';
  return 'In real life it took about <b>' + d + ' days</b> from here to ' + (i < VY.legs.length ? esc((VY.legs[i].port || VY.legs[i].land).name) : 'the end of the voyage') + (i >= VY.legs.length - 1 ? '' : ', the next place to restock') + '. ' + esc(S.leg === 0 ? VY.plan : '') ;
}
function provision(port, mul) {
  mul = mul || 1; S.phase = 'provision'; S.portMul = port ? mul : 0;
  var buy = { food: 0, water: 0, fresh: 0, wood: 0 };
  function spacesBought() { return KEYS.reduce(function (a, k) { return a + buy[k]; }, 0); }
  function cost() { return Math.round(KEYS.reduce(function (a, k) { return a + buy[k] * SUP[k].price * mul; }, 0)); }
  function render() {
    var free = S.hold - used(), sp = spacesBought(), c = cost();
    var h = '<div class="card"><h3>' + (port ? '🏝️ Restock' : '📦 Pack your ' + (S.ships > 1 ? 'ships' : 'ship')) + '</h3>' +
      '<p style="margin:0">' + (port ? 'Buy more supplies with the money you have left. Prices here are ' + (mul > 1 ? 'a little higher than at home.' : 'the same as at home.') : 'Each space in the hold holds one barrel or bundle. Plan for the whole trip, plus extra in case it takes longer.') + '</p>' +
      '<p class="msg">' + expected() + '</p>' + (S.mode === 'hist' ? '<p class="mut" style="margin:0 0 6px;font-size:14px">💡 You can refill water casks at landings, rivers and in rainstorms, but not in the middle of the ocean. Food is much harder to find.</p>' : '') +
      '<div class="tot"><div class="row" style="justify-content:space-between"><span>🚢 Hold: <b>' + num(used() + sp) + ' of ' + num(S.hold) + '</b> spaces</span><span>💰 Money: <b>' + num(S.money - c) + '</b> of ' + num(S.money) + ' coins left</span></div>' +
      '<div class="meter" style="--c:#0b6e7a" role="img" aria-label="Hold ' + Math.round((used() + sp) / S.hold * 100) + '% full"><i style="width:' + clamp((used() + sp) / S.hold * 100, 0, 100) + '%"></i></div></div><div class="prov">';
    KEYS.forEach(function (k) {
      var s = SUP[k], have = S.stores[k], tot = have + buy[k] * s.per;
      var rd = k === 'wood' ? (num(tot) + ' bundles. One repair uses ' + (S.ships || 1) + '.') : (num(tot) + ' rations = <b>' + num(tot / S.crew) + ' days</b> for ' + S.crew + ' sailors at full rations (' + num(tot / (S.crew * 0.6)) + ' at half)');
      h += '<div class="pv"><span class="i" aria-hidden="true">' + s.i + '</span><div><b>' + s.n + '</b><small>' + esc(s.d) + '</small><small>1 space = ' + s.per + ' ' + (s.per === 1 ? s.u.replace(/s$/, '') : s.u) + ' · ' + (Math.round(s.price * mul * 10) / 10) + ' coins</small></div>' +
        '<div class="ctl"><button class="g sm" data-k="' + k + '" data-a="-10" aria-label="10 fewer spaces of ' + s.n + '">−10</button><button class="g sm" data-k="' + k + '" data-a="-1" aria-label="1 fewer space of ' + s.n + '">−</button><output aria-live="polite" aria-label="Spaces of ' + s.n + ' to buy">' + buy[k] + '</output><button class="g sm" data-k="' + k + '" data-a="1" aria-label="1 more space of ' + s.n + '">+</button><button class="g sm" data-k="' + k + '" data-a="10" aria-label="10 more spaces of ' + s.n + '">+10</button></div>' +
        '<div class="read">' + (have ? 'You have ' + (k === 'wood' ? num(have) + ' bundles' : num(have) + ' rations') + ' now. With this: ' : '') + rd + '</div></div>';
    });
    h += '</div><p class="mut" id="pmsg" aria-live="polite" style="margin:4px 0">' + (sp === 0 && !port ? 'Use + and − to fill your hold.' : '') + '</p><div class="row"><button id="sailbtn">' + (port ? 'Done, set sail' : 'Set sail ⛵') + '</button>' + (port ? '' : '<button class="g" id="cancel">Back to voyages</button>') + '</div></div>';
    $('side').innerHTML = h;
    document.querySelectorAll('.pv .ctl button').forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.k, a = +b.dataset.a, n = buy[k] + a;
        if (n < 0) n = 0;
        var maxSp = Math.floor(S.hold - used() - (spacesBought() - buy[k]) + 1e-9);
        var maxC = Math.floor((S.money - (cost() - Math.round(buy[k] * SUP[k].price * mul))) / (SUP[k].price * mul) + 1e-9);
        var lim = Math.min(maxSp, maxC); var msg = '';
        if (n > lim) { n = Math.max(buy[k], lim); msg = lim === maxSp ? 'Your hold is full.' : 'You are out of money.'; }
        buy[k] = n; render(); var f = document.querySelector('.pv .ctl button[data-k="' + k + '"][data-a="' + a + '"]'); if (f) f.focus(); if (msg) $('pmsg').textContent = msg;
      };
    });
    $('sailbtn').onclick = function () {
      if (!port && (buy.food === 0 || buy.water === 0)) { $('pmsg').textContent = 'You need at least some food and water before you sail.'; return; }
      var c = cost(); S.money -= c; S.spent += c;
      KEYS.forEach(function (k) { S.stores[k] += buy[k] * SUP[k].per; });
      S.waterCap = Math.max(S.waterCap, S.stores.water); if (port) S.waterCap = Math.max(S.stores.water, S.waterCap);
      if (S.stores.water > S.waterCap) S.waterCap = S.stores.water;
      S.phase = 'sail'; S.portMul = 0;
      if (c || !port) log((port ? 'Restocked: ' : 'Packed: ') + KEYS.filter(function (k) { return buy[k]; }).map(function (k) { return buy[k] + ' spaces of ' + SUP[k].n.toLowerCase(); }).join(', ') + ' (' + c + ' coins).');
      persist(); side(); bar(); draw();
      if (S.mode === 'nav' && !S.day) navTutorial();
    };
    if ($('cancel')) $('cancel').onclick = function () { clearSave(); menu(); };
  }
  render(); bar(); draw();
}

/* ---------- the daily simulation (both modes) ---------- */
function eatDay(opt) {
  opt = opt || {};
  var st = S.stores, n = S.crew, dh = 0, dm = 0;
  if (opt.port) { /* in port the crew eats from shore */
    dh += 1.2; dm += 0.8; S.noFresh = 0; S.noLand = 0; st.water = Math.max(st.water, S.waterCap);
  } else {
    var need = n * RAT[S.rf], fr = Math.min(st.fresh, need); st.fresh -= fr; var rest = need - fr, ate = Math.min(st.food, rest); st.food -= ate;
    var hungry = rest - ate > 0.5;
    st.fresh = Math.floor(st.fresh * 0.93);
    if (fr >= need * 0.25) S.noFresh = Math.max(0, S.noFresh - 3); else S.noFresh++;
    var wneed = n * RAT[S.rw], wg = Math.min(st.water, wneed); st.water -= wg; var thirsty = wneed - wg > 0.5;
    if (hungry) { dh -= 3; dm -= 3; } else if (S.rf === 'half') { dh -= 0.08; dm -= 0.22; } else if (S.rf === 'short') { dh -= 0.6; dm -= 1.2; }
    if (thirsty) { dh -= 8; dm -= 5; } else if (S.rw === 'half') { dh -= 0.3; dm -= 0.25; } else if (S.rw === 'short') { dh -= 1.5; dm -= 1.2; }
    if (!hungry && !thirsty && S.noFresh < 50) { if (S.rf === 'full' && S.rw === 'full') dh += 0.8; else if (S.rf === 'half' && S.rw === 'full') dh += 0.2; }
    if (S.noFresh > 50) { dh -= Math.min(1.5, 0.02 * (S.noFresh - 50)); if (S.noFresh === 56) log('🦷 Scurvy is spreading. Sailors have swollen gums and no energy. They need fresh food.', 'bad'); }
    if (opt.camp) { dm -= 0.05; if (opt.cold) { if (st.wood >= 1) st.wood -= 1; else { dh -= 2.5; dm -= 2; if (!S.warned.cold) { S.warned.cold = 1; log('🥶 You are out of firewood. The crew is freezing.', 'bad'); } } } }
    else { S.noLand++; if (S.noLand > 14) dm -= Math.min(0.25, 0.008 * (S.noLand - 14)); }
    if (S.rf === 'full' && S.rw === 'full' && S.health > 70 && !hungry) dm += 0.12;
    if (hungry && !S.warned.food0) { S.warned.food0 = 1; log('🍞 The food is gone. The crew is starving.', 'bad'); }
    if (thirsty && !S.warned.water0) { S.warned.water0 = 1; log('💧 The water is gone. Sailors are dying of thirst.', 'bad'); }
    if (!hungry) S.warned.food0 = 0; if (!thirsty) S.warned.water0 = 0;
  }
  if (S.hull < 35 && !opt.port) { st.food = Math.floor(st.food * 0.99); }
  S.health = clamp(S.health + dh, 0, 100); S.morale = clamp(S.morale + dm, 0, 100);
  /* deaths */
  if (S.health < 55) {
    var ex = S.crew * (55 - S.health) / 2600, d = Math.floor(ex) + (R() < ex % 1 ? 1 : 0);
    if (d > 0) { d = Math.min(d, S.crew); S.crew -= d; S.lost += d; log('✝️ ' + d + ' sailor' + (d > 1 ? 's' : '') + ' died of ' + (S.noFresh > 50 ? 'scurvy' : 'hunger, thirst and sickness') + '.', 'bad'); }
  }
  S.day++;
}
function minCrew() { return Math.max(S.mode === 'nav' ? 8 : 6, Math.ceil(S.crew0 * (S.mode === 'nav' ? 0.35 : 0.3))); }
function checkFail() {
  if (S.crew < minCrew()) return fail('crew');
  if (S.hull <= 0) {
    if (S.ships > 1) {
      var lostCrew = Math.round(S.crew * 0.06); S.ships--; S.hold = Math.round(S.hold * S.ships / (S.ships + 1));
      KEYS.forEach(function (k) { S.stores[k] = Math.floor(S.stores[k] * S.ships / (S.ships + 1)); });
      S.crew -= lostCrew; S.lost += lostCrew; S.hull = 55;
      log('💥 One of your ships broke apart and sank. ' + lostCrew + ' sailors drowned, and its supplies were lost. ' + S.ships + ' ship' + (S.ships > 1 ? 's' : '') + ' left.', 'bad');
      return false;
    }
    return fail('wreck');
  }
  return false;
}
function warnings() {
  var out = [];
  [['food', '🍞 Food'], ['water', '💧 Water']].forEach(function (p) {
    var d = daysOf(p[0]);
    if (d < 8 && d > 0 && !S.warned[p[0] + '8']) { S.warned[p[0] + '8'] = 1; out.push(p[1] + ' will run out in about ' + Math.max(1, Math.floor(d)) + ' days at ' + RATN[p[0] === 'water' ? S.rw : S.rf].toLowerCase() + ' rations.'); }
    if (d >= 12) S.warned[p[0] + '8'] = 0;
  });
  if (S.morale < 25 && !S.warned.mor) { S.warned.mor = 1; out.push('😠 The crew is angry and grumbling. If morale falls much lower, they may mutiny.'); }
  if (S.morale > 35) S.warned.mor = 0;
  if (S.hull < 30 && !S.warned.hull) { S.warned.hull = 1; out.push('🔨 The ' + (S.ships > 1 ? 'ships are' : 'ship is') + ' badly damaged and leaking. Repair soon.'); }
  if (S.hull > 45) S.warned.hull = 0;
  out.forEach(function (t) { log(t, 'warn'); });
  return out.length > 0;
}
function storm(chance, dmgMul) {
  if (R() < chance) {
    var d = Math.round(rr(6, 16) * SAIL[S.sail].dmg * (dmgMul || 1));
    S.hull = clamp(S.hull - d, 0, 100); S.morale = clamp(S.morale - 3, 0, 100);
    log('⛈️ A storm! Waves and wind damage the ' + (S.ships > 1 ? 'fleet' : 'ship') + ' (−' + d + ' hull).' + (S.sail === 'full' ? ' Full sail made it worse.' : ''), 'bad');
    return true;
  }
  return false;
}
function rain(chance) {
  if (R() < chance && S.stores.water < S.waterCap) { var a = Math.round(S.crew * rr(1.5, 4)); a = Math.min(a, S.waterCap - S.stores.water); S.stores.water += a; log('🌧️ Rain! The crew spreads sails to catch it and fills casks (+' + num(a) + ' water).'); }
}
function mutinyCheck() {
  if (S.morale > 10 || S.day - S.lastMut < 8) return false;
  if (S.day - S.lastMut > 90) S.mutinies = 0;
  S.lastMut = S.day; S.mutinies++;
  if (S.mutinies >= 3) { fail('mutiny'); return true; }
  var foodOK = daysOf('food') > 20;
  var ev = { title: '⚠️ Mutiny!', text: 'Angry sailors with knives and clubs gather on deck. They say they will take over the ' + (S.ships > 1 ? 'fleet' : 'ship') + ' and sail home unless things change.' + (S.mutinies === 2 ? ' This is the second mutiny in a short time. If it happens again soon, they will take over.' : ''),
    ch: [ { t: 'Go back to full rations' + (foodOK ? '' : ' (you are low on food)'), fx: { m: foodOK ? 22 : 12, setFull: 1 }, res: 'The crew eats well tonight and calms down, for now. Your food will go faster.' },
          { t: 'Listen to the crew and explain your plan honestly', fx: { m: 13 }, res: 'The sailors grumble, but they agree to keep going.' },
          { t: 'Punish the leaders', fx: { m: 7, crew: -2 }, res: 'Two leaders are locked in chains. The others obey, but they are afraid and angry.' } ] };
  event(ev, 'mut' + S.day);
  return true;
}

/* ---------- history mode: sailing and camping ---------- */
function cumLen(pts) { var c = [0]; for (var i = 1; i < pts.length; i++) c.push(c[i - 1] + dist(pts[i - 1], pts[i])); return c; }
function along(pts, f) {
  var c = cumLen(pts), t = c[c.length - 1] * clamp(f, 0, 1);
  for (var i = 1; i < pts.length; i++) if (c[i] >= t) { var u = (t - c[i - 1]) / ((c[i] - c[i - 1]) || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; }
  return pts[pts.length - 1].slice();
}
function histDay(act) {
  var L = leg(), w = WIND[L.wind], prev = S.f, ev = null;
  if (L.camp) {
    eatDay({ camp: true, cold: L.cold });
    var rate = CAMP[L.place] || 0.4, k = S.plan;
    if (S.health < 35) rate *= 0.5;
    if (k === 'hunt') { var g = Math.round(S.crew * rate * rr(0.3, 1.25)); var a1 = add('food', Math.round(g * 0.7)), a2 = add('fresh', Math.round(g * 0.3)); if (R() < 0.25 && g > 0) log('🏹 Hunters and fishers bring back ' + num(a1 + a2) + ' rations of food.'); if (L.cold && R() < 0.05) { S.health = clamp(S.health - 3, 0, 100); log('❄️ Frostbite: hunters come back with frozen fingers and toes.', 'bad'); } }
    else if (k === 'wood') { var wd = L.wood === 'lots' ? Math.round(rr(2, 5)) : Math.round(rr(0, 2)); add('wood', wd); }
    else if (k === 'rest') { S.health = clamp(S.health + 0.9, 0, 100); S.morale = clamp(S.morale + 0.5, 0, 100); }
    else if (k === 'repair') { if (S.stores.wood >= 1 && S.hull < 100) { S.stores.wood -= 1; S.hull = clamp(S.hull + 5, 0, 100); } }
    else if (k === 'trade') { if (S.rel === 'bad') { if (R() < 0.3) log('🚫 Your neighbors will not trade with you after what your crew did.', 'warn'); } else { var t = Math.round(S.crew * rr(0.2, 0.7)); add('fresh', t); S.morale = clamp(S.morale + 0.3, 0, 100); if (R() < 0.15) log('🤝 The people of ' + L.neighbors + ' trade ' + (L.goods || 'fresh food') + ' (+' + num(t) + ' fresh food).'); } }
    S.stores.water = Math.max(S.stores.water, S.waterCap);
    S.campDays++; S.f = S.campDays / L.days;
    if (R() < 0.04 && L.cold) { S.morale = clamp(S.morale - 4, 0, 100); log('🌨️ A blizzard keeps everyone inside for days.'); }
  } else if (act === 'fish') {
    eatDay(); var fsh = Math.round(S.crew * rr(0.3, 1.1)); var got = add('food', Math.round(fsh * 0.75)) + add('fresh', Math.round(fsh * 0.25)); log('🎣 The crew fishes all day and catches ' + num(got) + ' rations of fish.' + (got < fsh * 0.9 ? ' The hold is full.' : ''));
    if (L.wind === 'river') S.stores.water = Math.max(S.stores.water, S.waterCap);
  } else if (act === 'ashore') {
    eatDay(); var g1 = add('food', Math.round(S.crew * rr(0.2, 0.7))), g2 = add('fresh', Math.round(S.crew * rr(0.4, 0.9)));
    S.stores.water = Math.max(S.stores.water, S.waterCap); S.morale = clamp(S.morale + 2, 0, 100); S.noLand = Math.max(0, S.noLand - 5);
    log('🏕️ A shore party hunts, gathers greens and berries, and fills the water casks (+' + num(g1 + g2) + ' food, ' + num(g2) + ' of it fresh).');
  } else if (act === 'repair') {
    eatDay(); var need = S.ships; if (S.stores.wood >= need) { S.stores.wood -= need; S.hull = clamp(S.hull + 15, 0, 100); log('🔨 The carpenters spend the day patching the hull (+15).'); } else log('🔨 Not enough wood and rope for repairs.', 'warn');
  } else {
    eatDay();
    var sp = rr(w[0], w[1]) * SAIL[S.sail].x * S.legx;
    if (S.health < 40) sp *= 0.8; if (S.crew < S.crew0 * 0.6) sp *= 0.85; if (S.hull < 35) sp *= 0.8;
    S.f = Math.min(1, S.f + sp / L.days);
    storm(w[2]); rain(w[3]);
    if (L.wind === 'river') S.stores.water = Math.max(S.stores.water, S.waterCap);
    if (L.wind === 'ice' && R() < 0.05) { S.hull = clamp(S.hull - 6, 0, 100); log('🧊 Ice grinds against the hull (−6).', 'bad'); }
  }
  if (!L.camp) { S.pos = along(L.pts, S.f); S.trail.push([+S.pos[0].toFixed(2), +S.pos[1].toFixed(2)]); if (S.trail.length > 900) S.trail.splice(1, 1); }
  if (checkFail()) return 'stop';
  /* scripted events */
  (L.events || []).some(function (e, i) {
    var key = S.leg + ':' + i, at = S.evDone[key + 'a'] || e.at;
    if (!S.evDone[key] && S.f >= at) { ev = [e, key]; return true; } return false;
  });
  if (ev) { event(ev[0], ev[1]); return 'stop'; }
  if (S.f >= 1) { arrive(); return 'stop'; }
  if (mutinyCheck()) return 'stop';
  if (warnings()) return 'stop';
  return '';
}
function arrive() {
  var L = leg(), info = L.port || L.land, text = '', nm = L.to;
  S.noLand = 0;
  if (L.camp) { log('🌤️ Spring! ' + (L.cold ? 'The ice breaks up and the ' + (S.ships > 1 ? 'ships float' : 'ship floats') + ' free.' : 'It is time to sail again.'), 'good'); text = '<h2 id="boxh">🌤️ Spring at last</h2><p>' + (L.cold ? 'The ice breaks up and the ' + (S.ships > 1 ? 'ships float' : 'ship floats') + ' free. ' : '') + 'You survived the winter at ' + esc(L.place) + ' with ' + S.crew + ' sailors.</p>'; }
  else {
    S.morale = clamp(S.morale + 18, 0, 100); S.stores.water = Math.max(S.stores.water, S.waterCap); S.noFresh = Math.max(0, S.noFresh - 25); add('fresh', S.crew * 3);
    log('⚓ Reached ' + nm + ' on day ' + S.day + ' (' + dateOf(S.day) + ').', 'good');
    text = '<p class="mut" style="margin:0">Day ' + S.day + ' · ' + dateOf(S.day) + '</p><h2 id="boxh">⚓ ' + esc(info ? info.name : nm) + '</h2>' +
      (info && info.note ? '<p>' + esc(info.note) + '</p>' : '') + (info && info.people ? '<p class="msg"><b>People who live here:</b> ' + esc(info.people) + '</p>' : '') +
      '<p class="mut" style="margin:4px 0">You refill your water casks, gather fresh food on shore, and the crew\'s mood lifts (+18).</p>';
  }
  if (L.fact) text += '<div class="msg good"><b>Geography fact:</b> ' + esc(L.fact) + '</div>';
  var last = S.leg >= VY.legs.length - 1, stock = L.port || (L.land && L.land.resupply);
  if (L.camp && L.springFood) { var sf = add('food', S.crew * L.springFood) + add('fresh', S.crew * 3); log('🐟 As the ice melts, the crew catches fish and geese (+' + num(sf) + ' food).', 'good'); text += '<p class="msg good">As the ice melts, the crew catches fish and geese: <b>+' + num(sf) + ' rations</b>.</p>'; }
  if (L.camp && L.spring) { if (S.rel !== 'bad') { var gf = add('food', S.crew * 30) + add('fresh', S.crew * 6); log('🤝 The people of ' + L.spring + ' trade ' + num(gf) + ' rations of dried corn, fish and eels for knives, beads and cloth.', 'good'); text += '<p class="msg good">The people of ' + esc(L.spring) + ' trade you <b>' + num(gf) + ' rations</b> of dried corn, fish and eels for the voyage home.</p>'; } else text += '<p class="msg bad">After what your crew did, the people of ' + esc(L.spring) + ' will not trade with you.</p>'; }
  text += '<div class="row"><button id="arr">' + (last ? 'Finish the voyage' : stock ? 'Rest and restock →' : 'Continue →') + '</button></div>';
  persist(); draw(); bar(); side();
  modal(text, function () {
    $('arr').onclick = function () {
      closeModal();
      if (last) return finish(true);
      if (stock) {
        var wait = (info && info.wait) || 0;
        for (var i = 0; i < wait; i++) eatDay({ port: true });
        if (wait) log('🏝️ ' + wait + ' days ashore. The crew eats fresh food from the land and gets stronger.', 'good');
        nextLeg(); provision(true, 1);
      } else { nextLeg(); side(); }
    };
    $('arr').focus();
  });
}
function nextLeg() {
  S.leg++; S.f = 0; S.campDays = 0; S.legx = 1; var L = leg();
  if (L.camp) { S.plan = 'hunt'; log('⛺ You settle in for the winter at ' + L.place + '.'); }
  else log('⛵ Next: sail to ' + L.to + '. ' + WINDN[L.wind] + '.');
  persist(); draw(); bar();
}

/* ---------- captain's challenge: free sailing ---------- */
function posFactor(th, up) {
  var T = [[0, 0.86], [45, 0.96], [80, 1], [110, 0.95], [135, up], [155, up * 0.45], [180, 0.08]];
  for (var i = 1; i < T.length; i++) if (th <= T[i][0]) { var u = (th - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * u; }
  return 0.08;
}
function todayWind() {
  var w = NAV.wind(S.pos[0], S.pos[1]), a = Math.atan2(w.v[1], w.v[0]) + S.wj;
  return { v: [Math.cos(a), Math.sin(a)], s: w.s * S.ws, belt: w.belt };
}
function speedFor(dir, wd) {
  var sh = shipDef(), h = norm2([dir[1], dir[2]]), c = clamp(h[0] * wd.v[0] + h[1] * wd.v[1], -1, 1), th = Math.acos(c) * 180 / Math.PI;
  return posFactor(th, sh.up) * Math.min(1.35, wd.s);
}
function norm2(v) { var l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }
function towardName(v) { var a = (Math.atan2(v[0], v[1]) * 180 / Math.PI + 360) % 360; return DIRS[Math.round(a / 45) % 8][3]; }
function fromName(v) { return towardName([-v[0], -v[1]]); }
function nearPort() {
  var best = null;
  Object.keys(NAV.PORTS).forEach(function (k) { var p = NAV.PORTS[k]; if (!p.stop || k === MI.from) return; var d = dist(S.pos, [p.lon, p.lat]); if (d < 1.3 && (!best || d < best[1])) best = [k, d]; });
  return best ? best[0] : null;
}
function navDay(act) {
  var dest = NAV.PORTS[MI.to], wd;
  /* the weather drifts a little each day */
  S.wj = clamp(S.wj + rr(-0.35, 0.35), -0.6, 0.6); S.ws = clamp(S.ws + rr(-0.25, 0.25), 0.55, 1.35);
  if (act === 'fish') { eatDay(); var f = Math.round(S.crew * rr(0.3, 1.1)); var g = add('food', f); log('🎣 The crew fishes all day and catches ' + num(g) + ' rations of fish.'); }
  else if (act === 'repair') { eatDay(); if (S.stores.wood >= 1) { S.stores.wood -= 1; S.hull = clamp(S.hull + 15, 0, 100); log('🔨 The carpenter patches the hull (+15).'); } else log('🔨 You have no wood and rope left for repairs.', 'warn'); }
  else {
    eatDay(); wd = todayWind();
    var dir = DIRS.find(function (d) { return d[0] === S.heading; }), sh = shipDef();
    var d = 1.45 * sh.speed * SAIL[S.sail].x * speedFor(dir, wd);
    if (S.health < 40) d *= 0.8; if (S.crew < S.crew0 * 0.6) d *= 0.85; if (S.hull < 35) d *= 0.8;
    if (inLand(S.pos[0], S.pos[1])) rescue();
    var cu = NAV.current(S.pos[0], S.pos[1]), steps = 8, hit = false, start = S.pos.slice();
    for (var i = 0; i < steps; i++) {
      var lat = S.pos[1], cl = Math.max(0.25, Math.cos(lat * Math.PI / 180));
      var nx = S.pos[0] + (dir[1] * d / steps) / cl + (cu ? cu.v[0] * cu.s / steps / cl : 0);
      var ny = S.pos[1] + dir[2] * d / steps + (cu ? cu.v[1] * cu.s / steps : 0);
      var blocked = function (x, y) { return inLand(x, y) && dist([x, y], [dest.lon, dest.lat]) > 1.05; };
      if (blocked(nx, ny) && cu) { nx = S.pos[0] + (dir[1] * d / steps) / cl; ny = S.pos[1] + dir[2] * d / steps; } /* a current never pushes a ship onto land */
      if (blocked(nx, ny)) {
        /* slide along the coast if one part of the move is open water */
        if (!blocked(nx, S.pos[1]) && Math.abs(nx - S.pos[0]) > 0.02) ny = S.pos[1]; else if (!blocked(S.pos[0], ny) && Math.abs(ny - S.pos[1]) > 0.02) nx = S.pos[0]; else { hit = true; break; }
        hit = 'slide';
      }
      S.pos = [nx, ny];
      if (dist(S.pos, [dest.lon, dest.lat]) < 0.9) break;
    }
    if (hit === true) { S.hull = clamp(S.hull - 2, 0, 100); log('🪨 Land ahead! You stop just in time to keep from running aground. Steer away from the coast.', 'warn'); }
    else if (hit === 'slide' && !S.warned.slide) { S.warned.slide = 1; log('🏖️ The coast is close, so you follow the shoreline.'); }
    var moved = dist(start, S.pos) * MI_PER_DEG;
    S.lastMove = Math.round(moved);
    var b = wd.belt, hur = S.pos[1] > 10 && S.pos[1] < 30 && S.pos[0] < -50 && S.pos[0] > -97 && [8, 9, 10].indexOf(((MI.month - 1 + Math.floor(S.day / 30)) % 12) + 1) >= 0;
    var sc = b === 'Westerlies' ? 0.05 : b === 'Doldrums' ? 0.035 : b === 'Polar easterlies' ? 0.06 : 0.022;
    if (hur && R() < 0.06) { var hd = Math.round(rr(15, 30) * SAIL[S.sail].dmg * sh.tough); S.hull = clamp(S.hull - hd, 0, 100); S.morale = clamp(S.morale - 6, 0, 100); log('🌀 A hurricane! Huge waves smash the ship (−' + hd + ' hull). August to October is hurricane season in the Caribbean.', 'bad'); }
    else storm(sc, sh.tough);
    rain(b === 'Doldrums' ? 0.35 : b === 'Trade winds' ? 0.06 : 0.05);
    if (b === 'Trade winds' && R() < 0.04) { var ff = add('food', Math.round(S.crew * rr(0.4, 1))); if (ff) log('🐟 Flying fish land on the deck. Free dinner (+' + num(ff) + ' food).'); }
    if (R() < 0.015) { S.health = clamp(S.health - 6, 0, 100); log('🤒 A fever spreads through the crew (−6 health).', 'bad'); }
    S.trail.push([+S.pos[0].toFixed(2), +S.pos[1].toFixed(2)]); if (S.trail.length > 900) S.trail.splice(1, 1);
  }
  if (checkFail()) return 'stop';
  if (dist(S.pos, [dest.lon, dest.lat]) < 1.0) { finish(true); return 'stop'; }
  if (mutinyCheck()) return 'stop';
  if (S.day >= S.nextCheck && S.checks < 4) { S.nextCheck = S.day + 5; navCheck(); return 'stop'; }
  if (warnings()) return 'stop';
  var np = nearPort(); if (np && !S.near) { S.near = np; log('🏝️ ' + NAV.PORTS[np].n + ' is close. You can stop to restock.', 'good'); return 'stop'; }
  if (!np) S.near = null;
  return '';
}
function rescue() { /* move the ship to the nearest open water (the simple coastline can trap a ship in a corner) */
  for (var r = 0.1; r < 2; r += 0.1) for (var a = 0; a < 16; a++) { var t = a / 16 * Math.PI * 2, x = S.pos[0] + r * Math.cos(t), y = S.pos[1] + r * Math.sin(t); if (!inLand(x, y)) { S.pos = [x, y]; return; } }
}
function nearStopTo(x, y) { var k = Object.keys(NAV.PORTS); for (var i = 0; i < k.length; i++) { var p = NAV.PORTS[k[i]]; if (dist([x, y], [p.lon, p.lat]) < 0.7) return true; } return false; }
function enterPort(k) {
  var p = NAV.PORTS[k];
  for (var i = 0; i < 2; i++) eatDay({ port: true });
  S.morale = clamp(S.morale + 12, 0, 100); S.visited[k] = 1;
  log('⚓ Stopped at ' + p.n + ' for 2 days. The crew rests and eats fresh food.', 'good');
  provision(true, p.price || 1.2);
}
function navTutorial() {
  modal('<h2 id="boxh">🧭 How to sail</h2><ol style="padding-left:20px;margin:6px 0">' +
    '<li><b>Pick a direction</b> on the compass. Each button shows how fast you will go that way with today\'s wind: <span class="sp-fast">fast</span>, <span class="sp-slow">slow</span> or <span class="sp-no">into the wind</span>.</li>' +
    '<li><b>Sail</b> one day or three days at a time. The blue arrows on the map show the winds. Turn on 🌊 Currents to see ocean currents.</li>' +
    '<li><b>Use latitude and longitude.</b> Your ship\'s position and the port\'s position are always shown. Get to the right latitude, then the right longitude.</li>' +
    '<li><b>Ration</b> food and water so they last. Stop at islands (gold dots) to restock.</li></ol>' +
    '<p class="msg"><b>Tip for this trip:</b> ' + esc(MI.tip) + '</p><div class="row"><button id="tut">Got it</button></div>', function () { $('tut').onclick = closeModal; $('tut').focus(); });
}
function navCheck(after) {
  var dest = NAV.PORTS[MI.to], p = S.pos, type = S.checks % 4, q;
  if (type === 1 && p[0] > -22 && p[0] < -4 && p[1] > 26 && p[1] < 43) type = 2;
  S.checks++;
  if (type === 0) {
    var dx = (dest.lon - p[0]) * Math.cos(p[1] * Math.PI / 180), dy = dest.lat - p[1], name = towardName([dx, dy]);
    var all = DIRS.map(function (d) { return d[3]; }), i = all.indexOf(name), opp = all[(i + 4) % 8], w2 = all[(i + 2) % 8], w3 = all[(i + 6) % 8];
    q = { q: 'Your ship is at ' + ll(p[0], p[1]) + '. ' + dest.s + ' is at ' + ll(dest.lon, dest.lat) + '. In which direction is ' + dest.s + ' from your ship?', a: cap(name), w: [cap(opp), cap(w2), cap(w3)], s: '6.1.2',
      why: (Math.abs(dy) < 1.5 ? 'The latitudes are almost the same, so the port is straight ' + (dx < 0 ? 'west' : 'east') + '.' : 'The port is ' + (dy > 0 ? 'north' : 'south') + ' (its latitude is ' + (dy > 0 ? 'higher' : 'lower') + ') and ' + (dx < 0 ? 'west' : 'east') + ' (its longitude is ' + (dx < 0 ? 'farther west' : 'farther east') + ').') };
    if (Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2) q.why = 'Compare latitude (north and south) and longitude (east and west). ' + q.why;
  } else if (type === 1) {
    var b = NAV.wind(p[0], p[1]).belt, opts = ['Trade winds', 'Westerlies', 'Doldrums', 'Horse latitudes', 'Polar easterlies'].filter(function (x) { return x !== b; }).slice(0, 3);
    q = { q: 'Your ship is at ' + ll(p[0], p[1]) + '. Which wind belt are you sailing in?', a: b, w: opts, s: '6.2.2',
      why: 'Doldrums: near the equator (in the Atlantic, a little north of it). Trade winds: from there to about 30°. Horse latitudes: about 30° to 35°. Westerlies: about 35° to 60°. Polar easterlies: beyond 60°. The pattern repeats north and south of the equator.' };
  } else if (type === 2) {
    var ns = p[1] >= 0 ? 'Northern' : 'Southern', ew = p[0] >= 0 ? 'Eastern' : 'Western';
    q = { q: 'Your ship is at ' + ll(p[0], p[1]) + '. Which two hemispheres are you in?', a: ns + ' and ' + ew, w: [(ns === 'Northern' ? 'Southern' : 'Northern') + ' and ' + ew, ns + ' and ' + (ew === 'Western' ? 'Eastern' : 'Western'), (ns === 'Northern' ? 'Southern' : 'Northern') + ' and ' + (ew === 'Western' ? 'Eastern' : 'Western')], s: '6.1.2',
      why: 'N latitude means the Northern Hemisphere and S means Southern. W longitude means the Western Hemisphere (west of the Prime Meridian) and E means Eastern.' };
  } else {
    var w = Math.max(S.crew * 6, Math.round(S.stores.water / 10) * 10), ans = Math.round(w / S.crew);
    var wr = [Math.round(ans * 0.6), Math.round(ans * 1.6) + 1, Math.round(w / (S.crew * 0.6))].map(function (x, i) { return x === ans ? ans + i + 2 : x; });
    q = { q: 'You have ' + num(w) + ' rations of water and ' + S.crew + ' sailors. On full rations, each sailor drinks 1 ration a day. About how many days will the water last?', a: ans + ' days', w: wr.map(function (x) { return x + ' days'; }), s: '',
      why: num(w) + ' ÷ ' + S.crew + ' sailors ≈ ' + ans + ' days. On half rations it would last about ' + Math.round(w / (S.crew * 0.6)) + ' days.' };
  }
  ask(q, '🧭 Navigator\'s check', function (ok) { if (ok) { S.morale = clamp(S.morale + 4, 0, 100); } if (after) after(); else { persist(); side(); } });
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* ---------- events ---------- */
function applyFx(fx) {
  if (!fx) return;
  if (fx.m) S.morale = clamp(S.morale + fx.m, 0, 100);
  if (fx.h) S.health = clamp(S.health + fx.h, 0, 100);
  if (fx.hull) S.hull = clamp(S.hull + fx.hull, 0, 100);
  if (fx.food) { S.stores.food = Math.floor(S.stores.food * fx.food); S.stores.fresh = Math.floor(S.stores.fresh * fx.food); }
  if (fx.foodDays) add('food', Math.round(S.crew * fx.foodDays));
  if (fx.waterDays) S.stores.water += Math.round(S.crew * fx.waterDays);
  if (fx.freshDays) add('fresh', Math.round(S.crew * fx.freshDays));
  if (fx.wood) S.stores.wood = Math.max(0, S.stores.wood + fx.wood);
  if (fx.crew) { var c = Math.min(-fx.crew, S.crew); if (fx.crew < 0) { S.crew -= c; S.lost += c; } else S.crew += fx.crew; }
  if (fx.ships) { var before = S.ships; S.ships = Math.max(1, S.ships - fx.ships); if (!fx.food) KEYS.forEach(function () {}); S.hold = Math.round(S.hold * S.ships / before); }
  if (fx.hold) S.hold = Math.round(S.hold * fx.hold);
  if (fx.legx) S.legx = fx.legx;
  if (fx.scurvy) S.noFresh = 0;
  if (fx.setFull) S.rf = 'full';
  if (fx.rel) S.rel = fx.rel;
}
function event(e, key) {
  var opts = e.ch.slice();
  modal('<p class="mut" style="margin:0">Day ' + S.day + ' · ' + dateOf(S.day) + '</p><h2 id="boxh">' + esc(e.title) + '</h2><p>' + esc(e.text) + '</p><p class="lbl">What will you do?</p><div class="qopts">' +
    opts.map(function (c, j) { return '<button data-j="' + j + '">' + esc(c.t) + '</button>'; }).join('') + '</div><div id="evfb" aria-live="polite"></div>', function () {
    var bs = [].slice.call(document.querySelectorAll('.qopts button')); bs[0].focus();
    bs.forEach(function (b) {
      b.onclick = function () {
        var c = opts[+b.dataset.j], hc = opts.find(function (x) { return x.hist; });
        bs.forEach(function (x) { x.disabled = true; var o = opts[+x.dataset.j]; if (o.hist && S.mode === 'hist') x.innerHTML += '<span class="hist">📜 What really happened</span>'; });
        b.classList.add('right');
        var fx = c.fx || {}, idle = fx.delay > 0 ? fx.delay : 0;
        applyFx(fx);
        if (fx.delay < 0 && S.mode === 'hist') { var L = leg(); S.f = Math.min(0.97, S.f + (-fx.delay) / L.days); }
        if (key && key.indexOf(':') > 0) {
          if (fx.again || c.again) { var L2 = leg(); S.evDone[key + 'a'] = S.f + (c.again || 7) / L2.days; }
          else S.evDone[key] = 1;
        }
        if (S.mode === 'hist' && key && key.indexOf(':') > 0) S.choices.push({ e: e.title, pick: c.t, hist: !!c.hist, real: hc ? hc.t : '' });
        for (var i = 0; i < idle; i++) { eatDay(S.mode === 'hist' && leg().camp ? { camp: true, cold: leg().cold } : {}); }
        log((e.title.indexOf('Mutiny') >= 0 ? '⚠️ ' : '📌 ') + e.title + ': ' + c.t + (idle ? ' (' + idle + ' day' + (idle > 1 ? 's' : '') + ')' : ''));
        var f = checkFail();
        $('evfb').innerHTML = '<p class="fb">' + esc(c.res) + '</p>' + (S.mode === 'hist' && hc && !c.hist ? '<p class="mut fb">📜 In real life: ' + esc(hc.t.charAt(0).toLowerCase() + hc.t.slice(1)) + '.</p>' : '') + (f ? '' : '<div class="row"><button id="evc">Continue</button></div>');
        if (!f) { $('evc').onclick = function () { closeModal(); persist(); draw(); bar(); side(); }; $('evc').focus(); }
      };
    });
  });
}

/* ---------- daily turns ---------- */
function turn(act, n) {
  if (busy || !S || S.over) return;
  if (S.mode === 'nav' && (!act || act === 'sail') && !S.heading) { say('Pick a direction first.'); var m = $('needdir'); if (m) m.textContent = 'Pick a direction on the compass first.'; return; }
  busy = true; n = n || 1; var i = 0;
  function step() {
    var r = S.mode === 'hist' ? histDay(act) : navDay(act);
    i++;
    if (r === 'stop' || i >= n || S.over) { busy = false; persist(); if (!S.over) { draw(); bar(); if ($('ov').classList.contains('hide')) side(); } say('Day ' + S.day + '. ' + (S.log[0] ? S.log[0].t : '')); return; }
    if (i % 2 === 0 || RM) { draw(); bar(); }
    setTimeout(step, RM ? 0 : 90);
  }
  step();
}

/* ---------- drawing ---------- */
var view = null;
function viewBox() {
  var b;
  if (S.mode === 'hist') {
    b = VY.view.slice(); var L = leg(), pts = L.camp ? [S.pos] : L.pts;
    var lb = [999, -999, 999, -999]; pts.forEach(function (q) { lb[0] = Math.min(lb[0], q[0]); lb[1] = Math.max(lb[1], q[0]); lb[2] = Math.min(lb[2], q[1]); lb[3] = Math.max(lb[3], q[1]); });
    if (lb[0] < b[0] || lb[1] > b[1] || lb[2] < b[2] || lb[3] > b[3]) {
      if (lb[1] - lb[0] > 60) b = [lb[0] - 4, lb[1] + 4, lb[2] - 4, lb[3] + 4];
      else b = [Math.min(b[0], lb[0] - 4), Math.max(b[1], lb[1] + 4), Math.min(b[2], lb[2] - 4), Math.max(b[3], lb[3] + 4)];
    }
  } else {
    var a = NAV.PORTS[MI.from], d = NAV.PORTS[MI.to];
    var xs = [a.lon, d.lon, S.pos[0]], ys = [a.lat, d.lat, S.pos[1]];
    S.trail.forEach(function (t) { xs.push(t[0]); ys.push(t[1]); });
    b = [Math.min.apply(0, xs) - 9, Math.max.apply(0, xs) + 9, Math.min.apply(0, ys) - 8, Math.max.apply(0, ys) + 8];
    if (MI.id === 'first') b = [-100, -70, 12, 32];
  }
  var w = b[1] - b[0], h = b[3] - b[2], asp = 1.4;
  if (w / h < asp) { var dw = h * asp - w; b[0] -= dw / 2; b[1] += dw / 2; } else { var dh = w / asp - h; b[2] -= dh / 2; b[3] += dh / 2; }
  b[0] = Math.max(-182, b[0]); b[3] = Math.min(80, b[3]);
  return b;
}
function arrow(x, y, vx, vy, L, cls) { var ex = x + vx * L, ey = y - vy * L, a = Math.atan2(-vy, vx), h = L * 0.35; return '<path class="' + cls + '" d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'M' + (ex - h * Math.cos(a - 0.5)).toFixed(1) + ' ' + (ey - h * Math.sin(a - 0.5)).toFixed(1) + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'L' + (ex - h * Math.cos(a + 0.5)).toFixed(1) + ' ' + (ey - h * Math.sin(a + 0.5)).toFixed(1) + '"/>'; }
function evWake(svg, fs) {
  var t = S.trail, a = t[t.length - 1], b = t[Math.max(0, t.length - 3)], dx = X(a[0]) - X(b[0]), dy = Y(a[1]) - Y(b[1]), L = Math.hypot(dx, dy); if (L < 0.01) return;
  var ux = dx / L, uy = dy / L, sx = X(S.pos[0]), sy = Y(S.pos[1]), g = '', NS = 'http://www.w3.org/2000/svg';
  for (var i = 1; i <= 3; i++) { var bx = sx - ux * fs * (0.9 + i * 0.9), by = sy - uy * fs * (0.9 + i * 0.9), w = fs * (0.25 + i * 0.35);
    g += '<path d="M' + (bx - uy * w).toFixed(1) + ' ' + (by + ux * w).toFixed(1) + 'L' + (sx - ux * fs * 0.6).toFixed(1) + ' ' + (sy - uy * fs * 0.6).toFixed(1) + 'L' + (bx + uy * w).toFixed(1) + ' ' + (by - ux * w).toFixed(1) + '" fill="none" stroke="#fff" stroke-opacity="' + (0.75 - i * 0.18).toFixed(2) + '" stroke-width="' + (fs * 0.12).toFixed(2) + '" stroke-linecap="round"/>'; }
  var gg = document.createElementNS(NS, 'g'); gg.setAttribute('pointer-events', 'none'); gg.innerHTML = g; var ship = svg.querySelector('.ship'); svg.insertBefore(gg, ship);
}
function draw() {
  if (!S) return;
  var b = viewBox(); view = b;
  var x0 = X(b[0]), y0 = Y(b[3]), vw = (b[1] - b[0]) * 10, vh = (b[3] - b[2]) * 10, cw = $('map').clientWidth || 700, fs = vw / 52 * (cw < 420 ? 1.7 : cw < 600 ? 1.35 : 1);
  var svg = $('map'); svg.setAttribute('viewBox', x0.toFixed(0) + ' ' + y0.toFixed(0) + ' ' + vw.toFixed(0) + ' ' + vh.toFixed(0));
  var h = '<rect x="' + x0 + '" y="' + y0 + '" width="' + vw + '" height="' + vh + '" fill="var(--sea)"/><path class="land" d="' + LANDPATH + '"/>';
  var step = (b[1] - b[0]) > 70 ? 20 : 10;
  if (lay.grid) {
    for (var lo = Math.ceil(b[0] / step) * step; lo <= b[1]; lo += step) h += '<line class="gl" x1="' + X(lo) + '" y1="' + y0 + '" x2="' + X(lo) + '" y2="' + (y0 + vh) + '"/><text class="gt" x="' + (X(lo) + fs * 0.2) + '" y="' + (y0 + vh - fs * 0.4) + '" font-size="' + fs * 0.8 + '" stroke-width="' + fs * 0.25 + '">' + Math.abs(lo) + '°' + (lo < 0 ? 'W' : lo > 0 ? 'E' : '') + '</text>';
    for (var la = Math.ceil(b[2] / 10) * 10; la <= b[3]; la += 10) h += '<line class="' + (la === 0 ? 'eq' : 'gl') + '" x1="' + x0 + '" y1="' + Y(la) + '" x2="' + (x0 + vw) + '" y2="' + Y(la) + '"/><text class="gt" x="' + (x0 + fs * 0.3) + '" y="' + (Y(la) - fs * 0.25) + '" font-size="' + fs * 0.8 + '" stroke-width="' + fs * 0.25 + '">' + (la === 0 ? 'Equator 0°' : Math.abs(la) + '°' + (la > 0 ? 'N' : 'S')) + '</text>';
    [23.4, -23.4].forEach(function (t) { if (t > b[2] && t < b[3]) h += '<line class="trop" x1="' + x0 + '" y1="' + Y(t) + '" x2="' + (x0 + vw) + '" y2="' + Y(t) + '"/><text class="gt" x="' + (x0 + vw - fs * 0.3) + '" y="' + (Y(t) - fs * 0.25) + '" text-anchor="end" font-size="' + fs * 0.7 + '" stroke-width="' + fs * 0.22 + '">' + (t > 0 ? 'Tropic of Cancer' : 'Tropic of Capricorn') + '</text>'; });
  }
  if (lay.wind) {
    var ws = (b[1] - b[0]) > 70 ? 10 : 6;
    for (var a1 = Math.ceil(b[0] / ws) * ws + ws / 2; a1 < b[1]; a1 += ws) for (var a2 = Math.ceil(b[2] / ws) * ws + ws / 2; a2 < b[3]; a2 += ws) {
      if (inLand(a1, a2)) continue; var w = NAV.wind(a1, a2); h += arrow(X(a1), Y(a2), w.v[0], w.v[1], fs * 1.5 * Math.min(1.2, 0.45 + w.s * 0.7), 'wa');
    }
  }
  if (lay.cur) {
    NAV.CUR.forEach(function (c) {
      if (c[1] < b[0] || c[0] > b[1] || c[3] < b[2] || c[2] > b[3]) return;
      var cx = (c[0] + c[1]) / 2, cy = (c[2] + c[3]) / 2, wide = (c[1] - c[0]) > (c[3] - c[2]);
      [-0.3, 0.3].forEach(function (o) { var px = wide ? cx + (c[1] - c[0]) * o : cx, py = wide ? cy : cy + (c[3] - c[2]) * o; h += arrow(X(px), Y(py), c[4][0], c[4][1], fs * 1.8, 'ca'); });
      h += '<text x="' + X(cx) + '" y="' + (Y(cy) + fs * 1.4) + '" text-anchor="middle" font-size="' + fs * 0.7 + '" stroke-width="' + fs * 0.25 + '" fill="var(--cur)">' + esc(c[6]) + '</text>';
    });
  }
  /* routes and ports */
  var P = function (q) { return X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1); };
  if (S.mode === 'hist') {
    var rest = [];
    VY.legs.forEach(function (l, i) { if (l.camp || i < S.leg) return; var pts = l.pts; if (i === S.leg) { pts = [S.pos].concat(pts.filter(function (q, j) { var c = cumLen(l.pts); return c[j] / c[c.length - 1] > S.f; })); } rest.push('M' + pts.map(P).join('L')); });
    h += '<path class="route" d="' + rest.join('') + '"/>';
    var seen = {};
    VY.legs.forEach(function (l, i) { if (l.camp) return; var e = l.pts[l.pts.length - 1], k = e.join(); if (seen[k] || e[0] < b[0] || e[0] > b[1]) return; seen[k] = 1; var nm = (l.port || l.land) ? ((l.port || l.land).name.split(',')[0].split(' (')[0]) : l.to.split(' (')[0]; h += '<circle class="port' + (i === S.leg ? ' go' : '') + '" cx="' + X(e[0]) + '" cy="' + Y(e[1]) + '" r="' + fs * 0.35 + '"/><text class="pt" x="' + (X(e[0]) + fs * 0.6) + '" y="' + (Y(e[1]) - fs * 0.5) + '" font-size="' + fs * 0.8 + '" stroke-width="' + fs * 0.28 + '">' + esc(nm) + '</text>'; });
    var s0 = VY.legs[0].pts[0]; h += '<circle class="port" cx="' + X(s0[0]) + '" cy="' + Y(s0[1]) + '" r="' + fs * 0.35 + '"/><text class="pt" x="' + (X(s0[0]) + fs * 0.6) + '" y="' + (Y(s0[1]) + fs * 1.1) + '" font-size="' + fs * 0.8 + '" stroke-width="' + fs * 0.28 + '">' + esc(VY.from.split(',')[0]) + '</text>';
  } else {
    Object.keys(NAV.PORTS).forEach(function (k) {
      var p = NAV.PORTS[k], isS = k === MI.from, isD = k === MI.to; if (!(isS || isD || p.stop)) return;
      if (p.lon < b[0] || p.lon > b[1] || p.lat < b[2] || p.lat > b[3]) return;
      h += '<circle class="port' + (isD ? ' go' : !isS ? ' st' : '') + '" cx="' + X(p.lon) + '" cy="' + Y(p.lat) + '" r="' + fs * (isD ? 0.5 : 0.35) + '"/><text class="pt" x="' + (X(p.lon) + fs * 0.6) + '" y="' + (Y(p.lat) - fs * 0.45) + '" font-size="' + fs * (isD || isS ? 0.85 : 0.72) + '" stroke-width="' + fs * 0.28 + '">' + (isD ? '🎯 ' : '') + esc(p.s) + '</text>';
    });
  }
  if (S.trail.length > 1) h += '<path class="trail" d="M' + S.trail.map(P).join('L') + '"/>';
  h += '<text class="ship" x="' + X(S.pos[0]) + '" y="' + (Y(S.pos[1]) + fs * 0.5) + '" text-anchor="middle" font-size="' + fs * 1.7 + '" stroke-width="0">' + (S.mode === 'nav' && S.ship ? shipDef().i : '⛵') + '</text>';
  svg.innerHTML = h;
  if (window.WLMapArt) { var sr = svg.querySelector('rect'); if (sr && WLGfx.q.fancy) sr.setAttribute('fill', 'none'); WLMapArt.apply(svg, { W: 3600, H: 1600, lat: function (y) { return 80 - y / 10; }, lon: function (x) { return x / 10 - 180; }, land: 'path.land', res: 1800, fine: 60, shallow: 4, nonScaling: true, seaBox: [x0, y0, vw, vh] }); }
  if (window.WLGfx && WLGfx.q.fancy && S.trail.length > 1) evWake(svg, fs);
  svg.setAttribute('aria-label', 'Map. Your ' + (S.ships > 1 ? 'fleet' : 'ship') + ' is at ' + ll(S.pos[0], S.pos[1]) + '.' + (S.mode === 'nav' ? ' The port of ' + NAV.PORTS[MI.to].s + ' is at ' + ll(NAV.PORTS[MI.to].lon, NAV.PORTS[MI.to].lat) + '.' : ''));
  $('legend').innerHTML = '<span><i style="--c:var(--trail)"></i>Your route</span>' + (S.mode === 'hist' ? '<span><i style="--c:var(--route);border-top-style:dashed"></i>Real route ahead</span>' : '<span>🎯 Destination · <span style="color:#f2b632">●</span> Island ports to restock</span>') + (lay.wind ? '<span><i style="--c:var(--wind)"></i>Wind (blows toward the arrow)</span>' : '') + (lay.cur ? '<span><i style="--c:var(--cur)"></i>Ocean current</span>' : '');
}
['wind', 'cur', 'grid'].forEach(function (k) { $('t-' + k).onclick = function () { lay[k] = !lay[k]; $('t-' + k).setAttribute('aria-pressed', lay[k]); draw(); }; });

/* ---------- top bar and side panel ---------- */
function bar() {
  if (!S) return;
  var h = '<span class="pill">📅 Day ' + S.day + ' · ' + dateOf(S.day) + '</span><span class="pill">📍 ' + ll(S.pos[0], S.pos[1]) + '</span>';
  if (S.mode === 'hist') { var L = leg(); h += '<span class="pill">' + VY.icon + ' ' + esc(VY.name) + ' · Part ' + (S.leg + 1) + ' of ' + VY.legs.length + '</span>'; }
  else { var d = NAV.PORTS[MI.to]; h += '<span class="pill">🎯 ' + esc(d.s) + ' (' + ll(d.lon, d.lat) + ') · ' + num(dist(S.pos, [d.lon, d.lat]) * MI_PER_DEG) + ' miles</span>'; }
  $('bar').innerHTML = h;
}
function meter(em, name, v, c, txt) { return '<div class="met"><span class="em" aria-hidden="true">' + em + '</span><span>' + name + '</span><div class="meter" style="--c:' + c + '" role="img" aria-label="' + name + ' ' + Math.round(v) + ' of 100"><i style="width:' + clamp(v, 0, 100) + '%"></i></div><b>' + (txt || Math.round(v)) + '</b></div>'; }
function colorFor(v) { return v >= 60 ? '#2e9d52' : v >= 35 ? '#d08a12' : '#c92a2a'; }
function side() {
  if (!S || S.phase === 'provision') return;
  var foc = document.activeElement && document.activeElement.id;
  var st = S.stores, h = '';
  /* where we are */
  if (S.mode === 'hist') {
    var L = leg();
    h += '<div class="card"><h3>' + (L.camp ? '⛺ ' + esc(L.to) : '⛵ Sailing to ' + esc(L.to)) + '</h3>' +
      (L.camp ? '<p style="margin:0">Day ' + S.campDays + ' of about ' + L.days + ' in camp. ' + esc(L.hunt) + ' can be found here.</p>' : '<p style="margin:0">' + WINDN[L.wind] + '. You are <b>' + Math.round(S.f * 100) + '%</b> of the way. In real life this part took about ' + L.days + ' days.</p>') +
      '<div class="meter" style="--c:#7a4b14;margin-top:6px" role="img" aria-label="' + Math.round(S.f * 100) + '% of this part done"><i style="width:' + Math.round(S.f * 100) + '%"></i></div></div>';
  } else {
    var wd = todayWind(), d = NAV.PORTS[MI.to], cu = NAV.current(S.pos[0], S.pos[1]);
    h += '<div class="card"><h3>🧭 Navigation</h3><p style="margin:0">Ship: <b>' + ll(S.pos[0], S.pos[1]) + '</b> · ' + esc(d.s) + ': <b>' + ll(d.lon, d.lat) + '</b></p>' +
      '<p style="margin:2px 0 0">🌬️ <b>' + wd.belt + '</b>: wind from the ' + fromName(wd.v) + ' (blowing ' + towardName(wd.v) + ')' + (wd.s < 0.5 ? ', very light' : wd.s > 1.15 ? ', strong' : '') + '.' + (cu ? ' 🌊 ' + cu.n + ' flows ' + towardName(cu.v) + '.' : '') + '</p>' +
      '<p class="lbl" style="margin-top:8px">Steer</p><div class="compass" role="group" aria-label="Choose a direction to sail">';
    var order = ['NW', 'N', 'NE', 'W', null, 'E', 'SW', 'S', 'SE'];
    order.forEach(function (k) {
      if (!k) { h += '<div class="mid">' + (S.heading ? 'Heading<br><b>' + S.heading + '</b>' : 'Pick a<br>direction') + '</div>'; return; }
      var dir = DIRS.find(function (x) { return x[0] === k; }), f = speedFor(dir, wd), cls = f >= 0.8 ? 'sp-fast' : f >= 0.4 ? 'sp-slow' : 'sp-no', lab = f >= 0.8 ? 'fast' : f >= 0.4 ? 'slow' : 'into wind';
      h += '<button id="hd-' + k + '" data-h="' + k + '" aria-pressed="' + (S.heading === k) + '" aria-label="Steer ' + dir[3] + ', ' + lab + '">' + k + '<small class="' + cls + '">' + lab + '</small></button>';
    });
    h += '</div><p class="mut" id="needdir" aria-live="polite" style="margin:0;font-size:14px">' + (S.lastMove != null ? 'Yesterday you sailed about ' + S.lastMove + ' miles.' : '') + '</p></div>';
  }
  /* crew */
  h += '<div class="card"><h3>👥 Crew</h3>' + meter('🧑‍✈️', 'Sailors', S.crew / S.crew0 * 100, colorFor(S.crew / S.crew0 * 100), S.crew + ' of ' + S.crew0) +
    meter('❤️', 'Health', S.health, colorFor(S.health)) + meter('😊', 'Morale', S.morale, colorFor(S.morale)) + meter('🚢', 'Hull', S.hull, colorFor(S.hull)) +
    (S.noFresh > 35 ? '<p class="' + (S.noFresh > 50 ? 'bad' : 'warn') + '" style="margin:4px 0 0;font-size:14px">🦷 ' + S.noFresh + ' days without fresh food.' + (S.noFresh > 50 ? ' Scurvy is hurting your crew.' : ' Scurvy starts after about 7 weeks.') + '</p>' : '') + '</div>';
  /* stores and rations */
  var used0 = used();
  h += '<div class="card"><h3>📦 Supplies</h3><table class="stores"><thead><tr><th>Supply</th><th>Amount</th><th>Lasts</th></tr></thead><tbody>' +
    ['food', 'fresh', 'water', 'wood'].map(function (k) {
      var s = SUP[k], a = st[k], dd = k === 'wood' ? (a ? Math.floor(a / S.ships) + ' repairs' : 'none') : (k === 'fresh' ? (a ? 'spoils soon' : '—') : Math.floor(daysOf(k)) + ' days'), low = k !== 'wood' && k !== 'fresh' && daysOf(k) < 10;
      return '<tr><td>' + s.i + ' ' + s.n + '</td><td>' + num(a) + '</td><td class="' + (low ? 'low' : '') + '">' + dd + '</td></tr>';
    }).join('') + '</tbody></table><p class="mut" style="margin:4px 0 0;font-size:13px">Hold: ' + num(used0) + ' of ' + num(S.hold) + ' spaces · 💰 ' + num(S.money) + ' coins</p>' +
    '<span class="lbl" id="lf" style="margin-top:8px">🍞 Food ration</span><div class="seg" role="group" aria-labelledby="lf">' + ['full', 'half', 'short'].map(function (k) { return '<button id="rf-' + k + '" data-rf="' + k + '" aria-pressed="' + (S.rf === k) + '">' + RATN[k] + (k === 'full' ? '' : ' (' + Math.round(RAT[k] * 100) + '%)') + '</button>'; }).join('') + '</div>' +
    '<span class="lbl" id="lw">💧 Water ration</span><div class="seg" role="group" aria-labelledby="lw">' + ['full', 'half', 'short'].map(function (k) { return '<button id="rw-' + k + '" data-rw="' + k + '" aria-pressed="' + (S.rw === k) + '">' + RATN[k] + (k === 'full' ? '' : ' (' + Math.round(RAT[k] * 100) + '%)') + '</button>'; }).join('') + '</div></div>';
  /* orders */
  var camp = S.mode === 'hist' && leg().camp;
  h += '<div class="card"><h3>' + (camp ? '⛺ Camp orders' : '⚓ Orders') + '</h3>';
  if (camp) {
    var L2 = leg(), plans = [['hunt', '🏹 Hunt and fish'], ['wood', '🪓 Cut firewood'], ['repair', '🔨 Repair the ' + (S.ships > 1 ? 'ships' : 'ship')], ['rest', '🛌 Rest']];
    if (L2.neighbors) plans.push(['trade', '🤝 Trade with ' + L2.neighbors]);
    h += '<span class="lbl" id="lp">What should the crew do each day?</span><div class="seg" role="group" aria-labelledby="lp">' + plans.map(function (p) { return '<button id="pl-' + p[0] + '" data-pl="' + p[0] + '" aria-pressed="' + (S.plan === p[0]) + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      '<p class="mut" style="margin:0 0 8px;font-size:14px">' + (L2.cold ? 'It is freezing: the camp burns 1 bundle of wood a day. Water comes from melted snow.' : 'Water comes from streams on shore.') + '</p>' +
      '<div class="acts"><button id="a-w1">Wait 1 day</button><button id="a-w10">Wait 10 days ▶▶</button></div>';
  } else {
    h += '<span class="lbl" id="ls">⛵ Sails</span><div class="seg" role="group" aria-labelledby="ls">' + Object.keys(SAIL).map(function (k) { return '<button id="sl-' + k + '" data-sl="' + k + '" aria-pressed="' + (S.sail === k) + '">' + SAIL[k].n + '</button>'; }).join('') + '</div>' +
      '<div class="acts">' + (S.mode === 'hist' ? '<button id="a-s1">Sail 1 day</button><button id="a-s7">Sail on ▶▶</button>' : '<button id="a-s1">Sail 1 day</button><button id="a-s3">Sail 3 days ▶▶</button>') +
      '<button class="g" id="a-fish">🎣 Fish (1 day)</button>' + (S.mode === 'hist' && ['coast', 'river', 'strait'].indexOf(leg().wind) >= 0 ? '<button class="g" id="a-shore">🏕️ Go ashore (1 day)</button>' : '') + '<button class="g" id="a-rep">🔨 Repair (1 day)</button>' +
      (S.mode === 'nav' && nearPort() ? '<button id="a-port">⚓ Stop at ' + esc(NAV.PORTS[nearPort()].s) + '</button>' : '') + '</div>';
    if (S.mode === 'hist') h += '<p class="mut" style="margin:6px 0 0;font-size:14px">Sail on keeps going for up to a week, and stops when something happens.</p>';
  }
  h += '<div class="row" style="margin-top:10px"><button class="g sm" id="a-quit">Save and leave</button></div></div>';
  h += '<div class="card"><h3>📓 Captain\'s log</h3><ul class="log">' + S.log.slice(0, 14).map(function (l) { return '<li class="' + (l.c === 'bad' ? 'bad' : l.c === 'warn' ? 'warn' : l.c === 'good' ? 'ok' : '') + '"><b>Day ' + l.d + ':</b> ' + esc(l.t) + '</li>'; }).join('') + '</ul></div>';
  $('side').innerHTML = h;
  /* wire up */
  document.querySelectorAll('[data-rf]').forEach(function (b) { b.onclick = function () { S.rf = b.dataset.rf; side(); persist(); }; });
  document.querySelectorAll('[data-rw]').forEach(function (b) { b.onclick = function () { S.rw = b.dataset.rw; side(); persist(); }; });
  document.querySelectorAll('[data-sl]').forEach(function (b) { b.onclick = function () { S.sail = b.dataset.sl; side(); persist(); }; });
  document.querySelectorAll('[data-pl]').forEach(function (b) { b.onclick = function () { S.plan = b.dataset.pl; side(); persist(); }; });
  document.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { S.heading = b.dataset.h; side(); persist(); }; });
  var on = function (id, f) { var e = $(id); if (e) e.onclick = f; };
  on('a-s1', function () { turn('sail', 1); }); on('a-s7', function () { turn('sail', 7); }); on('a-s3', function () { turn('sail', 3); });
  on('a-fish', function () { turn('fish', 1); }); on('a-shore', function () { turn('ashore', 1); }); on('a-rep', function () { turn('repair', 1); });
  on('a-w1', function () { turn('wait', 1); }); on('a-w10', function () { turn('wait', 10); });
  on('a-port', function () { var k = nearPort(); if (k) enterPort(k); });
  on('a-quit', function () { persist(); menu(); });
  if (foc && $(foc)) $(foc).focus({ preventScroll: true });
}

/* ---------- finishing ---------- */
function fail(why) {
  if (S.over) return true;
  S.over = true; S.fail = why; clearSave();
  var t = { crew: 'Too few sailors are left alive to sail the ' + (S.ships > 1 ? 'ships' : 'ship') + '.', wreck: 'Your ship broke apart in the waves.', mutiny: 'The crew took over the ' + (S.ships > 1 ? 'fleet' : 'ship') + ' and turned for home.' }[why];
  log('🛑 The voyage has failed. ' + t, 'bad');
  closeModal(); draw(); bar();
  setTimeout(function () { end(false, t); }, 30);
  return true;
}
function finish(ok) { if (S.over) return; S.over = true; clearSave(); draw(); bar(); end(ok, ''); }
function realDays() { return VY.legs.reduce(function (a, l) { return a + l.days + (((l.port || l.land) || {}).wait || 0); }, 0); }
function end(ok, why) {
  var p = prog(), done = $('done');
  S.qR = 0; S.qN = 0;
  var keep = S.mode === 'hist' ? KEEP[VY.id] : null, kept = S.crew / S.crew0;
  var s1 = ok ? 1 : 0, s2 = ok && (S.mode === 'hist' ? kept >= keep[0] : (S.lost === 0 && S.health >= 60)) ? 1 : 0;
  S.stars = s1 + s2;
  GS.run(title() + ': ' + (ok ? 'finished' : 'failed') + ' on day ' + S.day + ', ' + S.crew + ' of ' + S.crew0 + ' sailors');
  $('side').innerHTML = '<div class="card"><h3>' + (ok ? '🏁 Voyage complete' : '🛑 Voyage over') + '</h3><p style="margin:0">' + (ok ? 'See how you did below the map.' : esc(why)) + '</p></div>';
  var h = '<div class="card" style="margin-top:14px"><h2>' + (ok ? '🏁 ' + (S.mode === 'hist' ? 'You completed ' + esc(VY.name) + '!' : 'You reached ' + esc(NAV.PORTS[MI.to].s) + '!') : '🛑 The voyage failed') + '</h2>' +
    (ok ? '' : '<p class="msg bad">' + esc(why) + '</p>') + '<p id="stars" style="font-size:24px;margin:4px 0"></p>';
  if (S.mode === 'hist') {
    var real = KEEP[VY.id];
    h += '<table class="cmp"><thead><tr><th></th><th>Your voyage</th><th>The real voyage</th></tr></thead><tbody>' +
      '<tr><td>Days</td><td>' + S.day + (ok ? '' : ' (did not finish)') + '</td><td>about ' + realDays() + '</td></tr>' +
      '<tr><td>Sailors at the end</td><td>' + S.crew + ' of ' + S.crew0 + '</td><td>' + esc(real[1]) + '</td></tr>' +
      '<tr><td>Ships</td><td>' + S.ships + ' of ' + VY.shipN + '</td><td>' + esc(VY.ships) + '</td></tr></tbody></table>' +
      '<p style="margin:4px 0">⭐ Finish the voyage. ⭐ Keep at least ' + Math.round(real[0] * 100) + '% of your sailors (you kept ' + Math.round(kept * 100) + '%). ⭐ Answer 3 of 4 questions right.</p>';
    if (S.choices.length) h += '<h3 style="margin-top:10px">Your choices and history</h3><ul style="margin:4px 0;padding-left:20px">' + S.choices.map(function (c) { return '<li><b>' + esc(c.e) + ':</b> ' + esc(c.pick) + (c.real ? (c.hist ? ' <span class="ok">(the same as the real captain)</span>' : ' <span class="mut">(Real captain: ' + esc(c.real) + ')</span>') : '') + '</li>'; }).join('') + '</ul>';
  } else {
    h += '<table class="cmp"><tbody><tr><td>Days</td><td>' + S.day + ' (a good navigator takes about ' + MI.par + ')</td></tr><tr><td>Sailors</td><td>' + S.crew + ' of ' + S.crew0 + (S.lost ? ' (' + S.lost + ' lost)' : ' (no one lost)') + '</td></tr><tr><td>Crew health</td><td>' + Math.round(S.health) + '</td></tr><tr><td>Food and water left</td><td>' + Math.floor(daysOf('food')) + ' and ' + Math.floor(daysOf('water')) + ' days</td></tr></tbody></table>' +
      '<p style="margin:4px 0">⭐ Reach the port. ⭐ Lose no sailors and keep health at 60 or more. ⭐ Answer 3 of 4 navigator questions right.</p>';
  }
  h += '<div class="row" id="qrow" style="margin-top:10px"></div></div>';
  if (S.mode === 'hist') h += '<div class="card" style="margin-top:14px"><h3>📜 What really happened</h3><ul class="real">' + VY.real.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
  else h += '<div class="card" style="margin-top:14px"><h3>🌬️ How real sailors did it</h3><p style="margin:0">' + esc(MI.tip) + '</p></div>';
  h += '<div class="card" style="margin-top:14px"><h3>📓 Captain\'s journal</h3>' +
    '<label for="j1"><b>1.</b> ' + (S.mode === 'hist' ? 'How did your rationing choices change what happened to your crew? Use evidence from your voyage.' : 'Describe your route. How did the winds and currents help you or slow you down?') + '</label><textarea id="j1"></textarea>' +
    '<label for="j2"><b>2.</b> ' + (S.mode === 'hist' ? 'How did this voyage affect the Native people who already lived where the explorers landed?' : 'What would you pack or ration differently next time? Why?') + '</label><textarea id="j2"></textarea>' +
    '<div class="row" style="margin-top:8px"><button id="jsave">Save my journal</button><span id="jmsg" class="mut" aria-live="polite"></span></div></div>' +
    '<div class="row" style="margin-top:14px"><button id="again">Try this voyage again</button><button class="g" id="other">Pick another voyage</button></div>';
  done.innerHTML = h; show('done'); done.classList.remove('hide');
  function stars() { $('stars').innerHTML = '<span aria-label="' + S.stars + ' of 3 stars">' + '★'.repeat(S.stars) + '☆'.repeat(3 - S.stars) + '</span>'; }
  function saveStars() {
    var p2 = prog(), k = S.mode, o = (p2[k] = p2[k] || {}), r = o[S.id] || { stars: 0 };
    r.stars = Math.max(r.stars, S.stars); if (ok && S.mode === 'nav') r.days = r.days ? Math.min(r.days, S.day) : S.day;
    o[S.id] = r; saveProg(p2);
  }
  stars(); saveStars();
  if (S.mode === 'hist') {
    $('qrow').innerHTML = '<button id="qgo">Answer 4 questions about this voyage →</button>';
    $('qgo').onclick = function () { quiz(VY.qs.slice(), 0, function () { if (S.qR >= 3) S.stars = Math.min(3, S.stars + 1); stars(); saveStars(); $('qrow').innerHTML = '<p style="margin:0">Questions: <b>' + S.qR + ' of ' + S.qN + '</b> right.</p>'; GS.run(title() + ': questions ' + S.qR + '/' + S.qN); }); };
  } else {
    var right = S.navRight || 0;
    var finishChecks = function () { if (right >= 3) S.stars = Math.min(3, S.stars + 1); stars(); saveStars(); $('qrow').innerHTML = '<p style="margin:0">Navigator questions: <b>' + right + ' of 4</b> right.</p>'; };
    if (S.checks < 4) {
      $('qrow').innerHTML = '<button id="qgo">Answer ' + (4 - S.checks) + ' more navigator question' + (4 - S.checks > 1 ? 's' : '') + ' →</button>';
      $('qgo').onclick = function () { var left = 4 - S.checks; (function nx(i) { if (i >= left) { right = S.navRight || 0; finishChecks(); return; } navCheckEnd(function () { nx(i + 1); }); })(0); };
    } else finishChecks();
  }
  $('jsave').onclick = function () { if (!$('j1').value.trim() && !$('j2').value.trim()) { $('jmsg').textContent = 'Write an answer first.'; return; } GS.run(title() + ': journal'); $('jmsg').textContent = GS.student() ? '✅ Saved.' : 'Saved on this page. Sign in so Mr. Walker can see it.'; };
  $('again').onclick = function () { S.mode === 'hist' ? startHist(S.id) : startNav(S.id); };
  $('other').onclick = menu;
  done.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
}
function navCheckEnd(next) { navCheck(next); }
function quiz(qs, i, done) {
  if (i >= qs.length) { done(); return; }
  ask(qs[i], '📜 Question ' + (i + 1) + ' of ' + qs.length, function () { quiz(qs, i + 1, done); });
}
function ask(q, label, cb) {
  var opts = [q.a].concat(q.w).sort(function () { return R() - 0.5; });
  modal('<p class="mut" style="margin:0">' + esc(label) + '</p><h2 id="boxh" style="font-size:21px">' + esc(q.q) + '</h2><div class="qopts">' + opts.map(function (o, j) { return '<button data-j="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div><div id="qfb" aria-live="polite"></div>', function () {
    var bs = [].slice.call(document.querySelectorAll('.qopts button')); bs[0].focus();
    bs.forEach(function (b) {
      b.onclick = function () {
        var o = opts[+b.dataset.j], ok = o === q.a;
        bs.forEach(function (x) { x.disabled = true; if (opts[+x.dataset.j] === q.a) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
        GS.answer(q.s, ok); S.qN++; if (ok) S.qR++;
        if (label.indexOf('Navigator') >= 0 && ok) S.navRight = (S.navRight || 0) + 1;
        var f = ok ? '<p class="ok"><b>✅ Right!</b> ' + esc(q.why) + '</p>' : (window.MWExplain && MWExplain.wrong ? '<p class="bad"><b>❌ Not quite.</b></p>' + MWExplain.wrong({ q: q.q, answer: q.a, wrong: o, why: q.why, std: q.s, area: 'ss', from: "Explorer's Voyage" }) : '<p class="bad"><b>❌ Not quite.</b> The answer is: ' + esc(q.a) + '. ' + esc(q.why) + '</p>');
        $('qfb').innerHTML = f + '<div class="row"><button id="qc">Continue</button></div>';
        $('qc').onclick = function () { closeModal(); cb(ok); }; $('qc').focus();
      };
    });
  });
}
function journal() {
  if (!S) return '';
  var a = $('j1'), b = $('j2');
  var t = title() + '. Day ' + S.day + '. Sailors: ' + S.crew + ' of ' + S.crew0 + '. Rations: food ' + S.rf + ', water ' + S.rw + '.' + (S.choices && S.choices.length ? ' Choices: ' + S.choices.map(function (c) { return c.e + ' → ' + c.pick; }).join('; ') : '');
  if (a && a.value.trim()) t += '\nJournal 1: ' + a.value.trim(); if (b && b.value.trim()) t += '\nJournal 2: ' + b.value.trim();
  return t;
}

/* ---------- modal ---------- */
var lastFocus = null;
function modal(h, after) { lastFocus = document.activeElement; $('box').innerHTML = h; $('ov').classList.remove('hide'); $('box').scrollTop = 0; if (after) after(); }
function closeModal() { $('ov').classList.add('hide'); $('box').innerHTML = ''; }
document.addEventListener('keydown', function (e) {
  if (e.key === 'Tab' && !$('ov').classList.contains('hide')) {
    var f = [].slice.call($('box').querySelectorAll('button:not(:disabled),textarea,a[href]')); if (!f.length) return;
    var i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
});
window.EV_DEBUG = { get S() { return S; }, inLand: inLand, wind: function () { return todayWind(); }, speedFor: speedFor, DIRS: DIRS, resume: function (o) { closeModal(); resume(o); } };
if (window.WLGfx) WLGfx.onChange(function () { if (S) draw(); });
var rt = null; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (S) draw(); }, 200); });
menu();
})();

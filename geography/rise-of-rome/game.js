/* Rise of Rome · Walker Labs. Lead Rome from one small city in 509 BCE to an empire in 117 CE. */
(function () {
'use strict';
var D = window.ROME, MP = window.ROME_MAP, R = D.R, TER = D.TER;
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var KS = 'mwRiseOfRomeSave', KP = 'mwRiseOfRome';
var TURNS = D.TURNS.length;
var DIFF = {
  easy: { n: 'Citizen', i: '🙂', coin: 25, def: -1, goal: 7, pop: 400, leg: 3, hold: 3, revolt: .05, txt: 'Enemies are weaker and you start with more gold. Goal: 7 provinces.' },
  normal: { n: 'Senator', i: '🏛️', coin: 15, def: 0, goal: 10, pop: 600, leg: 2, hold: 4, revolt: .1, txt: 'The usual challenge. Goal: 10 provinces.' },
  hard: { n: 'Consul', i: '🦅', coin: 12, def: 1, goal: 13, pop: 800, leg: 3, hold: 5, revolt: .15, txt: 'Enemies are stronger and gold is short. Goal: 13 provinces.' }
};
var COST = { road: 4, port: 6, farm: 5, fort: 5, aq: 10, forum: 8, coloss: 15, fleet: 10, legion: 6 };
var BLD = {
  road: ['🛣️', 'Road', 'Links this province to Rome by land (if the provinces between are linked too). Linked provinces pay full taxes and do not rebel. Your armies also march better from here.'],
  port: ['⚓', 'Port', 'A harbor. Links this province to Rome by sea if Rome has a port too, earns 1 more gold each turn from trade, and lets your fleet sail from here.'],
  farm: ['🌾', 'Farms', 'Grows 2 more grain each turn to feed Rome.'],
  fort: ['🏰', 'Fort', 'Walls and a camp. Stops raids on this province.']
};
var RAID = { gaul: 'Germanic tribes', raetia: 'Germanic tribes', pannonia: 'Dacian raiders', moesia: 'Dacian raiders', syria: 'Parthian riders', asia: 'Parthian riders', britain: 'Caledonian tribes', numidia: 'desert nomads', maur: 'desert nomads', cyrene: 'desert nomads', egypt: 'desert nomads' };
var RAIDER = { gaul: 'germ', raetia: 'germ', pannonia: 'dacia', moesia: 'dacia' };
var WILD = { sahara: 'The Sahara is the biggest hot desert in the world. It was too dry to farm, so Rome\'s African provinces stayed on the green coast.',
  arabia: 'Arabia is mostly desert. Its traders brought incense and spices to Rome\'s cities in Syria and Egypt.',
  parthia: 'The Parthian Empire was Rome\'s great rival in the east, beyond the Euphrates River. Its horse archers beat Roman armies more than once.',
  armenia: 'Armenia is a mountain kingdom between Rome and Parthia. The two empires fought over it for hundreds of years.',
  sarmatia: 'The wide grasslands north of the Black Sea, called the steppe, were home to riders who moved with their herds.',
  nordic: 'Northern Europe was cold forest and coast, far beyond Rome\'s river borders on the Rhine and the Danube.',
  caled: 'Caledonia is today\'s Scotland. Rome never held it for long and built Hadrian\'s Wall to keep its tribes out.',
  hibernia: 'Hibernia is today\'s Ireland. Rome never tried to conquer it.' };
var ROMEXY = [(12.48 - MP.lon0) * MP.c * MP.k, (MP.lat1 - 41.9) * MP.k];
var LPOS = { latium: [422, 376], etruria: [400, 328], samnium: [476, 374], magna: [505, 416], sicily: [452, 470], sardinia: [366, 416], cisalp: [372, 290], raetia: [358, 228], narb: [272, 322], illyria: [548, 340], maced: [598, 386], greece: [578, 440], moesia: [666, 336], africa: [425, 585], hispe: [168, 390], cyrene: [600, 640] };
var ZOOM = { all: [0, 0, MP.W, MP.H], italy: [300, 235, 270, 265], west: [0, 60, 520, 640], east: [440, 150, 541, 642] };
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var S = null, zoom = 'all';
var GS = window.MWGame ? MWGame({ name: 'Rise of Rome', key: 'rome', area: 'ss', site: 'Social Studies Lab',
  where: function () { return S ? D.TURNS[S.turn].y + ' (turn ' + (S.turn + 1) + ' of ' + TURNS + ')' : 'Menu'; } }) : { answer: function () {}, run: function () {}, box: function () {}, student: function () { return null; } };
GS.box($('save'));

function rnd(n) { return Math.floor(Math.random() * n); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function say(t) { $('live').textContent = ''; setTimeout(function () { $('live').textContent = t; }, 30); }
function prog() { try { return JSON.parse(localStorage.getItem(KP) || '{}'); } catch (e) { return {}; } }
function saveProg(p) { try { localStorage.setItem(KP, JSON.stringify(p)); } catch (e) {} }
function persist() { try { if (S && !S.over) localStorage.setItem(KS, JSON.stringify(S)); } catch (e) {} }
function clearSave() { try { localStorage.removeItem(KS); } catch (e) {} }
function loadSave() { try { var s = JSON.parse(localStorage.getItem(KS) || 'null'); return s && s.v === 1 ? s : null; } catch (e) { return null; } }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmtPop(k) { return (k * 1000).toLocaleString('en-US'); }
function nm(id) { return MP.regions[id].n; }
function dif() { return DIFF[S.diff]; }
function yr() { return D.TURNS[S.turn].y; }
function log(t) { S.log.unshift('<b>' + yr() + ':</b> ' + t); if (S.log.length > 40) S.log.length = 40; }

/* ---------- rules ---------- */
function owns(id) { return !!S.own[id]; }
function provinces() { return Object.keys(S.own).filter(function (k) { return k !== 'latium'; }); }
function hasB(id, b) { return !!(S.own[id] && S.own[id][b]); }
function linked() {
  var ok = { latium: 1 }, q = ['latium'];
  while (q.length) { var c = q.shift(); (D.ADJ[c] || []).forEach(function (n) { if (!ok[n] && owns(n) && hasB(n, 'road')) { ok[n] = 1; q.push(n); } }); }
  if (hasB('latium', 'port')) provinces().forEach(function (id) { if (hasB(id, 'port')) ok[id] = 1; });
  /* a port-linked province lets its road neighbors link too */
  var again = true;
  while (again) { again = false; Object.keys(ok).forEach(function (c) { (D.ADJ[c] || []).forEach(function (n) { if (!ok[n] && owns(n) && hasB(n, 'road')) { ok[n] = 1; again = true; } }); }); }
  return ok;
}
function waterCap() { return 50 + 150 * S.aq; }
function grainNeed() { return Math.ceil(S.pop / 40); }
function maxLeg() { return 3 + Math.floor(provinces().length / 2) + Math.floor(S.pop / 150) + (S.marius ? 3 : 0); }
function freeLeg() { return S.leg - S.used; }
function actionsMax() { var a = 3 + (S.empire === true ? 1 : 0); if (S.sup <= 0) return 1; if (S.sup < 30) a--; return a; }
function yields() {
  var L = linked(), c = 4 + Math.floor(S.pop / 40), g = R.latium.g + (hasB('latium', 'farm') ? 2 : 0), rows = [];
  if (hasB('latium', 'port')) c += 1;
  provinces().forEach(function (id) {
    var r = R[id], cc = r.c + (hasB(id, 'port') ? 1 : 0), gg = r.g + (hasB(id, 'farm') ? 2 : 0);
    if (!L[id]) { cc = Math.floor(cc / 2); gg = Math.floor(gg / 2); }
    c += cc; g += gg; rows.push([id, cc, gg, !!L[id]]);
  });
  return { c: c, g: g, rows: rows, up: S.leg };
}
/* how can Rome attack this region? best option or a reason why not */
function route(id) {
  if (!R[id] || owns(id)) return null;
  var best = null;
  function consider(o) { if (!best || o.mod > best.mod) best = o; }
  (D.ADJ[id] || []).forEach(function (n) { if (!owns(n)) return; var strait = R[id].strait === n || R[n].strait === id, alps = D.ALPS.some(function (p) { return (p[0] === n && p[1] === id) || (p[1] === n && p[0] === id); });
    var mod = (n === 'latium' || hasB(n, 'road') ? 1 : 0) + (alps && !hasB(n, 'road') ? -1 : 0);
    consider({ from: n, how: strait ? 'strait' : 'land', alps: alps, mod: mod }); });
  if (S.fleet) {
    var ports = Object.keys(S.own).filter(function (k) { return hasB(k, 'port'); });
    var canSea = R[id].sea ? ports.filter(function (k) { return R[k].sea; }) : [];
    var canOcean = R[id].ocean ? ports.filter(function (k) { return R[k].ocean; }) : [];
    var from = canSea[0] || canOcean[0];
    if (from) consider({ from: from, how: 'sea', alps: false, mod: -1 });
  }
  return best;
}
function reason(id) {
  if (R[id].sea || R[id].ocean) {
    var hasSeaPort = Object.keys(S.own).some(function (k) { return hasB(k, 'port') && ((R[id].sea && R[k].sea) || (R[id].ocean && R[k].ocean)); });
    if (!S.fleet && !hasSeaPort) return 'Rome can\'t reach it yet. Take a neighbor first, or build a port and a fleet to sail there.';
    if (!S.fleet) return 'Rome can\'t reach it yet. Take a neighbor first, or build a fleet (in Rome) to sail there.';
    if (R[id].ocean && !R[id].sea) return 'Rome can\'t reach it yet. Take a neighbor first, or build a port on the Atlantic coast (Gaul, Western Hispania or Mauretania) so your fleet can sail there.';
    return 'Rome can\'t reach it yet. Take a neighbor first, or build a port in a province on the Mediterranean.';
  }
  return 'Rome can\'t reach it yet. It has no coast, so you must take a neighboring province first.';
}
function defOf(id) { return R[id].d + dif().def + (S.dmod[id] || 0); }
function attack(id, n) {
  var rt = route(id); if (!rt) return null;
  var r = R[id], atk = n + rt.mod + TER[r.t][2] + (S.bonus[id] || 0) + (S.bonusAll || 0), def = defOf(id);
  return { rt: rt, atk: atk, def: def, ch: clamp(.5 + .13 * (atk - def), .05, .95) };
}
function chanceWords(ch) { var t = Math.round(ch * 10); return 'about ' + t + ' in 10' + (t >= 8 ? ' (good odds)' : t >= 5 ? ' (fair odds)' : t >= 3 ? ' (risky)' : ' (very risky)'); }

/* ---------- new game / saves ---------- */
function newGame(diff) {
  S = { v: 1, diff: diff, turn: 0, coin: DIFF[diff].coin, grain: 8, pop: 30, sup: 60, leg: DIFF[diff].leg, used: 0, act: 3, aq: 0, forum: 0, coloss: 0, fleet: 0,
    own: { latium: { t: 0 } }, asked: [], n: 0, right: 0, senate: 0, empire: null, marius: 0, freeRoad: 0, fleetHalf: 0, dmod: {}, bonus: {}, bonusAll: 0,
    log: [], atlas: [], hist: [], starve: 0, sel: 'latium', phase: 'event', lost: [] };
  clearSave(); setZoom('italy'); startTurn();
}
function startTurn() {
  S.used = 0; S.senate = 0; S.bonus = {}; S.bonusAll = 0; S.fleetHalf = 0; S.dmod = S.dmod || {};
  if (S.turn !== 4) S.dmod.magna = 0;
  S.act = actionsMax(); S.phase = 'event'; $('toast').classList.add('hide');
  persist(); show('game'); render(); runEvent();
}

/* ---------- map ---------- */
var map = null;
function drawMap() {
  map = $('map'); map.setAttribute('viewBox', ZOOM[zoom].join(' '));
  var h = '<path class="land" d="' + MP.land + '"/><path class="lake" d="' + MP.lakes + '"/><g id="g-reg">';
  Object.keys(MP.regions).forEach(function (id) {
    var r = MP.regions[id], play = !!R[id];
    h += '<path class="reg ' + (play ? '' : 'wild') + '" data-id="' + id + '" d="' + r.d + '" tabindex="' + (play || WILD[id] ? 0 : -1) + '" role="button" aria-label="' + esc(r.n) + '"/>';
  });
  h += '</g><g id="g-riv">';
  MP.rivers.forEach(function (rv) { h += '<path class="riv' + (rv.n === 'Tiber' ? ' tiber' : '') + '" d="' + rv.d + '"><title>' + esc(rv.n) + ' River</title></path>'; });
  h += '</g><g id="g-lbl" aria-hidden="true"></g><g id="g-road"></g><g id="g-top"></g>';
  map.innerHTML = h;
  if (window.WLMapArt) WLMapArt.apply(map, { W: MP.W, H: MP.H, lat: function (y) { return MP.lat1 - y / MP.k; }, lon: function (x) { return MP.lon0 + x / (MP.c * MP.k); }, land: 'path.land', water: 'path.lake', res: 1100, pad: 120, shallow: 5, nonScaling: true });
  map.querySelectorAll('.reg').forEach(function (p) {
    var id = p.getAttribute('data-id');
    p.addEventListener('click', function () { select(id); });
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(id); } });
  });
}
function zf() { var w = map && map.clientWidth ? map.clientWidth : 700, z = Math.max(.3, ZOOM[zoom][2] / MP.W); return z * (z < .5 ? 1.5 : 1) * clamp(680 / w, 1, 1.9); }
function drawLabels() {
  var f = zf(), h = '';
  function tx(cls, x, y, size, txt, rot) { var fs = (size * f).toFixed(1); return '<text class="ml ' + cls + '" x="' + x + '" y="' + y + '" font-size="' + fs + '" style="stroke-width:' + (fs * .22).toFixed(2) + 'px" text-anchor="middle"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '>' + esc(txt) + '</text>'; }
  var pk = 6 * Math.max(f, .45);
  D.PEAKS.forEach(function (p) { h += '<path class="peak" d="M' + (p[0] - pk) + ' ' + (p[1] + pk * .7) + 'L' + p[0] + ' ' + (p[1] - pk) + 'L' + (p[0] + pk) + ' ' + (p[1] + pk * .7) + '"/>'; });
  D.LABELS.forEach(function (l) { if (l[4]) h += tx(l[3], l[1], l[2], l[4] * 1.15, l[0], l[5]); });
  [['Tiber', 402, 352, 9], ['Po', 388, 276, 9], ['Rhône', 296, 272, 9, 75], ['Rhine', 330, 180, 10, 70], ['Danube', 600, 300, 10], ['Nile', 748, 700, 11, 80], ['Ebro', 196, 372, 9, -30], ['Euphrates', 918, 440, 10, 60]].forEach(function (l) { h += tx('riv', l[1], l[2], l[3] * 1.15, l[0] + ' R.', l[4]); });
  $('g-lbl').innerHTML = h;
}
function cxy(id) { if (id === 'latium') return ROMEXY; var p = LPOS[id]; if (p) return p; var r = MP.regions[id]; return [r.x, r.y]; }
function paintMap() {
  if (!map) drawMap();
  var L = linked(), sel = S.sel;
  map.querySelectorAll('.reg').forEach(function (p) {
    var id = p.getAttribute('data-id'), c = 'reg';
    if (!R[id]) c += ' wild';
    else if (owns(id)) c += ' own' + (L[id] ? '' : ' unl');
    else if (route(id)) c += ' tgt';
    if (id === sel) c += ' sel';
    p.setAttribute('class', c);
    var st = !R[id] ? '' : owns(id) ? (id === 'latium' ? ', Rome' : ', your province' + (L[id] ? '' : ', not linked to Rome')) : route(id) ? ', you can attack it' : '';
    p.setAttribute('aria-label', nm(id) + st);
  });
  /* roads: owned neighbors where both ends are linked by road, plus sea lanes from Rome's port */
  var rh = '';
  Object.keys(S.own).forEach(function (a) {
    (D.ADJ[a] || []).forEach(function (b) { if (a < b && owns(b) && (a === 'latium' || hasB(a, 'road')) && (b === 'latium' || hasB(b, 'road'))) { var p = cxy(a), q = cxy(b); rh += '<path class="road" d="M' + p[0] + ' ' + p[1] + 'L' + q[0] + ' ' + q[1] + '"/>'; } });
  });
  if (hasB('latium', 'port')) provinces().forEach(function (id) { if (hasB(id, 'port')) { var p = [ROMEXY[0] - 8, ROMEXY[1] + 6], q = cxy(id), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2 + 30; rh += '<path class="lane" d="M' + p[0] + ' ' + p[1] + 'Q' + mx + ' ' + my + ' ' + q[0] + ' ' + q[1] + '"/>'; } });
  $('g-road').innerHTML = rh;
  var th = '';
  Object.keys(R).forEach(function (id) {
    var p = cxy(id), own = owns(id), small = LPOS[id] && p[0] > 330 && p[0] < 560 && p[1] > 250 && p[1] < 480, f = zf(), fs = +((small ? 11 : 15) * f).toFixed(1), sw = 'style="stroke-width:' + (fs * .24).toFixed(2) + 'px" ';
    if (id === 'latium') {
      var rr = 6 * Math.max(f, .4); th += '<g class="rome"><circle cx="' + ROMEXY[0] + '" cy="' + ROMEXY[1] + '" r="' + rr.toFixed(1) + '"/><text x="' + (ROMEXY[0] - rr * 1.5).toFixed(1) + '" y="' + (ROMEXY[1] + rr * .5).toFixed(1) + '" text-anchor="end" class="rn" ' + sw + 'font-size="' + (fs * 1.1).toFixed(1) + '">ROMA</text></g>';
      return;
    }
    var lab = R[id].lab, icons = '';
    if (own) ['road', 'port', 'farm', 'fort'].forEach(function (b) { if (hasB(id, b)) icons += BLD[b][0]; });
    if (own && !L[id]) icons = '⚠️' + icons;
    if (!own && route(id)) icons = '⚔️';
    th += '<text ' + sw + 'class="rl' + (own ? ' o' : '') + '" x="' + p[0] + '" y="' + p[1] + '" font-size="' + fs + '" text-anchor="middle">' + esc(lab) + '</text>';
    if (icons) th += '<text class="ri" x="' + p[0] + '" y="' + (p[1] + fs * 1.1).toFixed(1) + '" font-size="' + (fs * .9).toFixed(1) + '" text-anchor="middle">' + icons + '</text>';
  });
  $('g-top').innerHTML = th;
  drawLabels();
}
function setZoom(z) {
  zoom = z; if (map) { map.setAttribute('viewBox', ZOOM[z].join(' ')); if (S) paintMap(); }
  document.querySelectorAll('#zoom button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-z') === z ? 'true' : 'false'); });
}

/* ---------- side panel ---------- */
function pill(i, t, cls, tip) { return '<span class="pill ' + (cls || '') + '" title="' + esc(tip || '') + '">' + i + ' ' + t + '</span>'; }
function renderBar() {
  var y = yields(), need = grainNeed(), wc = waterCap();
  $('bar').innerHTML = '<span class="pill yr">📜 ' + yr() + ' · turn ' + (S.turn + 1) + ' of ' + TURNS + '</span>' +
    pill('🪙', S.coin + ' gold', S.coin < 4 ? 'low' : '', 'Gold (denarii). You earn about ' + (y.c - y.up) + ' a turn after paying your legions.') +
    pill('🌾', S.grain + ' grain', S.grain < need ? 'low' : '', 'Rome eats ' + need + ' grain a turn. Your lands grow ' + y.g + '.') +
    pill('👥', fmtPop(S.pop) + ' in Rome', '', 'People in the city of Rome') +
    pill('💧', 'water for ' + fmtPop(wc), S.pop >= wc ? 'low' : '', 'How many people Rome\'s water supply can serve. Aqueducts add more.') +
    pill('🏛️', 'support ' + S.sup, S.sup < 30 ? 'low' : '', 'How happy the people and Senate are. Below 30 you get one less action.') +
    pill('🛡️', freeLeg() + ' of ' + S.leg + ' legions ready', '', 'Each legion can fight once a turn.') +
    (S.fleet ? pill('⛵', 'fleet', '', 'Rome has a fleet and can sail to any coast with a port to sail from.') : '') +
    pill('🗺️', provinces().length + ' province' + (provinces().length === 1 ? '' : 's'), '', 'Goal: ' + dif().goal);
}
function actDots() { var s = ''; for (var i = 0; i < actionsMax(); i++) s += '<span class="dot' + (i < S.act ? ' on' : '') + '" aria-hidden="true"></span>'; return '<span class="dots">' + s + '</span><span class="sr">' + S.act + ' actions left</span>'; }
function btn(id, label, cost, dis, extra) {
  return '<button class="' + (extra || '') + '" data-a="' + id + '"' + (dis ? ' disabled title="' + esc(dis) + '"' : '') + '>' + label + (cost != null ? ' <span class="cost">' + (cost ? cost + ' 🪙' : 'free') + '</span>' : '') + '</button>';
}
function why(cost) { if (S.phase !== 'act') return 'Finish the event first'; if (S.act < 1) return 'No actions left this turn'; if (cost && S.coin < cost) return 'Not enough gold'; return ''; }
function regionCard(id) {
  var mr = MP.regions[id];
  if (!R[id]) return '<div class="card"><h3>' + esc(mr.n) + '</h3><p>' + esc(WILD[id] || '') + '</p><p class="mut">Outside what Rome could conquer in this game.</p></div>';
  var r = R[id], te = TER[r.t], h = '<div class="card reg-card"><h3>' + (id === 'latium' ? '🏛️ Rome and Latium' : esc(mr.n)) + '</h3>';
  if (owns(id)) {
    var L = linked(), y = yields(), row = y.rows.filter(function (x) { return x[0] === id; })[0];
    if (id === 'latium') {
      var wc = waterCap(), need = grainNeed();
      h += '<p>The city of Rome, on the Tiber River. <b>' + fmtPop(S.pop) + '</b> people live here.</p>';
      h += '<div class="bal"><span>💧 Water</span><div class="meter" style="--c:#2f6fde"><i style="width:' + clamp(100 * S.pop / wc, 2, 100) + '%"></i></div><span>' + fmtPop(S.pop) + ' of ' + fmtPop(wc) + '</span>';
      h += '<span>🌾 Grain</span><div class="meter" style="--c:#c98a1a"><i style="width:' + clamp(100 * S.grain / Math.max(1, need * 3), 2, 100) + '%"></i></div><span>' + S.grain + ' stored, eats ' + need + '</span></div>';
      if (S.pop >= wc) h += '<p class="msg bad">Rome is out of water for new people. Build an aqueduct so it can keep growing.</p>';
      h += '<p class="mut small">' + S.aq + ' aqueduct' + (S.aq === 1 ? '' : 's') + (S.forum ? ' · Forum' : '') + (S.coloss ? ' · Colosseum' : '') + (hasB('latium', 'port') ? ' · Port of Ostia' : '') + '</p>';
      h += '<div class="acts">';
      h += btn('aq', '💧 Build an aqueduct', COST.aq, why(COST.aq));
      h += S.forum ? '' : btn('forum', '🏛️ Build the Forum', COST.forum, why(COST.forum));
      h += S.coloss || S.turn < 12 ? '' : btn('coloss', '🏟️ Build the Colosseum', COST.coloss, why(COST.coloss));
      h += hasB('latium', 'port') ? '' : btn('b-port', '⚓ Build a port at Ostia', COST.port, why(COST.port));
      h += hasB('latium', 'farm') ? '' : btn('b-farm', '🌾 Farms in Latium', COST.farm, why(COST.farm));
      h += hasB('latium', 'fort') ? '' : btn('b-fort', '🏰 City walls', COST.fort, why(COST.fort));
      h += '</div><h4>Army and navy</h4><p class="small">' + S.leg + ' legions (room for ' + maxLeg() + '). Each legion costs 1 gold a turn.</p><div class="acts">';
      var room = maxLeg() - S.leg;
      h += btn('leg1', '🛡️ Recruit 1 legion', COST.legion, room < 1 ? 'Rome needs more people or provinces for more legions' : why(COST.legion));
      h += btn('leg2', '🛡️🛡️ Recruit 2 legions', COST.legion * 2, room < 2 ? 'Not enough room for 2 more legions' : why(COST.legion * 2));
      var fc = S.fleetHalf ? COST.fleet / 2 : COST.fleet;
      h += S.fleet ? '' : btn('fleet', '⛵ Build a fleet', fc, !Object.keys(S.own).some(function (k) { return hasB(k, 'port'); }) ? 'Build a port first' : why(fc));
      h += '</div>';
    } else {
      h += '<p>' + te[0] + ' ' + te[1] + ' · once home to the ' + esc(r.p) + '. Known for ' + esc(r.res) + '.</p>';
      h += '<p>Each turn: <b>' + row[1] + ' 🪙</b> and <b>' + row[2] + ' 🌾</b>' + (L[id] ? ' <span class="ok">· linked to Rome</span>' : '') + '</p>';
      if (!L[id]) h += '<p class="msg bad">⚠️ Not linked to Rome. It pays only half and may rebel. Build a road here (and in the provinces between), or ports here and at Ostia.</p>';
      h += '<div class="acts">';
      ['road', 'port', 'farm', 'fort'].forEach(function (b) {
        if (hasB(id, b)) return;
        if (b === 'port' && !r.sea && !r.ocean) return;
        var cost = b === 'road' && S.freeRoad ? 0 : COST[b];
        h += btn('b-' + b, BLD[b][0] + ' Build ' + (b === 'farm' ? 'farms' : 'a ' + BLD[b][1].toLowerCase()), cost, why(cost), 'b');
      });
      h += '</div><p class="small mut">Built: ' + (['road', 'port', 'farm', 'fort'].filter(function (b) { return hasB(id, b); }).map(function (b) { return BLD[b][0] + ' ' + BLD[b][1]; }).join(', ') || 'nothing yet') + '</p>';
      h += '<details class="how"><summary>What do buildings do?</summary><ul>' + ['road', 'port', 'farm', 'fort'].map(function (b) { return '<li>' + BLD[b][0] + ' <b>' + BLD[b][1] + ':</b> ' + BLD[b][2] + '</li>'; }).join('') + '</ul></details>';
    }
  } else {
    h += '<p>' + te[0] + ' ' + te[1] + ' · home of the ' + esc(r.p) + '. Known for ' + esc(r.res) + '.</p>';
    h += '<p class="small">Would pay <b>' + r.c + ' 🪙</b> and <b>' + r.g + ' 🌾</b> a turn (more with buildings).</p>';
    h += '<p>Defense: <span class="shields" aria-label="defense ' + defOf(id) + '">' + '🛡'.repeat(clamp(defOf(id), 1, 12)) + '</span> ' + defOf(id) + '</p>';
    var rt = route(id);
    if (!rt) h += '<p class="msg">' + reason(id) + '</p>';
    else {
      var n = clamp(S.send || 1, 1, Math.max(1, freeLeg())), a = attack(id, n);
      var how = rt.how === 'sea' ? '⛵ by sea from ' + nm(rt.from) + ' (landing from ships: −1)' : rt.how === 'strait' ? '🚣 across the narrow strait from ' + nm(rt.from) : '🚶 by land from ' + nm(rt.from);
      var notes = [];
      if (rt.how !== 'sea' && rt.mod > 0) notes.push('road or Rome behind you: +1');
      if (rt.alps && rt.mod < 0) notes.push('mountain passes with no road: −1');
      if (TER[r.t][2]) notes.push(TER[r.t][1].toLowerCase() + ': −1');
      if (S.bonus[id]) notes.push('Caesar\'s legions: +' + S.bonus[id]);
      if (S.bonusAll) notes.push('Trajan\'s legions: +' + S.bonusAll);
      h += '<div class="camp"><h4>⚔️ Campaign</h4><p class="small">March ' + how + '.</p>';
      if (freeLeg() < 1) h += '<p class="msg">All your legions have already fought this turn. Recruit more in Rome, or wait for next turn.</p>';
      else {
        h += '<div class="row"><span>Legions to send:</span><div class="ctl"><button class="sm g" data-a="send-" aria-label="Send fewer legions">−</button><output aria-live="polite">' + n + '</output><button class="sm g" data-a="send+" aria-label="Send more legions">+</button></div><span class="small mut">of ' + freeLeg() + ' ready</span></div>';
        h += '<p>Your strength <b>' + a.atk + '</b> vs their defense <b>' + a.def + '</b>. Chance to win: <b>' + chanceWords(a.ch) + '</b>.</p>' + (notes.length ? '<p class="small mut">' + notes.join(' · ') + '</p>' : '');
        h += '<div class="acts">' + btn('march', '⚔️ March on ' + esc(mr.n), null, why(0), 'go') + '</div>';
      }
      h += '</div>';
    }
  }
  return h + '</div>';
}
function goalsCard() {
  var p = provinces().length, g = dif().goal, pct = S.n ? Math.round(100 * S.right / S.n) : 0;
  return '<div class="card"><h3>🎯 Goals by 117 CE</h3><ul class="goals">' +
    '<li><span class="gi">🗺️</span> Rule ' + g + ' provinces <span class="chk">' + p + '/' + g + '</span></li>' +
    '<li><span class="gi">👥</span> Grow Rome to ' + fmtPop(dif().pop) + ' people, with support 50+ <span class="chk">' + fmtPop(S.pop) + '</span></li>' +
    '<li><span class="gi">📜</span> Get 75% of questions right <span class="chk">' + S.right + '/' + S.n + (S.n ? ' (' + pct + '%)' : '') + '</span></li></ul></div>';
}
function renderSide() {
  var h = '<div class="card turn"><div class="row sp"><div><h3>' + esc(D.TURNS[S.turn].t) + '</h3><p class="mut small">' + yr() + ' · turn ' + (S.turn + 1) + ' of ' + TURNS + '</p></div><div class="acts-left">' + actDots() + '</div></div>';
  h += '<p class="small">' + (S.phase === 'act' ? 'You have <b>' + S.act + '</b> action' + (S.act === 1 ? '' : 's') + ' left. Building, recruiting and each campaign use one action.' : 'Read the news to start your turn.') + '</p>';
  h += '<div class="acts">' + btn('senate', '📜 Speak in the Senate', null, S.phase !== 'act' ? 'Finish the event first' : S.senate ? 'The Senate meets once a turn' : '', 'g') + btn('end', S.turn + 1 >= TURNS ? '🏁 Finish the game' : '⏭️ End turn', null, S.phase !== 'act' ? 'Finish the event first' : '', 'go') + '</div>';
  h += '<p class="small mut">Speaking in the Senate is free and does not use an action. Answer a question to win support and gold.</p></div>';
  h += regionCard(S.sel);
  var tg = Object.keys(R).filter(function (id) { return !owns(id) && route(id); });
  h += '<div class="card"><h3>⚔️ Lands you can reach</h3>' + (tg.length ? '<div class="chips">' + tg.map(function (id) { return '<button class="chip" data-sel="' + id + '">' + esc(nm(id)) + ' <small>🛡' + defOf(id) + '</small></button>'; }).join('') + '</div>' : '<p class="small">None yet. Build roads, a port and a fleet to reach more lands.</p>') +
    '<h4>Your provinces</h4><div class="chips">' + Object.keys(S.own).map(function (id) { return '<button class="chip own" data-sel="' + id + '">' + esc(id === 'latium' ? 'Rome' : nm(id)) + '</button>'; }).join('') + '</div></div>';
  h += goalsCard();
  h += '<div class="card"><h3>📜 Rome\'s story</h3><ol class="log">' + (S.log.length ? S.log.map(function (l) { return '<li>' + l + '</li>'; }).join('') : '<li>Rome is a small city by the Tiber.</li>') + '</ol><div class="row"><button class="g sm" data-a="atlas">📖 Roman Atlas</button><button class="g sm" data-a="menu">☰ Menu</button></div></div>';
  $('side').innerHTML = h;
}
function render() { renderBar(); paintMap(); renderSide(); }
function select(id) {
  if (!S) return;
  S.sel = id; S.send = Math.max(1, Math.min(freeLeg(), S.send || 1));
  paintMap(); renderSide();
  say(nm(id) + (owns(id) ? ', yours' : route(id) ? ', you can attack it' : ''));
  if (innerWidth < 900) { var c = document.querySelector('.reg-card'); if (c && c.scrollIntoView) c.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' }); }
}

/* ---------- actions ---------- */
function spend(cost) { if (S.phase !== 'act' || S.act < 1 || S.coin < cost) return false; S.coin -= cost; S.act--; return true; }
function done(msg) { if (msg) { log(msg); say(msg.replace(/<[^>]+>/g, '')); } persist(); render(); if (S.act < 1 && S.phase === 'act') toast('No actions left. Speak in the Senate if you haven\'t, then end the turn.'); }
function toast(t) { var el = $('toast'); el.textContent = t; el.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.add('hide'); }, 3500); }
function act(a) {
  var id = S.sel;
  if (a === 'send-') { S.send = Math.max(1, (S.send || 1) - 1); renderSide(); return; }
  if (a === 'send+') { S.send = Math.min(freeLeg(), (S.send || 1) + 1); renderSide(); return; }
  if (a === 'end') return endTurn();
  if (a === 'senate') return senate();
  if (a === 'atlas') return atlas();
  if (a === 'menu') return toMenu();
  if (a === 'march') return march(id);
  if (a === 'aq') { if (spend(COST.aq)) { S.aq++; done('Built an aqueduct. Rome now has water for ' + fmtPop(waterCap()) + ' people.'); } return; }
  if (a === 'forum') { if (spend(COST.forum)) { S.forum = 1; S.sup = clamp(S.sup + 6, 0, 100); done('Built the Forum, the center of Roman life, with temples, courts and markets. Support +6, and +2 every turn.'); } return; }
  if (a === 'coloss') { if (spend(COST.coloss)) { S.coloss = 1; S.sup = clamp(S.sup + 8, 0, 100); done('Built the Colosseum. 50,000 people can watch the games. Support +8, and +3 every turn.'); } return; }
  if (a === 'leg1' || a === 'leg2') { var k = a === 'leg2' ? 2 : 1; if (maxLeg() - S.leg >= k && spend(COST.legion * k)) { S.leg += k; done('Recruited ' + k + ' legion' + (k > 1 ? 's' : '') + '. Rome now has ' + S.leg + '.'); } return; }
  if (a === 'fleet') { var fc = S.fleetHalf ? COST.fleet / 2 : COST.fleet; if (spend(fc)) { S.fleet = 1; done('Built Rome\'s first fleet. Now your legions can sail to any coast from a province with a port.'); } return; }
  if (a.indexOf('b-') === 0) {
    var b = a.slice(2), cost = b === 'road' && S.freeRoad ? 0 : COST[b];
    if (hasB(id, b) || !owns(id)) return;
    if (spend(cost)) { if (b === 'road' && S.freeRoad) S.freeRoad = 0; S.own[id][b] = 1; done('Built ' + (b === 'farm' ? 'farms' : 'a ' + BLD[b][1].toLowerCase()) + ' in ' + (id === 'latium' ? 'Latium' : nm(id)) + '.'); }
  }
}
function march(id) {
  var n = clamp(S.send || 1, 1, freeLeg()), a = attack(id, n);
  if (!a || freeLeg() < 1 || !spend(0)) return;
  S.used += n;
  var win = Math.random() < a.ch, lostL = 0, r = R[id], h;
  if (win) {
    if (a.ch < .55 && Math.random() < .5) lostL = 1;
    S.leg -= lostL; S.used = Math.min(S.used, S.leg);
    S.own[id] = { t: S.turn }; S.sup = clamp(S.sup + 4, 0, 100);
    if (S.atlas.indexOf(id) < 0) S.atlas.push(id);
    log('Your legions took <b>' + esc(nm(id)) + '</b>.' + (lostL ? ' One legion was lost.' : ''));
    h = '<h2 id="boxh">🦅 Victory in ' + esc(nm(id)) + '!</h2><p>Your ' + n + ' legion' + (n > 1 ? 's' : '') + ' marched ' + (a.rt.how === 'sea' ? 'off the ships' : 'in') + ' and won. ' + esc(nm(id)) + ' is now a Roman province.' + (lostL ? ' One legion was lost in the fighting.' : '') + ' Support +4.</p>' +
      '<div class="msg fact">🗺️ <b>Roman Atlas:</b> ' + esc(r.f) + '</div><p class="small mut">What really happened: ' + esc(r.real) + '</p>' +
      (id === 'germ' ? '' : '<p class="small">Tip: build a road or a port here so it links to Rome, pays full taxes and stays loyal.</p>');
  } else {
    lostL = Math.min(S.leg, Math.max(1, Math.round(n / 3)));
    S.leg -= lostL; S.used = Math.min(S.used, S.leg); S.sup = clamp(S.sup - 6, 0, 100);
    log('Defeat in <b>' + esc(nm(id)) + '</b>. ' + lostL + ' legion' + (lostL > 1 ? 's' : '') + ' lost.');
    h = '<h2 id="boxh">💥 Defeat in ' + esc(nm(id)) + '</h2><p>The ' + esc(r.p) + ' held. You lost ' + lostL + ' legion' + (lostL > 1 ? 's' : '') + ', and the people are unhappy (support −6).</p>' +
      '<p class="small">' + (TER[r.t][2] ? 'The ' + TER[r.t][1].toLowerCase() + ' made it hard to fight here. ' : '') + 'Try again with more legions, or build a road in the province you march from.</p>';
  }
  persist(); render();
  modal(h + '<div class="row"><button data-x="close">Continue</button></div>');
  if (!win && S.leg < 1) toast('You have no legions left. Recruit more in Rome.');
}

/* ---------- questions ---------- */
function qIndex(word) { for (var i = 0; i < D.Q.length; i++) if (D.Q[i].q.indexOf(word) >= 0 || D.Q[i].a[0].indexOf(word) >= 0) return i; return -1; }
function ask(q, onDone, intro) {
  var opts = shuffle(q.a.map(function (t, i) { return [t, i === 0]; }));
  var h = (intro || '') + '<p class="qq"><b>' + esc(q.q) + '</b></p><div class="qopts">' + opts.map(function (o, i) { return '<button data-o="' + i + '">' + esc(o[0]) + '</button>'; }).join('') + '</div><div id="qres"></div>';
  modal(h, function (box) {
    box.querySelectorAll('[data-o]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ok = opts[+b.getAttribute('data-o')][1];
        box.querySelectorAll('[data-o]').forEach(function (x, i) { x.disabled = true; if (opts[i][1]) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        S.n++; if (ok) S.right++; GS.answer(q.s, ok);
        var res = onDone(ok) || '';
        $('qres').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ Right! ' : '❌ Not quite. The answer is <b>' + esc(q.a[0]) + '</b>. ') + esc(q.e) + '</div>' + res;
        say(ok ? 'Right!' : 'Not quite. The answer is ' + q.a[0]);
        var c = $('qres').querySelector('button'); if (c) c.focus();
        persist(); render();
      });
    });
  });
}
function senate() {
  if (S.phase !== 'act' || S.senate) return;
  var pool = []; D.Q.forEach(function (q, i) { if (S.asked.indexOf(i) < 0) pool.push(i); });
  if (!pool.length) { S.asked = []; pool = D.Q.map(function (q, i) { return i; }); }
  var i = pool[rnd(pool.length)]; S.asked.push(i); S.senate = 1;
  ask(D.Q[i], function (ok) {
    var c = ok ? 3 + (S.empire === false ? 4 : 0) : 0, s = ok ? 6 : 1;
    S.coin += c; S.sup = clamp(S.sup + s, 0, 100);
    log(ok ? 'A strong speech in the Senate (+' + s + ' support, +' + c + ' gold).' : 'A weak speech in the Senate.');
    return '<p class="small">' + (ok ? 'The senators cheer. Support +' + s + ', gold +' + c + '.' : 'The senators grumble, but they respect that you tried. Support +1.') + '</p><div class="row"><button data-x="close">Back to Rome</button></div>';
  }, '<h2 id="boxh">📜 The Senate meets</h2><p class="mut">A senator stands up and asks you a question.</p>');
}

/* ---------- turn events ---------- */
function useQ(word) { var i = qIndex(word); if (i >= 0 && S.asked.indexOf(i) < 0) S.asked.push(i); return D.Q[i]; }
function reward(ok, good, okay) { return ok ? good() : (okay ? okay() : ''); }
function addCoin(n) { S.coin = Math.max(0, S.coin + n); return n; }
function addSup(n) { S.sup = clamp(S.sup + n, 0, 100); return n; }
function evDone() { S.phase = 'act'; persist(); closeModal(); render(); }
function cont(label) { return '<div class="row"><button data-x="ev">' + (label || 'Start the turn') + '</button></div>'; }
function choice(h, opts) {
  modal(h + '<div class="choices">' + opts.map(function (o, i) { return '<button class="ch" data-c="' + i + '"><b>' + o[0] + '</b><small>' + o[1] + '</small></button>'; }).join('') + '</div>', function (box) {
    box.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { var o = opts[+b.getAttribute('data-c')]; var t = o[2](); persist(); render(); modal(t + cont()); }); });
  });
}
function evHead(icon) { var T = D.TURNS[S.turn]; return '<p class="kick">' + T.y + ' · Turn ' + (S.turn + 1) + ' of ' + TURNS + '</p><h2 id="boxh">' + icon + ' ' + esc(T.t) + '</h2>'; }
function runEvent() {
  var t = S.turn, h;
  if (t === 0) {
    ask({ q: 'In a republic, who chooses the leaders?', a: ['Citizens, by voting', 'A king picks them', 'The army picks them', 'Priests pick them'], e: 'Rome\'s citizens elected their leaders. The Latin words res publica mean "the people\'s thing".', s: '6.3.5' },
      function (ok) { var c = ok ? addCoin(5) : 0; log('The Roman Republic began.'); return '<p class="small">' + (ok ? 'The people trust you. Gold +' + c + '.' : '') + '</p><div class="msg fact">🎯 <b>Your job:</b> grow Rome from one small city into an empire by 117 CE. Take new lands, link them to Rome with roads and ports, and keep the city fed and watered.</div><p class="small">Tap a land marked ⚔️ on the map to attack it, or tap Rome to build.</p>' + cont(); },
      evHead('🏛️') + '<p>The people of Rome have just driven out their last king, Tarquin the Proud. From now on, citizens will elect their leaders. You lead the new Republic.</p><p>Rome is a small city of about 30,000 people on the <b>Tiber River</b>, in a region called <b>Latium</b>, in the middle of the Italian peninsula.</p>');
  } else if (t === 1) {
    ask(useQ('Twelve Tables'), function (ok) { var s = addSup(ok ? 8 : 3); return '<p class="small">Support +' + s + '.</p>' + cont(); },
      evHead('⚖️') + '<p>The common people, called plebeians, are angry. Only rich patrician judges know the laws, so they can twist them. The plebeians demand that the laws be written down for everyone to see.</p>');
  } else if (t === 2) {
    var q = { q: 'These Gauls lived in Cisalpine Gaul. "Cisalpine" means "this side of the..."', a: ['Alps', 'Nile', 'Sahara', 'Atlantic Ocean'], e: 'The Gauls lived in the Po River valley, on Rome\'s side of the Alps. The Alps did not keep them away from Rome.', s: '6.2.1' };
    var intro = evHead('🔥') + '<p>An army of Gauls led by Brennus has marched south from the Po River valley toward Rome!</p>';
    ask(q, function (ok) {
      var c = ok ? addCoin(3) : 0, pre = ok ? '<p class="small">Gold +' + c + '.</p>' : '';
      if (owns('cisalp')) { log('Your legions in the Po valley stopped the Gauls.'); return pre + '<p>Your province in Cisalpine Gaul stopped the Gauls before they got close. Well done!</p>' + cont(); }
      if (hasB('latium', 'fort')) { addSup(4); log('Rome\'s walls held against the Gauls.'); return pre + '<p>Your city walls held! The Gauls gave up and went home. Support +4.</p>' + cont(); }
      pending = function () {
        choice(evHead('🔥') + pre + '<p>Rome has no walls, and the Gauls are inside the city! What do you do?</p>', [
          ['💰 Pay them to leave', 'Pay up to 10 gold.', function () { var p = Math.min(10, S.coin); S.coin -= p; log('Rome paid the Gauls ' + p + ' gold to leave.'); return '<p>You paid ' + p + ' gold. The story says Brennus cheated on the scales and shouted "Vae victis!" (Woe to the losers!).</p><p class="small mut">What really happened: the Gauls sacked Rome in about 390 BCE. Afterward Rome built a strong stone wall, the Servian Wall.</p>'; }],
          ['⚔️ Fight them in the streets', 'Lose 1 legion and 5 support.', function () { S.leg = Math.max(0, S.leg - 1); addSup(-5); log('Rome fought the Gauls in the streets and lost a legion.'); return '<p>The Gauls were driven out, but a legion was lost and much of the city burned.</p><p class="small mut">What really happened: the Gauls sacked Rome in about 390 BCE. Afterward Rome built a strong stone wall, the Servian Wall.</p>'; }]
        ]);
      };
      return '<div class="row"><button data-x="fn">Decide</button></div>';
    }, intro);
  } else if (t === 3) {
    ask(useQ('Appian Way'), function (ok) { S.freeRoad = 1; var c = ok ? addCoin(4) : 0; return '<p>Censor Appius Claudius starts a paved road south from Rome. <b>Your next road is free.</b>' + (c ? ' Gold +' + c + '.' : '') + '</p>' + cont(); },
      evHead('🛣️') + '<p>Rome is at war with the Samnites in the mountains. Moving soldiers and supplies over dirt tracks is slow. A good road could change that.</p>');
  } else if (t === 4) {
    S.dmod.magna = owns('magna') ? 0 : 2;
    ask(useQ('Why did many Greek and Roman cities grow'), function (ok) { var c = ok ? addCoin(5) : 0; return '<p class="small">' + (c ? 'Gold +' + c + '. ' : '') + (owns('magna') ? 'Magna Graecia is already yours, so Pyrrhus sails home.' : 'This turn, Magna Graecia\'s defense is 2 higher while Pyrrhus is there.') + '</p><p class="small mut">Pyrrhus won his battles but lost so many men that he said, "One more victory like that and we are done for." A win that costs too much is still called a "Pyrrhic victory".</p>' + cont(); },
      evHead('🐘') + '<p>The Greek cities of southern Italy, called Magna Graecia, are afraid of Rome. They ask King Pyrrhus of Epirus, in Greece, to come and help them. He lands with soldiers and war elephants.</p>');
  } else if (t === 5) {
    S.fleetHalf = 1;
    ask(useQ('Carthage, Rome'), function (ok) { var c = ok ? addCoin(5) : 0; return '<p>' + (c ? 'Gold +' + c + '. ' : '') + (S.fleet ? 'You already have a fleet.' : '<b>This turn only, a fleet costs half price.</b> Rome copies a Carthaginian warship that washed up on shore.') + '</p>' + cont(); },
      evHead('⛵') + '<p>Rome and Carthage both want Sicily, the big island between Italy and Africa. Carthage has the best navy in the Mediterranean. Rome has almost no ships. War begins.</p>');
  } else if (t === 6) {
    ask(useQ('Hannibal surprised'), function (ok) {
      var c = ok ? addCoin(4) : 0, need = dif().hold, pre = c ? '<p class="small">Gold +' + c + '.</p>' : '';
      if (S.leg >= need) { addSup(5); log('Rome held Italy against Hannibal.'); return pre + '<p>You had ' + S.leg + ' legions, enough to keep Hannibal from taking any of your cities. Support +5.</p><p class="small mut">What really happened: Hannibal beat Rome badly at Cannae in 216 BCE, but Rome never gave up. Scipio attacked Africa, and Hannibal lost at Zama in 202 BCE.</p>' + cont(); }
      var it = ['etruria', 'samnium', 'magna', 'cisalp'].filter(function (k) { return owns(k) && !hasB(k, 'fort'); });
      it.sort(function (a, b) { return (hasB(a, 'road') ? 1 : 0) - (hasB(b, 'road') ? 1 : 0); });
      if (it.length) { var k = it[0]; delete S.own[k]; S.lost.push(k); addSup(-6); log('Hannibal took ' + nm(k) + ' away from Rome.'); return pre + '<p>You had only ' + S.leg + ' legions (you needed ' + need + '). Hannibal took <b>' + esc(nm(k)) + '</b> away from Rome. Support −6. You can win it back.</p><p class="small mut">What really happened: Hannibal beat Rome badly at Cannae in 216 BCE, and some Italian cities joined him. Rome fought on and won at Zama in 202 BCE.</p>' + cont(); }
      var g = Math.min(10, S.coin); S.coin -= g; addSup(-6); log('Hannibal raided the Italian countryside.'); return pre + '<p>You had only ' + S.leg + ' legions (you needed ' + need + '). Hannibal burned farms all over Italy. Gold −' + g + ', support −6.</p>' + cont();
    }, evHead('🐘') + '<p>Carthage\'s great general Hannibal has marched from Spain with 37 war elephants. He crossed the Pyrenees, then the snowy Alps, and now he is in Italy! To stop him you need at least <b>' + dif().hold + ' legions</b>.</p>');
  } else if (t === 7) {
    var bonus = owns('africa');
    ask(useQ('Mare Nostrum'), function (ok) { var s = ok ? addSup(6) : 0, c = bonus ? addCoin(10) : 0; return '<p>' + (s ? 'Support +' + s + '. ' : '') + (bonus ? 'Carthage is yours, and trade floods into Rome. Gold +' + c + '.' : 'Carthage is not yours yet. Real Rome destroyed it this year.') + '</p>' + cont(); },
      evHead('🌊') + '<p>In 146 BCE, Rome destroyed both Carthage in Africa and Corinth in Greece. Roman ships now sail the whole Mediterranean.</p>');
  } else if (t === 8) {
    ask(useQ('groups of about 5,000'), function (ok) {
      var c = ok ? addCoin(3) : 0;
      pending = function () {
        choice(evHead('🛡️') + (c ? '<p class="small">Gold +' + c + '.</p>' : '') + '<p>General Marius has an idea. Until now, only men who owned land could be soldiers. He wants to let poor citizens join and pay them.</p>', [
          ['🛡️ Let anyone join and pay them', '+2 legions now and room for 3 more.', function () { S.marius = 1; S.leg = Math.min(S.leg + 2, maxLeg()); log('Marius opened the army to poor citizens.'); return '<p>Thousands of poor citizens join up. Rome now has ' + S.leg + ' legions.</p><p class="small mut">What really happened: Marius did this in 107 BCE. Soldiers became loyal to the generals who paid them, and later generals like Julius Caesar used their armies to take power.</p>'; }],
          ['🌾 Keep the old army of landowners', '+8 gold saved.', function () { addCoin(8); log('Rome kept the old army of landowners.'); return '<p>You save 8 gold, but your army stays small.</p><p class="small mut">What really happened: Marius opened the army to poor citizens in 107 BCE.</p>'; }]
        ]);
      };
      return '<div class="row"><button data-x="fn">Decide</button></div>';
    }, evHead('🛡️') + '<p>Rome has many wars to fight and not enough soldiers.</p>');
  } else if (t === 9) {
    ['gaul', 'britain', 'germ', 'narb'].forEach(function (k) { S.bonus[k] = 2; });
    ask(useQ('Julius Caesar conquered Gaul'), function (ok) { var c = ok ? addCoin(5) : 0; return '<p>' + (c ? 'Gold +' + c + '. ' : '') + '<b>This turn, your campaigns in Southern Gaul, Gaul, Britannia and Germania get +2.</b></p>' + cont(); },
      evHead('🦅') + '<p>Julius Caesar, governor of Southern Gaul, leads his legions north into the rest of Gaul.</p>');
  } else if (t === 10) {
    ask(useQ('How is an emperor different'), function (ok) {
      var c = ok ? addCoin(3) : 0;
      pending = function () {
        choice(evHead('👑') + (c ? '<p class="small">Gold +' + c + '.</p>' : '') + '<p>After years of civil war, Caesar\'s adopted son Octavian has won. The tired Senate offers him huge powers. Should Rome stay a republic, or become an empire ruled by one man?</p>', [
          ['🏛️ Stay a republic', 'Citizens keep electing leaders. Support +10, and Senate speeches earn 4 more gold.', function () { S.empire = false; addSup(10); log('Rome stayed a republic.'); return '<p>The consuls and the Senate keep sharing power, and citizens keep their vote.</p><p class="small mut">What really happened: in 27 BCE Octavian took the name Augustus and became Rome\'s first emperor. He kept the Senate, but he held the real power. His rule began the Pax Romana, about 200 years of peace.</p>'; }],
          ['👑 Become an empire', 'One ruler decides fast. +1 action every turn and +10 gold, but support −5.', function () { S.empire = true; addCoin(10); addSup(-5); S.act++; log('Rome became an empire, with Augustus as emperor.'); return '<p>Augustus, the first emperor, rules for life. Decisions are fast, but citizens no longer really choose their leaders.</p><p class="small mut">What really happened: this is what Rome did in 27 BCE. It began the Pax Romana, about 200 years of peace, but later emperors could be cruel, and nobody could vote them out.</p>'; }]
        ]);
      };
      return '<div class="row"><button data-x="fn">Decide</button></div>';
    }, evHead('👑') + '<p>Julius Caesar made himself dictator for life, and a group of senators killed him in 44 BCE. Then came years of civil war.</p>');
  } else if (t === 11) {
    var hadG = owns('germ');
    if (hadG) { delete S.own.germ; S.lost.push('germ'); var l = Math.min(2, S.leg); S.leg -= l; S.used = Math.min(S.used, S.leg); }
    S.dmod.germ = 2;
    ask(useQ('Why did big rivers'), function (ok) { var c = ok ? addCoin(5) : 0; log(hadG ? 'Germania rebelled in the Teutoburg Forest.' : 'Three legions were lost in the Teutoburg Forest.'); return '<p>' + (c ? 'Gold +' + c + '. ' : '') + (hadG ? 'The tribes of Germania rose up and ambushed your legions in the forest. <b>You lost Germania and ' + l + ' legion' + (l === 1 ? '' : 's') + '.</b>' : 'Germania\'s defense is now 2 higher.') + '</p><p class="small mut">Afterward Rome kept its border on the Rhine River. In 43 CE, Emperor Claudius looked across the sea instead and invaded Britain.</p>' + cont(); },
      evHead('🌲') + '<p>In 9 CE, Germanic tribes led by Arminius trapped three Roman legions in the thick, swampy Teutoburg Forest and wiped them out. Emperor Augustus is said to have cried, "Varus, give me back my legions!"</p>');
  } else if (t === 12) {
    var farm = owns('samnium') && hasB('samnium', 'farm');
    if (farm) delete S.own.samnium.farm;
    ask(useQ('Mount Vesuvius'), function (ok) { var s = ok ? addSup(5) : 0; if (farm) log('Vesuvius buried the farms of Campania.'); return '<p>' + (s ? 'Support +' + s + '. ' : '') + (farm ? 'The ash buried your farms in Samnium & Campania.' : '') + '</p><p>In 80 CE the Colosseum opens in Rome. <b>You can now build the Colosseum.</b></p>' + cont(); },
      evHead('🌋') + '<p>In 79 CE, Mount Vesuvius erupts near the Bay of Naples. Ash and hot gas bury the towns of Pompeii and Herculaneum.</p>');
  } else if (t === 13) {
    S.bonusAll = 1;
    ask(useQ('breadbasket'), function (ok) { var c = ok ? addCoin(8) : 0; return '<p>' + (c ? 'Gold +' + c + '. ' : '') + '<b>This is the last turn. All your campaigns get +1.</b></p>' + cont('Play the last turn'); },
      evHead('🏆') + '<p>Emperor Trajan was born in Hispania, the first emperor from outside Italy. Under him, the empire reaches its biggest size ever, from Britain to Egypt and from Spain to the Euphrates River.</p>');
  }
}

/* ---------- end of turn ---------- */
function endTurn() {
  if (S.phase !== 'act') return;
  var y = yields(), need = grainNeed(), wc = waterCap(), L = linked(), notes = [];
  S.coin += y.c; S.grain += y.g;
  notes.push(['🪙', 'Taxes and trade: +' + y.c + ' gold']);
  notes.push(['🛡️', 'Paid ' + S.leg + ' legion' + (S.leg === 1 ? '' : 's') + ': −' + S.leg + ' gold']);
  S.coin -= S.leg;
  if (S.coin < 0) { S.coin = 0; if (S.leg > 0) { S.leg--; notes.push(['😠', 'Not enough gold to pay everyone. One legion went home.']); } addSup(-5); }
  notes.push(['🌾', 'Harvest: +' + y.g + ' grain. Rome ate ' + need + '.']);
  S.grain -= need;
  var hungry = S.grain < 0, grow;
  if (hungry) {
    S.grain = 0; S.starve++; var lose = Math.round(S.pop * .1); S.pop -= lose; addSup(-12);
    notes.push(['😟', '<b>Rome ran out of grain!</b> ' + fmtPop(lose) + ' people left the hungry city. Support −12. Take lands with lots of grain (Sicily, Africa, Egypt) or build farms.']);
  } else {
    grow = Math.round(S.pop * .18) + 6 + 3 * (Object.keys(L).length - 1);
    if (S.pop + grow > wc) {
      grow = Math.max(0, wc - S.pop); addSup(-4);
      notes.push(['💧', '<b>Rome is out of water.</b> It could only grow by ' + fmtPop(grow) + ' people. Support −4. Build an aqueduct.']);
    } else { addSup(2); notes.push(['👥', 'Rome is fed and has water. It grew by ' + fmtPop(grow) + ' people. Support +2.']); }
    S.pop += grow;
  }
  if (S.forum) addSup(2);
  if (S.coloss) addSup(3);
  /* unlinked provinces may rebel */
  provinces().forEach(function (id) {
    if (L[id] || S.own[id].t >= S.turn) return;
    if (Math.random() < dif().revolt) { delete S.own[id]; S.lost.push(id); addSup(-5); notes.push(['🔥', '<b>' + esc(nm(id)) + ' rebelled</b> and broke away. It was not linked to Rome by road or port. Support −5.']); log(nm(id) + ' rebelled and broke away.'); }
  });
  /* raids on the frontier (from 146 BCE on) */
  if (S.turn >= 7) {
    var ex = provinces().filter(function (id) { return RAID[id] && !hasB(id, 'fort') && !(RAIDER[id] && owns(RAIDER[id])); });
    if (ex.length && Math.random() < .35) {
      var k = ex[rnd(ex.length)], g = Math.min(S.coin, 4); S.coin -= g; if (hasB(k, 'farm')) delete S.own[k].farm;
      notes.push(['🏹', RAID[k].charAt(0).toUpperCase() + RAID[k].slice(1) + ' raided <b>' + esc(nm(k)) + '</b>. Gold −' + g + '. A fort there would stop raids.']); log(RAID[k] + ' raided ' + nm(k) + '.');
    }
  }
  S.hist.push({ y: yr(), p: provinces().length, pop: S.pop });
  var last = S.turn + 1 >= TURNS;
  modal('<h2 id="boxh">📦 End of ' + yr() + '</h2><ul class="rep">' + notes.map(function (n) { return '<li><span>' + n[0] + '</span><span>' + n[1] + '</span></li>'; }).join('') + '</ul>' +
    '<p class="small mut">Now: ' + S.coin + ' gold · ' + S.grain + ' grain · ' + fmtPop(S.pop) + ' people · support ' + S.sup + '</p><div class="row"><button data-x="' + (last ? 'final' : 'next') + '">' + (last ? 'See how Rome did' : 'Go to ' + D.TURNS[S.turn + 1].y) + '</button></div>');
  S.phase = 'report'; persist(); render();
}
function nextTurn() { S.turn++; startTurn(); }

/* ---------- results ---------- */
function stars() {
  var p = provinces().length, d = dif(), pct = S.n ? S.right / S.n : 0;
  return [p >= d.goal, S.pop >= d.pop && S.sup >= 50, S.n >= 8 && pct >= .75];
}
function final() {
  closeModal(); $('toast').classList.add('hide');
  var st = stars(), n = st.filter(Boolean).length, p = provinces().length, d = dif();
  var score = p * 10 + Math.round(S.pop / 10) + Math.round(S.sup / 2) + S.right * 5;
  S.over = true; clearSave();
  GS.run(d.n + ': ' + p + ' provinces, ' + fmtPop(S.pop) + ' people, ' + n + ' star' + (n === 1 ? '' : 's'));
  var pr = prog(); pr.best = pr.best || {}; var key = S.diff;
  var isBest = !pr.best[key] || score > pr.best[key].score;
  if (isBest) pr.best[key] = { score: score, stars: n, p: p };
  pr.atlas = pr.atlas || []; S.atlas.forEach(function (id) { if (pr.atlas.indexOf(id) < 0) pr.atlas.push(id); }); saveProg(pr);
  var missed = Object.keys(R).filter(function (id) { return id !== 'latium' && !owns(id) && id !== 'germ'; });
  var h = '<div class="card"><h2>🏆 Rome in 117 CE</h2><div class="bigstar" aria-label="' + n + ' of 3 stars">' + '★'.repeat(n) + '☆'.repeat(3 - n) + '</div>' +
    '<p>You played as a <b>' + d.i + ' ' + d.n + '</b>. Your Rome rules <b>' + p + ' provinces</b> and <b>' + fmtPop(S.pop) + '</b> people live in the city. Score: <b>' + score + '</b>' + (isBest ? ' (your best!)' : '') + '</p>' +
    '<ul class="goals"><li><span class="gi">' + (st[0] ? '⭐' : '☆') + '</span> Rule ' + d.goal + ' provinces (' + p + ')</li><li><span class="gi">' + (st[1] ? '⭐' : '☆') + '</span> Grow Rome to ' + fmtPop(d.pop) + ' people with support 50+ (' + fmtPop(S.pop) + ', support ' + S.sup + ')</li><li><span class="gi">' + (st[2] ? '⭐' : '☆') + '</span> Get 75% of questions right (' + S.right + ' of ' + S.n + ')</li></ul>' +
    '<div class="msg fact"><b>Real Rome in 117 CE</b> ruled every land on this map except Germania: 25 provinces, from Britain to Egypt. About a million people lived in the city of Rome, with 11 aqueducts bringing water.' + (S.empire === false ? ' And it was an empire, not a republic.' : '') + '</div>' +
    (missed.length ? '<p class="small">Lands you did not take: ' + missed.map(nm).join(', ') + '.</p>' : '') +
    '<div class="row"><button data-a2="again">Play again</button><button class="g" data-a2="atlas">📖 Roman Atlas</button><button class="g" data-a2="menu">Menu</button></div></div>';
  show('done'); $('done').innerHTML = h;
  $('done').querySelectorAll('[data-a2]').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-a2'); if (a === 'again') { S = null; toMenu(); } else if (a === 'atlas') atlas(); else toMenu(); }); });
  say('Game over. ' + n + ' of 3 stars.');
}

/* ---------- atlas ---------- */
function atlas() {
  var seen = (prog().atlas || []).slice(); if (S) S.atlas.forEach(function (id) { if (seen.indexOf(id) < 0) seen.push(id); });
  var ids = Object.keys(R).filter(function (id) { return id !== 'latium'; });
  var h = '<h2 id="boxh">📖 Roman Atlas</h2><p class="small mut">Take a land to unlock its page. You have found ' + seen.length + ' of ' + ids.length + '.</p><div class="book">' +
    '<div class="pg"><span class="e">🏛️</span><div><b>Rome and Latium</b><br>Rome grew on seven hills beside the Tiber River, about 15 miles from the sea. The hills were easy to defend and stayed dry in floods, and the river brought water and trade.</div></div>' +
    ids.map(function (id) { var on = seen.indexOf(id) >= 0; return '<div class="pg"><span class="e">' + (on ? TER[R[id].t][0] : '❔') + '</span><div><b>' + esc(nm(id)) + '</b><br>' + (on ? esc(R[id].f) + '<br><small class="mut">' + esc(R[id].real) + '</small>' : '<span class="mut">Not found yet.</span>') + '</div></div>'; }).join('') + '</div><div class="row"><button data-x="close">Close</button></div>';
  modal(h);
}

/* ---------- screens and modal ---------- */
var lastFocus = null, pending = null;
function modal(h, cb) {
  if ($('ov').classList.contains('hide')) lastFocus = document.activeElement;
  $('box').innerHTML = h; $('ov').classList.remove('hide'); $('box').scrollTop = 0;
  if (cb) cb($('box'));
  var f = $('box').querySelector('button:not([disabled])'); if (f) f.focus();
}
function closeModal() { $('ov').classList.add('hide'); if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); }
$('box').addEventListener('click', function (e) {
  var b = e.target.closest('[data-x]'); if (!b) return;
  var x = b.getAttribute('data-x');
  if (x === 'close') closeModal();
  else if (x === 'ev') evDone();
  else if (x === 'next') { closeModal(); nextTurn(); }
  else if (x === 'final') final();
  else if (x === 'fn' && pending) { var f = pending; pending = null; f(); }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !$('ov').classList.contains('hide')) { var c = $('box').querySelector('[data-x="close"]'); if (c) closeModal(); }
  if (e.key === 'Tab' && !$('ov').classList.contains('hide')) {
    var f = $('box').querySelectorAll('button:not([disabled]),summary,[tabindex="0"]'); if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
function show(which) { ['menu', 'game', 'done'].forEach(function (s) { $(s).classList.toggle('hide', s !== which); }); }
function toMenu() {
  closeModal(); show('menu');
  var sv = loadSave(), pr = prog(), best = pr.best || {};
  $('cont').innerHTML = sv ? '<div class="cont"><b>Saved game:</b> ' + DIFF[sv.diff].i + ' ' + DIFF[sv.diff].n + ', ' + D.TURNS[sv.turn].y + ' (turn ' + (sv.turn + 1) + ' of ' + TURNS + '), ' + (Object.keys(sv.own).length - 1) + (Object.keys(sv.own).length === 2 ? ' province' : ' provinces') + '. <button id="cbtn">Continue</button></div>' : '';
  if (sv) $('cbtn').addEventListener('click', function () { S = sv; S.send = 1; show('game'); map = null; drawMap(); render(); if (S.phase === 'event') runEvent(); else if (S.phase === 'report') { if (S.turn + 1 >= TURNS) final(); else nextTurn(); } });
  $('mlist').innerHTML = Object.keys(DIFF).map(function (k) { var d = DIFF[k], b = best[k]; return '<button data-d="' + k + '" style="--c:' + (k === 'easy' ? '#2e7d4f' : k === 'normal' ? '#b3262b' : '#5a2d6b') + '"><b>' + d.i + ' ' + d.n + '</b><small>' + d.txt + '</small>' + (b ? '<small class="st">Best: ' + '★'.repeat(b.stars) + '☆'.repeat(3 - b.stars) + ' · ' + b.p + ' provinces · score ' + b.score + '</small>' : '') + '</button>'; }).join('');
  $('mlist').querySelectorAll('[data-d]').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-d'); if (sv && !confirmNew()) return; map = null; newGame(k); drawMap(); render(); }); });
}
function confirmNew() { return window.confirm ? window.confirm('Start a new game? Your saved game will be replaced.') : true; }
$('side').addEventListener('click', function (e) {
  var s = e.target.closest('[data-sel]'); if (s) { select(s.getAttribute('data-sel')); return; }
  var b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.getAttribute('data-a'));
});
$('zoom').addEventListener('click', function (e) { var b = e.target.closest('[data-z]'); if (b) setZoom(b.getAttribute('data-z')); });
$('bookbtn').addEventListener('click', atlas);
var rzT = null; addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(function () { if (map && S && !$('game').classList.contains('hide')) paintMap(); }, 200); });
if (window.WLGfx) WLGfx.onChange(function () { if (map && S) { map = null; drawMap(); paintMap(); } });
window.WL_ROME = { get S() { return S; }, yields: yields, linked: linked, route: route, attack: attack, R: R };
toMenu();
})();

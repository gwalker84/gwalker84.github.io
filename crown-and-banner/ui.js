/* Crown & Banner: screens, panels, input, game loop, saves and sound. */
(function () {
'use strict';
var CB = window.CB, R = CB.R;
var $ = function (id) { return document.getElementById(id); };
var P, NS;
var OPTS = 'cbOpts', SAVE = 'cbSave_';
var opts = load(OPTS) || {};
function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function fmt(n) { n = Math.round(n); return Math.abs(n) >= 10000 ? (n / 1000).toFixed(0) + 'k' : Math.abs(n) >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n); }
function sgn(n, d) { var v = (Math.round(n * (d ? 10 : 1)) / (d ? 10 : 1)); return (v >= 0 ? '+' : '') + v; }
var SPEEDS = [1, 2.5, 6, 14, 30];
CB.localId = function () { return CB.S ? CB.S.player : null; };
var G = { running: false, acc: 0, last: 0, panel: null, stack: [], gfxChosen: !!opts.gfx, pickId: null, diff: 'normal', battleId: null };

// ---------------- boot ----------------
function boot() {
  CB.boot(); P = CB.P; NS = CB.NS;
  R.init($('map'));
  if (opts.gfx === 'simple') R.setHq(false);
  if (!CB.S) { CB.newGame(null, { noHist: true, start: G.start || 1300 }); CB.S.paused = true; }
  hookSim();
  bindInput();
  bindUI();
  if (CB.Audio) { CB.Audio.music = opts.music !== false && opts.snd !== false; CB.Audio.sfx = opts.snd !== false; var un = function () { CB.Audio.unlock(); if (!CB.Audio.music) CB.Audio.setMusic(false); window.removeEventListener('pointerdown', un, true); window.removeEventListener('keydown', un, true); }; window.addEventListener('pointerdown', un, true); window.addEventListener('keydown', un, true); }
  $('loading').classList.add('hide');
  showTitle();
  requestAnimationFrame(loop);
}
window.addEventListener('resize', function () { R.resize(); layout(); });
function layout() { var t = $('top'); document.documentElement.style.setProperty('--topH', (t.classList.contains('hide') ? 0 : t.offsetHeight) + 'px'); }

// ---------------- sound ----------------
var actx = null;
function snd(kind) {
  if (opts.snd === false) return;
  if (CB.Audio) { CB.Audio.sfxPlay(kind); return; }
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    var t = actx.currentTime, o = actx.createOscillator(), gn = actx.createGain();
    o.connect(gn); gn.connect(actx.destination);
    var f = { click: [520, 0.05, 'triangle'], coin: [880, 0.12, 'square'], war: [140, 0.6, 'sawtooth'], good: [660, 0.3, 'triangle'], bad: [180, 0.4, 'sawtooth'], battle: [220, 0.25, 'square'] }[kind] || [440, 0.1, 'sine'];
    o.type = f[2]; o.frequency.setValueAtTime(f[0], t);
    if (kind === 'good') o.frequency.linearRampToValueAtTime(f[0] * 1.5, t + f[1]);
    if (kind === 'bad' || kind === 'war') o.frequency.linearRampToValueAtTime(f[0] * 0.7, t + f[1]);
    gn.gain.setValueAtTime(0.07, t); gn.gain.exponentialRampToValueAtTime(0.001, t + f[1]);
    o.start(t); o.stop(t + f[1] + 0.02);
  } catch (e) {}
}

// ---------------- hooks from the rules ----------------
function hookSim() {
  CB.onMsg = function (m) {
    if (!CB.S.player || G.screen !== 'game') return;
    if (m.o && m.o !== CB.localId()) return;
    if (m.k === 'info' && !/declared war|fallen|Rebels/.test(m.t)) { if (m.t.length < 4) return; }
    toast(m.t, m.k, m.p);
    if (m.k === 'war') { snd('war'); pause(true); }
    else if (m.k === 'good') snd('good'); else if (m.k === 'bad') snd('bad');
  };
  CB.onMapChange = function () { R.mapChanged(); };
  CB.onWar = function () { R.mapChanged(); refreshPanel(); };
  CB.onBattle = function (b, owners) { if (owners && owners.indexOf(CB.localId()) < 0) return; G.battleId = b.id; snd('battle'); };
  CB.onSeaBattle = function () { snd('cannon'); };
  CB.onBattleEnd = function () { };
  CB.onEvent = function (ev, text, ctx, id) { if (id && id !== CB.localId()) { if (CB.Net && CB.Net.forwardEvent) CB.Net.forwardEvent(id, ev, text, ctx); else CB.applyEvent(ev, 0, ctx, id); return; } if (!CB.Net || !CB.Net.role) pause(true); showEvent(ev, text, ctx); };
  CB.onPeaceOffer = function (w, side, terms, from, concession, to) { if (to && to !== CB.localId()) { if (CB.Net && CB.Net.forwardPeace) CB.Net.forwardPeace(to, w, side, terms, from, concession); return; } if (!CB.Net || !CB.Net.role) pause(true); showPeaceOffer(w, side, terms, from, concession); };
  CB.onAsk = function (kind, from, to) { if (to && to !== CB.localId()) { if (CB.Net && CB.Net.forwardAsk) CB.Net.forwardAsk(to, kind, from); return; } if (kind === 'alliance') { if (!CB.Net || !CB.Net.role) pause(true); askAlliance(from); } };
  CB.onPlayerDead = function (id) { if (id && id !== CB.localId()) return; if (!CB.Net || !CB.Net.role) pause(true); setTimeout(showDead, 200); };
  CB.onEnd = function () { pause(true); showEnd(); };
  CB.onNewYear = function () { autosave(); checkAch(); };
}

// ---------------- title and nation pick ----------------
function showTitle() {
  G.screen = 'title';
  ['top', 'modes', 'dock', 'zoom', 'panel', 'battle', 'hint'].forEach(function (id) { $(id).classList.add('hide'); });
  $('title').classList.remove('hide'); $('pick').classList.add('hide');
  var sv = load(SAVE + 'auto');
  $('tContinue').classList.toggle('hide', !sv);
  if (sv) $('tContinue').textContent = 'Continue: ' + sv.meta.n + ', ' + sv.meta.d;
  gfxLabel(); sndLabel();
  R.cam.z = R.minZ(); R.cam.x = M().W * 0.55; R.clampCam(); R.dirty = true;
  layout();
}
function M() { return window.CB_MAP; }
var REGIONS = [
  ['Europe', function (p) { return p.lo > -30 && p.lo < 45 && p.la > 35; }],
  ['Middle East & Africa', function (p) { return (p.lo > -20 && p.lo < 65 && p.la <= 35) || (p.lo >= 45 && p.lo < 65 && p.la > 35); }],
  ['Asia', function (p) { return p.lo >= 65; }],
  ['Americas', function (p) { return p.lo <= -30; }]
];
var STARTS1300 = ['FRA', 'ENG', 'CAS', 'POR', 'OTT', 'BYZ', 'VEN', 'MOS', 'LIT', 'POL', 'HUN', 'SER', 'ILK', 'GHO', 'MNG', 'JAP', 'DEL', 'MAL', 'ETH', 'INC', 'AZT', 'CHE'];
var STARTS = ['FRA', 'OTT', 'CAS', 'ENG', 'MOS', 'BYZ', 'VEN', 'POR', 'POL', 'MNG', 'AZT', 'INC', 'VIJ', 'MAL', 'ETH', 'CHE', 'JAP', 'TIM'];
// the start year: 1300 (the age of the Mongol khans) or 1453 (the fall of Constantinople)
function setPickStart(y) {
  G.start = y; G.pickId = null; R.sel = -1; G.pickMode = ''; R.hiProvs = null; $('pickGo').textContent = 'Start';
  CB.newGame(null, { noHist: true, start: y }); CB.S.paused = true; R.mapChanged();
  [].forEach.call(document.querySelectorAll('#pickStart button'), function (b) { b.classList.toggle('on', +b.dataset.start === y); });
  $('pickInfo').textContent = y === 1300 ? 'The Mongol khans rule from China to Russia, the Ottomans are one small Turkish land, and the Black Death is coming. Tap a nation to read about it.' : 'Constantinople is about to fall, ships are reaching for new oceans, and Spain and Portugal look west. Tap a nation to read about it.';
  listPick();
}
function showPick() {
  G.screen = 'pick';
  if (!G.start) G.start = 1300;
  if (!CB.S || (CB.S.sy || 1453) !== G.start || CB.S.player) setPickStart(G.start); else [].forEach.call(document.querySelectorAll('#pickStart button'), function (b) { b.classList.toggle('on', +b.dataset.start === G.start); });
  $('title').classList.add('hide'); $('pick').classList.remove('hide');
  var tabs = $('pickTabs'); tabs.innerHTML = '';
  var all = ['⭐ Suggested'].concat(REGIONS.map(function (r) { return r[0]; }));
  all.forEach(function (n, k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = function () { G.pickTab = k; listPick(); }; tabs.appendChild(b); });
  G.pickTab = G.pickTab || 0; listPick();
}
function listPick() {
  var S = CB.S;
  [].forEach.call($('pickTabs').children, function (b, k) { b.classList.toggle('on', k === G.pickTab); });
  var q = ($('pickSearch').value || '').toLowerCase();
  var ids = CB.NIDS.filter(function (id) { return S.N[id].alive; });
  if (q) ids = ids.filter(function (id) { return NS[id].n.toLowerCase().indexOf(q) >= 0; });
  else if (G.pickTab === 0) ids = (S.sy === 1300 ? STARTS1300 : STARTS).filter(function (id) { return S.N[id] && S.N[id].alive; });
  else { var f = REGIONS[G.pickTab - 1][1]; ids = ids.filter(function (id) { var c = CB.capitalOf(id); return c >= 0 && f(P[c]); }); }
  ids.sort(function (a, b) { return CB.devOf(b) - CB.devOf(a); });
  var box = $('pickList'); box.innerHTML = '';
  ids.forEach(function (id) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pickrow' + (G.pickId === id ? ' on' : '');
    var dev = CB.devOf(id), np = CB.provsOf(id).length;
    var helped = dev < 45 && (!$('pickFair') || $('pickFair').checked);
    var hard = dev > 120 ? 'Easy start' : dev > 50 ? 'Medium' : dev > 20 ? 'Hard' : helped ? 'Hard, with help' : 'Very hard';
    b.innerHTML = '<canvas width="56" height="64"></canvas><span class="grow"><b>' + esc(NS[id].n) + '</b><br><small>' + np + ' province' + (np === 1 ? '' : 's') + ' · ' + CB.REL[NS[id].r] + ' · ' + hard + '</small></span>';
    R.shield(b.querySelector('canvas'), id);
    b.onclick = function () { G.pickId = id; listPick(); pickInfo(id); var c = CB.capitalOf(id); if (c >= 0) { R.sel = c; R.centerOn(c, 1.2); } };
    box.appendChild(b);
  });
  $('pickGo').disabled = !G.pickId;
}
var BLURB1300 = {
  FRA: 'The richest kingdom in western Europe, ruled by the iron-willed Philippe. England still holds Bordeaux in the south.',
  ENG: 'A warrior king rules England and Wales, holds Bordeaux in France and is at war with Scotland.',
  CAS: 'The biggest kingdom in Spain, ruled by a boy king. Muslim Granada still holds the far south.',
  POR: 'A small seafaring kingdom with a wise king who loves farming and books. The ocean is waiting.',
  OTT: 'A tiny Turkish land on the edge of Byzantium, led by Osman. Can you build a great empire from one province?',
  BYZ: 'The old Roman Empire, much smaller than before but still rich. Turkish lands press in from the east.',
  VEN: 'A trading republic of canals and ships, with islands across the eastern Mediterranean.',
  MOS: 'A tiny forest princedom that pays tribute to the Golden Horde. Your rivals Tver and Vladimir are close.',
  LIT: 'The last pagan realm in Europe, deep in the forests by the Baltic Sea.',
  POL: 'A kingdom split into pieces and ruled by the king of Bohemia. Can you put Poland back together?',
  HUN: 'A large kingdom whose royal family is about to die out. Rival lords will fight over the crown.',
  SER: 'A strong Balkan kingdom that is growing at the expense of Byzantium.',
  ILK: 'The Mongol khans of Persia, ruling from Tabriz. Their realm is huge, but it may not last.',
  GHO: 'Mongol khans who rule the steppe and take tribute from the Russian princes.',
  MNG: 'The Yuan, the Mongol emperors of China, rule the largest and richest realm in the world.',
  JAP: 'An island realm ruled by the shoguns, who just drove off two Mongol invasions.',
  DEL: 'A sultanate of northern India with a bold ruler and armies that hold off Mongol raids.',
  MAL: 'A West African empire of gold, about to reach its greatest size under the mansas.',
  ETH: 'An ancient Christian kingdom in the highlands of East Africa.',
  INC: 'One small kingdom in the Andes around Cusco. Every great empire starts somewhere.',
  AZT: 'A city in the Valley of Mexico. The Mexica will soon build Tenochtitlan on a nearby lake.',
  CHE: 'A nation of the southern Appalachian mountains in North America, with open land all around.'
};
var BLURB = {
  FRA: 'The biggest realm in western Europe, fresh from driving the English out. Rich and strong, but surrounded by rivals.',
  OTT: 'A rising empire on two continents. The great city of Constantinople lies in the middle of your land.',
  BYZ: 'The last piece of the old Roman Empire: one mighty city, with the Ottoman army closing in. Can you survive?',
  CAS: 'A strong kingdom in Spain. Granada in the south is the last Muslim realm in western Europe, and the ocean lies west.',
  ENG: 'An island kingdom that just lost its lands in France. Only Calais remains across the sea.',
  MOS: 'A forest princedom that dreams of uniting all the Russian lands.',
  VEN: 'A rich trading republic with islands and ports all over the eastern Mediterranean.',
  POR: 'A small kingdom on the edge of the ocean, already sailing down the coast of Africa.',
  POL: 'A large kingdom joined to Lithuania by its king. The Teutonic Knights hold the coast to the north.',
  MNG: 'The largest and richest realm in the world, with a huge army and powerful neighbors on the steppe.',
  AZT: 'A growing empire in the Valley of Mexico, still with free neighbors like Tlaxcala nearby.',
  INC: 'A young empire high in the Andes mountains, ready to spread along the spine of South America.',
  VIJ: 'A great Hindu empire in southern India, with the Bahmani sultans to the north.',
  MAL: 'A famous West African empire of gold and trade along the Niger River.',
  ETH: 'An ancient Christian kingdom in the highlands of East Africa.',
  CHE: 'A nation of the southern Appalachian mountains in North America, with open land all around.',
  JAP: 'An island realm ruled by the shogun in Kyoto, far from any rival.',
  TIM: 'The heirs of a great conqueror, holding Persia and Central Asia but split by family quarrels.'
};
function pickInfo(id) {
  var n = CB.S.N[id], bl = (CB.S.sy === 1300 ? BLURB1300 : BLURB)[id];
  $('pickInfo').innerHTML = '<b style="font-family:Cinzel;font-size:18px;color:#ffe3a0">' + esc(NS[id].n) + '</b><br>' + (bl ? esc(bl) + '<br>' : '') +
    '<span class="sub">' + CB.GOV[NS[id].g] + ' · ' + CB.REL[NS[id].r] + ' · ruler ' + esc(n.ruler.n) + ' · wealth ' + CB.devOf(id) + ' · army ' + fmt(CB.S.A.filter(function (a) { return a.o === id; }).reduce(function (t, a) { return t + CB.menOf(a); }, 0)) + ' men</span>';
}
// ---------- design your own nation ----------
var CU_COLS = ['#b03a3a', '#d9742b', '#e0b62c', '#5b9a3a', '#2f7d6a', '#2f6fb0', '#3a3f9a', '#7a3a9a', '#b04a8a', '#6b4a2a', '#2a2a2a', '#e8e0c8'];
var CU_COLS2 = ['#f2e6c0', '#ffffff', '#e8c870', '#1a1a1a', '#b03a3a', '#2f6fb0', '#5b9a3a', '#7a3a9a'];
function customDesigner() {
  var d = G.custom || (G.custom = { n: 'New Realm', c: '#2f6fb0', c2: '#f2e6c0', pat: 1, sym: '★', r: 'cat', g: 'k', rn: 'Queen Aldis', ra: 3, rd: 3, rm: 3, tr: [], size: 3 });
  var left = 9 - d.ra - d.rd - d.rm;
  var h = '<h2>🚩 Make your own nation</h2><div style="text-align:left;max-height:64vh;overflow:auto">';
  h += '<div class="row" style="align-items:center"><canvas id="cuFlag" width="84" height="96"></canvas><div class="grow"><label class="sub" for="cuName">Name</label><input id="cuName" maxlength="28" value="' + esc(d.n) + '" style="width:100%;min-height:44px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.3);color:var(--ink);padding:6px 10px;font:16px Lexend"></div></div>';
  h += '<p class="sub">Main color</p><div class="row">' + CU_COLS.map(function (c) { return '<button type="button" class="swatch' + (d.c === c ? ' on' : '') + '" data-cu="c" data-v="' + c + '" style="background:' + c + '" aria-label="Color"></button>'; }).join('') + '</div>';
  h += '<p class="sub">Second color</p><div class="row">' + CU_COLS2.map(function (c) { return '<button type="button" class="swatch' + (d.c2 === c ? ' on' : '') + '" data-cu="c2" data-v="' + c + '" style="background:' + c + '" aria-label="Second color"></button>'; }).join('') + '</div>';
  h += '<p class="sub">Pattern</p><div class="row">' + CB.FLAG_PATS.map(function (n, k) { return '<button type="button" class="sm' + (d.pat === k ? ' on' : '') + '" data-cu="pat" data-v="' + k + '">' + esc(n) + '</button>'; }).join('') + '</div>';
  h += '<p class="sub">Symbol</p><div class="row">' + CB.FLAG_SYMS.map(function (y) { return '<button type="button" class="sm symb' + (d.sym === y ? ' on' : '') + '" data-cu="sym" data-v="' + y + '">' + (y || 'None') + '</button>'; }).join('') + '</div>';
  h += '<p class="sub">Faith</p><div class="row">' + Object.keys(CB.REL).map(function (r) { return '<button type="button" class="sm' + (d.r === r ? ' on' : '') + '" data-cu="r" data-v="' + r + '">' + CB.REL[r] + '</button>'; }).join('') + '</div>';
  h += '<p class="sub">Government</p><div class="row">' + ['k', 'r', 't', 'h', 'tr'].map(function (g) { return '<button type="button" class="sm' + (d.g === g ? ' on' : '') + '" data-cu="g" data-v="' + g + '">' + CB.GOV[g] + '</button>'; }).join('') + '</div>';
  h += '<p class="sub">Ruler</p><input id="cuRuler" maxlength="24" value="' + esc(d.rn) + '" style="width:100%;min-height:44px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.3);color:var(--ink);padding:6px 10px;font:15px Lexend">';
  h += '<p class="sub">Skills (' + left + ' points left to spend)</p>';
  [['ra', '📜 Statecraft'], ['rd', '⛵ Seafaring'], ['rm', '🗡️ Warfare']].forEach(function (x) { h += '<div class="row" style="align-items:center"><span style="flex:1">' + x[1] + ': <b>' + d[x[0]] + '</b></span><button type="button" class="sm" data-cu="-" data-v="' + x[0] + '"' + (d[x[0]] <= 0 ? ' disabled' : '') + '>−</button><button type="button" class="sm" data-cu="+" data-v="' + x[0] + '"' + (d[x[0]] >= 6 || left <= 0 ? ' disabled' : '') + '>+</button></div>'; });
  h += '<p class="sub">One good trait for the ruler (optional)</p><div class="row">' + ['war', 'bld', 'sch', 'dip', 'mer', 'jus'].map(function (t) { var T = CB.TRAITS[t]; return '<button type="button" class="sm' + (d.tr[0] === t ? ' on' : '') + '" data-cu="tr" data-v="' + t + '" title="' + esc(T.d) + '">' + T.e + ' ' + T.n + '</button>'; }).join('') + '</div>';
  h += '<p class="sub">Size at the start</p><div class="row">' + [[1, '1 province'], [3, '3 provinces'], [5, '5 provinces']].map(function (x) { return '<button type="button" class="sm' + (d.size === x[0] ? ' on' : '') + '" data-cu="size" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  h += '</div><div class="opts"><button type="button" class="gold" id="cuGo">Pick a place on the map →</button><button type="button" id="cuNo">Cancel</button></div>';
  modal(h);
  R.flag($('cuFlag'), d);
  var keep = function () { d.n = $('cuName').value.trim() || 'New Realm'; d.rn = $('cuRuler').value.trim() || 'Our founder'; };
  [].forEach.call(document.querySelectorAll('#modalBox [data-cu]'), function (b) {
    b.onclick = function () { keep(); var k = b.dataset.cu, v = b.dataset.v;
      if (k === '+') d[v] = Math.min(6, d[v] + 1); else if (k === '-') d[v] = Math.max(0, d[v] - 1);
      else if (k === 'pat' || k === 'size') d[k] = +v; else if (k === 'tr') d.tr = d.tr[0] === v ? [] : [v]; else d[k] = v;
      customDesigner(); };
  });
  $('cuName').oninput = function () { d.n = $('cuName').value; };
  $('cuGo').onclick = function () { keep(); closeModal(); G.pickMode = 'custom'; G.customP = -1; $('pickGo').disabled = true; $('pickGo').textContent = 'Start as ' + d.n; $('pickInfo').innerHTML = '🚩 <b>' + esc(d.n) + '</b>: tap any land province on the map to found your nation there. ' + (d.size > 1 ? 'It also takes up to ' + (d.size - 1) + ' provinces next to it.' : ''); hint('Tap a province on the map to place ' + d.n + '.', 4000); };
  $('cuNo').onclick = closeModal;
}
function colorNear(a, b) { if (!a || !b) return false; var h = function (c, k) { return parseInt(c.slice(1 + k * 2, 3 + k * 2), 16); }; var d = 0; for (var k = 0; k < 3; k++) d += Math.abs(h(a, k) - h(b, k)); return d < 90; }
function customSpot(i) {
  var d = G.custom; if (!d) return;
  var why = CB.customCheck(i); if (why) { $('pickInfo').textContent = why; return; }
  G.customP = i; R.sel = i; R.hiProvs = CB.customLands(i, d.size); R.dirty = true;
  var o = CB.S.pv[i].o;
  $('pickInfo').innerHTML = '🚩 <b>' + esc(d.n) + '</b> will start in <b>' + esc(P[i].n) + '</b>' + (R.hiProvs.length > 1 ? ' and ' + (R.hiProvs.length - 1) + ' more province' + (R.hiProvs.length > 2 ? 's' : '') : '') + (o ? ', taken from ' + esc(NS[o].n) + '. They will sign a 5-year truce with you.' : ', on empty land.') + ' Tap another province to move it, or press Start.' + (o && colorNear(d.c, NS[o].c) ? '<br>🎨 Your color looks a lot like ' + esc(NS[o].n) + '\'s. You could pick another in the designer so your land stands out.' : '');
  $('pickGo').disabled = false;
}
function startGame(id, extra) {
  var o = { diff: G.diff, start: G.start || 1300, fog: $('pickFog').checked && !!id, fair: !$('pickFair') || $('pickFair').checked };
  if (extra) for (var k in extra) o[k] = extra[k];
  CB.newGame(id, o);
  G.achGot = {};
  CB.S.paused = true; CB.S.speed = 2;
  G.screen = 'game';
  $('pick').classList.add('hide');
  ['top', 'modes', 'dock', 'zoom'].forEach(function (k) { $(k).classList.remove('hide'); });
  R.mode = 'pol'; R.sel = -1; R.selArmy = null; R.mapChanged();
  if (id) { R.shield($('meShield'), id); $('meName').textContent = NS[id].n; var c = CB.capitalOf(id); R.centerOn(c, 1.6); }
  else { $('meName').textContent = 'Watching'; $('meShield').getContext('2d').clearRect(0, 0, 60, 68); }
  layout(); hud(); closePanel();
  if (!opts.tutDone && id) setTimeout(tutorial, 400);
  else hint(id ? 'Press ▶ to start time. Tap your armies to move them.' : 'Press ▶ to watch history unfold.', 5000);
}
function resumeGame() {
  G.screen = 'game';
  $('title').classList.add('hide');
  ['top', 'modes', 'dock', 'zoom'].forEach(function (k) { $(k).classList.remove('hide'); });
  var id = CB.S.player;
  if (id) { R.shield($('meShield'), id); $('meName').textContent = NS[id].n; var c = CB.capitalOf(id); if (c >= 0) R.centerOn(c, 1.4); }
  R.mapChanged(); layout(); hud(); closePanel(); CB.S.paused = true;
}

// ---------------- HUD ----------------
function hud() {
  var S = CB.S; if (!S) return;
  $('date').textContent = CB.dateStr(S.day);
  var pb = $('pauseBtn'); pb.textContent = S.paused ? '▶' : '⏸'; pb.classList.toggle('paused', S.paused);
  [].forEach.call($('spd').children, function (i, k) { i.style.height = (6 + k * 3) + 'px'; i.classList.toggle('on', k < S.speed); });
  var id = S.player, c = $('chips');
  if (!id || !S.N[id].alive) { G.hudHtml = null; c.innerHTML = '<span class="chip">' + (id ? 'Your realm has fallen' : '👁 Watching the world') + '</span>'; return; }
  var n = S.N[id], inc = CB.income(id);
  var regs = CB.regsOf(id), fl = CB.forceLimit(id);
  var html =
    '<span class="chip" title="Gold">🪙 ' + fmt(n.gold) + ' <small class="' + (inc.net >= 0 ? 'pos' : 'neg') + '">' + sgn(inc.net, 1) + '</small></span>' +
    '<span class="chip" title="Manpower (men ready to recruit)">👥 ' + fmt(n.mp) + '</span>' +
    '<span class="chip" title="Army size / limit">⚔️ ' + regs + '/' + fl + '</span>' +
    '<span class="chip" title="Stability">⚖️ ' + sgn(n.stab) + '</span>' +
    '<button type="button" class="chip" id="envChip" title="Envoys busy / all">🕊️ ' + n.env.length + '/' + CB.envoys(id) + '</button>' +
    '<span class="chip wide" title="Prestige">⭐ ' + Math.round(n.pres) + '</span>' +
    '<span class="chip wide" title="Research levels">📜' + n.tech[0] + ' ⛵' + n.tech[1] + ' 🗡️' + n.tech[2] + '</span>';
  // only redraw when something changed, so a tap on the envoy chip is not lost
  if (html !== G.hudHtml) { c.innerHTML = html; G.hudHtml = html; }
  var wars = CB.warsOf(id).length; var wb = $('warBadge'); wb.classList.toggle('hide', !wars); wb.textContent = wars;
}

// ---------------- loop ----------------
var perf = { n: 0, sum: 0, done: false };
var lastHud = 0, lastPanel = 0, lastDraw = 0;
function simStep() {
  var S = CB.S; if (!S) return;
  var now = performance.now();
  var dt = Math.min(0.5, (now - (G.simLast || now)) / 1000); G.simLast = now;
  var modalOpen = !$('modal').classList.contains('hide');
  if (CB.Net && CB.Net.role === 'guest') { G.acc = 0; return; }
  if (G.screen !== 'game' || S.paused || (modalOpen && !(CB.Net && CB.Net.role))) { G.acc = 0; return; }
  G.acc += dt * SPEEDS[S.speed - 1];
  var n = 0;
  while (G.acc >= 1 && n < 16) { G.acc -= 1; CB.tick(); n++; if (performance.now() - now > 28) { G.acc = Math.min(G.acc, 1); break; } if (S.paused) break; }
  if (n) { G.ticked = true; R.dirty = true; }
}
setInterval(simStep, 40);
function loop(now) {
  requestAnimationFrame(loop);
  if (CB.Net && CB.Net.role === 'host') CB.Net.tickHost();
  var S = CB.S; if (!S) return;
  var running = G.screen === 'game' && !S.paused;
  if (G.ticked && CB.fogDirty && now - (G.fogAt || 0) > 1500) { CB.fogDirty = false; G.fogAt = now; R.mapChanged(); }
  if (G.ticked) { G.ticked = false; if (now - lastHud > 200) { hud(); lastHud = now; } if (now - lastPanel > 700) { refreshPanel(true); lastPanel = now; } updateBattleBox(); }
  var anim = running ? R.hq : (R.hq && R.selArmy && G.screen === 'game');
  var minGap = running ? (R.hq ? 40 : 60) : (R.dirty ? 16 : 80);
  if ((R.dirty || anim) && now - lastDraw >= minGap) {
    var gap = now - lastDraw; lastDraw = now; R.draw(now);
    // switch to Simple if frames come too slowly while time runs (measures the real frame gap, not just script time)
    if (!perf.done && !G.gfxChosen && running && R.hq && gap < 2000) { perf.n++; perf.sum += gap; if (perf.n >= 90) { var avg = perf.sum / perf.n; perf.n = 0; perf.sum = 0; if (avg > 110) { perf.done = true; R.setHq(false); toast('The game switched to Simple graphics to run faster. You can change it in the ☰ menu.', 'info'); } } }
  }
}
function setSpeed(v) { v = Math.max(1, Math.min(5, v)); if (CB.Net && CB.Net.role === 'guest') { CB.Net.cmdClock({ speed: v }); return; } CB.S.speed = v; hud(); if (CB.Net && CB.Net.role === 'host') CB.Net.clockChanged(); }
function pause(on) { var S = CB.S; var v = on === undefined ? !S.paused : on; if (CB.Net && CB.Net.role === 'guest') { if (on === undefined) CB.Net.cmdClock({ paused: v }); return; } S.paused = v; G.acc = 0; hud(); if (CB.Net && CB.Net.role === 'host') CB.Net.clockChanged(); }

// ---------------- input ----------------
var ptrs = {}, drag = null, pinch = null, moved = false, downAt = 0, armyDrag = null;
function dropArmy() {
  var S = CB.S, d = armyDrag, i = d.to, a0 = d.list[0]; R.pathPreview = null;
  if (i < 0 || i === a0.p) { selectArmy(a0); return; }
  // armies dragged together from one spot march as one
  var here = d.list.filter(function (a) { return a.p === a0.p && !a.path.length && S.A.indexOf(a) >= 0; });
  if (here.length > 1 && here.indexOf(a0) >= 0) CB.joinArmies(a0, here.filter(function (o) { return o !== a0; }));
  if (CB.moveArmy(a0, i)) { snd('march'); selectArmy(a0); }
  else toast('Your army cannot reach ' + P[i].n + '. You may need permission to cross, or a sea route.', 'info');
  R.dirty = true;
}
function bindInput() {
  var cv = $('map');
  cv.addEventListener('pointerdown', function (e) {
    cv.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(ptrs);
    if (ids.length === 1) {
      drag = { x: e.clientX, y: e.clientY, cx: R.cam.x, cy: R.cam.y }; moved = false; downAt = performance.now(); armyDrag = null;
      // pressing on one of our armies starts an army drag instead of moving the map
      var tk = G.screen === 'game' && R.tokenAt(e.clientX, e.clientY);
      if (tk) { var own = tk.list.filter(function (a) { return a.o === CB.S.player && !a.ret && !CB.inBattle(a); }); if (own.length) armyDrag = { list: own, x: e.clientX, y: e.clientY, on: false, to: -1 }; }
    }
    else if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: R.cam.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; drag = null; moved = true; }
  });
  cv.addEventListener('pointermove', function (e) {
    if (ptrs[e.pointerId]) { ptrs[e.pointerId].x = e.clientX; ptrs[e.pointerId].y = e.clientY; }
    var ids = Object.keys(ptrs);
    if (pinch && ids.length >= 2) {
      var a = ptrs[ids[0]], b = ptrs[ids[1]]; var d = Math.hypot(a.x - b.x, a.y - b.y);
      var f = (pinch.z * d / pinch.d) / R.cam.z; R.zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, f);
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; R.cam.x -= (mx - pinch.mx) / R.cam.z; R.cam.y -= (my - pinch.my) / R.cam.z; pinch.mx = mx; pinch.my = my; R.clampCam(); R.dirty = true;
      return;
    }
    if (armyDrag && drag) {
      if (!armyDrag.on && Math.abs(e.clientX - armyDrag.x) + Math.abs(e.clientY - armyDrag.y) > 10) { armyDrag.on = true; moved = true; R.selArmy = armyDrag.list[0].id; R.dirty = true; }
      if (armyDrag.on) {
        var i = R.pick(e.clientX, e.clientY), a0 = armyDrag.list[0];
        if (i !== armyDrag.to) { armyDrag.to = i; var r = i >= 0 && i !== a0.p ? CB.pathTo(a0, i) : null; R.pathPreview = r ? { from: a0.p, path: r.path, ok: true, days: Math.round(r.days) } : null; }
        R.dirty = true;
      }
      return;
    }
    if (drag) {
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 7) { moved = true; cv.classList.add('drag'); }
      if (moved) { R.cam.x = drag.cx - dx / R.cam.z; R.cam.y = drag.cy - dy / R.cam.z; R.clampCam(); R.dirty = true; }
      return;
    }
    if (e.pointerType === 'mouse') hover(e.clientX, e.clientY);
  });
  var up = function (e) {
    var wasTap = drag && !moved && Object.keys(ptrs).length === 1;
    delete ptrs[e.pointerId]; cv.classList.remove('drag');
    if (Object.keys(ptrs).length < 2) pinch = null;
    if (armyDrag && armyDrag.on && drag) dropArmy();
    else if (wasTap) tap(e.clientX, e.clientY, e.button === 2);
    armyDrag = null;
    if (!Object.keys(ptrs).length) drag = null;
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; drag = null; pinch = null; if (armyDrag) { armyDrag = null; R.pathPreview = null; R.dirty = true; } });
  cv.addEventListener('pointerleave', function () { $('tip').classList.add('hide'); if (R.hover >= 0) { R.hover = -1; R.dirty = true; } });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); R.zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.18 : 1 / 1.18); }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (G.screen !== 'game' || e.target.tagName === 'INPUT') return;
    if (!$('modal').classList.contains('hide')) { if (e.key === 'Escape') closeModal(); return; }
    var k = e.key;
    if (k === ' ') { e.preventDefault(); pause(); }
    else if (k >= '1' && k <= '5') setSpeed(+k);
    else if (k === '+' || k === '=') R.zoomAt(innerWidth / 2, innerHeight / 2, 1.25);
    else if (k === '-' || k === '_') R.zoomAt(innerWidth / 2, innerHeight / 2, 0.8);
    else if (k === 'Escape') { if (R.selArmy) { R.selArmy = null; R.dirty = true; closePanel(); } else closePanel(); }
    else if (/^Arrow|^[wasd]$/i.test(k)) { var s = 80 / R.cam.z; if (k === 'ArrowLeft' || k === 'a') R.cam.x -= s; if (k === 'ArrowRight' || k === 'd') R.cam.x += s; if (k === 'ArrowUp' || k === 'w') R.cam.y -= s; if (k === 'ArrowDown' || k === 's') R.cam.y += s; R.clampCam(); R.dirty = true; e.preventDefault(); }
    else if (k === 'm') { var ms = ['pol', 'dip', 'ter', 'dev', 'rel', 'trade', 'ally']; setMode(ms[(ms.indexOf(R.mode) + 1) % ms.length]); }
    else if (k === 'r') openPanel('realm');
    else if (k === 'Tab' || k === '.' || k === ',') { e.preventDefault(); cycleArmy(k === ',' || e.shiftKey ? -1 : 1); }
    else if (k === 'f') openPanel('armies');
    else if (k === 't' && CB.S.player) openPanel('lands');
    else if (k === 'e' && CB.S.player) openPanel('envoys');
  });
}
var hoverT = 0;
function hover(x, y) {
  var now = performance.now(); if (now - hoverT < 50) return; hoverT = now;
  var i = R.pick(x, y); var tip = $('tip');
  if (i !== R.hover) { R.hover = i; R.dirty = true; }
  if (i < 0) { tip.classList.add('hide'); R.pathPreview = null; return; }
  var S = CB.S, pv = S.pv[i];
  var t = P[i].n + (pv.o ? ' · ' + NS[pv.o].n : P[i].x ? ' · wasteland' : ' · empty land');
  if (S.fog && CB.localId() && !CB.known(CB.localId(), i)) t = 'Unknown land';
  if (pv.c && pv.c !== pv.o) t += ' (held by ' + (pv.c === 'REB' ? 'rebels' : NS[pv.c].n) + ')';
  var a = R.selArmy && CB.armyById(R.selArmy);
  if (a && a.o === S.player && i !== a.p) {
    var r = CB.pathTo(a, i);
    R.pathPreview = r ? { from: a.p, path: r.path, ok: true, days: Math.round(r.days + (a.ed ? a.ed - a.prog : 0)) } : null;
    t += r ? ' · ' + Math.round(r.days) + ' days' : ' · can\'t go there';
    R.dirty = true;
  } else R.pathPreview = null;
  tip.textContent = t; tip.style.left = (x + 14) + 'px'; tip.style.top = (y + 12) + 'px'; tip.classList.remove('hide');
}
function tap(x, y, right) {
  if (G.screen === 'pick' && G.pickMode === 'custom') { customSpot(R.pick(x, y)); return; }
  if (G.screen === 'pick') { var ip = R.pick(x, y); if (ip >= 0 && CB.S.pv[ip].o) { G.pickId = CB.topLord(CB.S.pv[ip].o) === CB.S.pv[ip].o ? CB.S.pv[ip].o : CB.S.pv[ip].o; listPick(); pickInfo(G.pickId); R.sel = ip; R.dirty = true; } return; }
  if (G.screen !== 'game') return;
  var S = CB.S;
  // battle icon?
  var bt = S.battles.find(function (b) { var p = R.worldToScreen(P[b.p].lx, P[b.p].ly); return Math.hypot(p[0] - x, p[1] - 16 - y) < 22; });
  var fl = R.fleetAt(x, y), sf = R.selFleet && CB.fleetById(R.selFleet);
  if (fl && !(sf && fl.id === sf.id)) { selectFleet(fl); return; }
  if (fl && sf && fl.id === sf.id) { R.selFleet = null; R.dirty = true; closePanel(); return; }
  if (sf && sf.o === CB.localId()) {
    var ip2 = R.pick(x, y);
    if (ip2 >= 0) { if (!P[ip2].co) { toast('Fleets sail to coastal provinces. Tap a province by the sea.', 'info'); return; } if (CB.moveFleet(sf, ip2)) { snd('sail'); R.fleetPreview = null; R.dirty = true; refreshPanel(); } else toast('Our fleet cannot reach ' + P[ip2].n + '. Crossing open ocean needs Seafaring 7.', 'info'); return; }
  }
  var a = R.armyAt(x, y);
  var sel = R.selArmy && CB.armyById(R.selArmy);
  if (a && (!sel || a.o === S.player || !right)) {
    if (sel && a.id === sel.id) { R.selArmy = null; R.dirty = true; closePanel(); return; }
    if (sel && sel.o === S.player && a.o !== S.player) { /* clicking an enemy army with ours selected: attack it */ if (CB.moveArmy(sel, a.p)) { snd('click'); R.dirty = true; refreshPanel(); return; } }
    selectArmy(a); return;
  }
  if (bt) { G.battleId = bt.id; updateBattleBox(true); return; }
  var i = R.pick(x, y);
  if (sel && sel.o === S.player && i >= 0) {
    if (i === sel.p && !sel.path.length) { openProv(i); return; }
    if (CB.moveArmy(sel, i)) { snd('march'); R.pathPreview = null; R.dirty = true; refreshPanel(); }
    else toast(sel.ret ? 'This army is retreating and cannot take orders.' : CB.inBattle(sel) ? 'This army is fighting a battle.' : 'Your army cannot reach ' + P[i].n + '. You may need permission to cross, or a sea route.', 'info');
    return;
  }
  if (i < 0) { R.sel = -1; R.selArmy = null; R.selFleet = null; R.dirty = true; closePanel(); return; }
  openProv(i);
}
function myArmies() { var S = CB.S; return S.A.filter(function (a) { return a.o === S.player && a.regs.length; }); }
function cycleArmy(d) {
  var l = myArmies(); if (!l.length) { toast('You have no armies right now. Recruit some in the Armies list.', 'info'); return; }
  var i = l.findIndex(function (a) { return a.id === R.selArmy; });
  var a = l[(i < 0 ? (d > 0 ? 0 : l.length - 1) : (i + d + l.length) % l.length)];
  R.centerOn(a.p); selectArmy(a);
}
// recruit buttons with a how-many picker (1, 3, 5 or 10 at a time)
function recruitBlock(p, noQueue) {
  var S = CB.S, me = S.player, n = G.rn || 1, h = '<div class="rn"><span class="sub">How many:</span>';
  [1, 3, 5, 10].forEach(function (k) { h += B(btn(String(k), function () { G.rn = k; }, 'sm' + (n === k ? ' on' : ''))); });
  h += '</div><div class="row">';
  ['i', 'c', 'a'].forEach(function (t) {
    var r = CB.canRecruit(me, p, t), u = CB.UNIT[t];
    h += B(btn((t === 'i' ? '🛡️ ' : t === 'c' ? '🐎 ' : '💣 ') + u.n + (n > 1 ? ' ×' + n : '') + '<small>' + (r.ok ? (u.cost * n) + ' gold · ' + fmt(1000 * n) + ' men' : esc(r.why)) + '</small>', function () {
      var res = CB.recruitMany(me, p, t, n); if (!res.ok) return { why: res.why };
      snd('coin'); toast('Training ' + res.n + ' ' + u.n.toLowerCase() + ' in ' + P[p].n + '. Ready in 30 days.' + (res.n < n ? ' Only ' + res.n + ' of ' + n + ': ' + res.why.toLowerCase() : ''), 'good', p);
    }, 'rbtn', !r.ok));
  });
  h += '</div>';
  var q = S.queue.filter(function (x) { return x.p === p && x.o === me; });
  if (q.length && !noQueue) h += '<p class="sub">Training here: ' + queueText(q) + '</p>';
  return h;
}
function queueText(q) {
  var g = {}; q.forEach(function (x) { var k = x.t + '|' + x.done; g[k] = (g[k] || 0) + 1; });
  return Object.keys(g).map(function (k) { var t = k.split('|'); return g[k] + ' ' + CB.UNIT[t[0]].n.toLowerCase() + ' (' + Math.max(0, +t[1] - CB.S.day) + ' days)'; }).join(', ');
}
function armyStatus(a) {
  var S = CB.S;
  if (CB.inBattle(a)) return ['Fighting', 'r'];
  if (a.ret) return ['Retreating', 'y'];
  if (a.path.length) return ['Marching to ' + P[a.path[a.path.length - 1]].n, 'b'];
  if (S.sieges[a.p] && CB.hostileToProvince(a, a.p)) return ['Besieging ' + Math.round(S.sieges[a.p].prog) + '%', 'y'];
  return ['Camped', ''];
}
function armiesPanel() {
  var S = CB.S, me = S.player; if (!me || !S.N[me].alive) return null;
  head('Our armies', me);
  var list = myArmies(), regs = 0, men = 0;
  list.forEach(function (a) { regs += a.regs.length; men += CB.menOf(a); });
  var fl = CB.forceLimit(me), n = S.N[me];
  var h = '<div class="kv"><b>Soldiers</b><span>⚔️ ' + fmt(men) + ' men in ' + list.length + ' armies</span><b>Regiments</b><span>' + regs + ' of ' + fl + ' you can pay for easily' + (regs > fl ? ' <span class="tag r">over the limit, costs more</span>' : '') + '</span><b>Ready to recruit</b><span>👥 ' + fmt(n.mp) + ' men · 🪙 ' + Math.floor(n.gold) + ' gold</span></div>';
  h += '<div class="bar"><i style="width:' + Math.min(100, Math.round(regs / Math.max(1, fl) * 100)) + '%;background:' + (regs > fl ? '#e5534b' : 'var(--gold)') + '"></i></div>';
  // recruit
  var own = CB.provsOf(me).filter(function (i) { return S.pv[i].c === me; }).sort(function (a, b) { return S.pv[b].d - S.pv[a].d; });
  if (G.rp === undefined || own.indexOf(G.rp) < 0) G.rp = CB.recruitSpot(me);
  h += '<div class="sec"><h3>Recruit</h3>';
  if (G.rp >= 0) {
    h += '<label class="sub" for="rpSel">Train them in</label> <select id="rpSel" class="sel">' + own.map(function (i) { return '<option value="' + i + '"' + (i === G.rp ? ' selected' : '') + '>' + esc(P[i].n) + (i === CB.capitalOf(me) ? ' (capital)' : '') + (S.sieges[i] ? ' (under siege)' : '') + '</option>'; }).join('') + '</select>';
    h += recruitBlock(G.rp, true);
  } else h += '<p class="sub">You have no free province to recruit in.</p>';
  var q = S.queue.filter(function (x) { return x.o === me; });
  if (q.length) { var byP = {}; q.forEach(function (x) { (byP[x.p] = byP[x.p] || []).push(x); }); h += '<p class="sub">Training: ' + Object.keys(byP).map(function (p) { return esc(P[p].n) + ': ' + queueText(byP[p]); }).join(' · ') + '</p>'; }
  h += '</div>';
  // armies
  h += '<div class="sec"><h3>Armies</h3>';
  if (!list.length) h += '<p class="sub">No armies yet. Recruit some above.</p>';
  else {
    var stack = {}; list.forEach(function (a) { if (!a.path.length && !a.ret && !CB.inBattle(a)) (stack[a.p] = stack[a.p] || []).push(a); });
    var canJoin = Object.keys(stack).some(function (p) { return stack[p].length > 1; });
    var allAuto = list.every(function (a) { return a.auto; });
    h += '<div class="row">' + (canJoin ? B(btn('🔗 Join armies that share a province', function () { return CB.joinStacks(me); }, 'sm')) : '') + B(btn(allAuto ? '🤖 Stop the computer leading them' : '🤖 Let the computer lead all', function () { return CB.setAllAuto(me, !allAuto); }, 'sm' + (allAuto ? ' on' : ''))) + '</div><div class="list" style="margin-top:8px">';
    list.forEach(function (a) {
      var st = armyStatus(a), cnt = { i: 0, c: 0, a: 0 }, mor = 0, mm = CB.maxMorale(a.o);
      a.regs.forEach(function (r) { cnt[r.t]++; mor += Math.max(0, r.m); }); var mf = mor / (mm * a.regs.length);
      handlers.push(function () { R.centerOn(a.p, 1.6); selectArmy(a); });
      h += '<button type="button" class="item" data-h="' + (handlers.length - 1) + '"><span class="grow"><b>' + fmt(CB.menOf(a)) + ' men in ' + esc(P[a.p].n) + '</b><small>🛡️ ' + cnt.i + ' · 🐎 ' + cnt.c + ' · 💣 ' + cnt.a + ' · morale ' + Math.round(mf * 100) + '%' + (a.auto ? ' · 🤖' : '') + '</small><span class="bar" style="height:4px"><i style="width:' + Math.round(mf * 100) + '%;background:' + (mf > 0.6 ? '#6fd36a' : mf > 0.3 ? '#f0c040' : '#e5534b') + '"></i></span></span><span class="tag ' + st[1] + '">' + esc(st[0]) + '</span></button>';
    });
    h += '</div>';
  }
  h += '<p class="sub">Tip: press Tab to jump from army to army, or drag an army onto a province to march.</p></div>';
  h += navySec(me);
  h += '<div class="row">' + B(btn('💰 Hire soldiers', function () { openPanel('realm', 'court'); }, 'sm')) + B(btn('⭐ Generals', function () { openPanel('realm', 'court'); }, 'sm')) + '</div>';
  return h;
}
function shipBlock(p) {
  var me = CB.localId(), n = G.sn || 1, h = '<div class="rn"><span class="sub">How many:</span>';
  [1, 3, 5, 10].forEach(function (k) { h += B(btn(String(k), function () { G.sn = k; }, 'sm' + (n === k ? ' on' : ''))); });
  h += '</div><div class="row">';
  ['w', 'l'].forEach(function (t) {
    var r = CB.canBuildShip(me, p, t), u = CB.SHIP[t];
    h += B(btn((t === 'w' ? '🚢 ' : '⛵ ') + CB.shipName(t) + (n > 1 ? ' ×' + n : '') + '<small>' + (r.ok ? (u.cost * n) + ' gold · ' + (t === 'w' ? 'strong in battle' : 'fast, good at blockades') : esc(r.why)) + '</small>', function () {
      var res = CB.buildShips(me, p, t, n); if (!res.ok) return { why: res.why };
      snd('coin'); toast('Building ' + res.n + ' ' + CB.shipName(t).toLowerCase() + ' in ' + P[p].n + '.', 'good', p);
    }, 'rbtn', !r.ok));
  });
  return h + '</div>';
}
function navySec(me) {
  var S = CB.S, fl = CB.fleetsOf(me), ships = CB.shipsOf(me), lim = CB.navalLimit(me);
  var h = '<div class="sec"><h3>⚓ Navy: ' + ships + ' ships (ports can keep ' + lim + ')</h3>';
  if (!lim) return h + '<p class="sub">We have no coast, so we cannot build ships.</p></div>';
  var ports = CB.provsOf(me).filter(function (i) { return P[i].co && S.pv[i].c === me; }).sort(function (a, b) { return S.pv[b].d - S.pv[a].d; });
  if (G.fp === undefined || ports.indexOf(G.fp) < 0) G.fp = CB.bestPort(me);
  if (G.fp >= 0) h += '<label class="sub" for="fpSel">Build ships in</label> <select id="fpSel" class="sel">' + ports.map(function (i) { return '<option value="' + i + '"' + (i === G.fp ? ' selected' : '') + '>' + esc(P[i].n) + ((S.pv[i].b & 8) ? ' (harbor)' : '') + '</option>'; }).join('') + '</select>' + shipBlock(G.fp);
  var q = (S.FQ || []).filter(function (x) { return x.o === me; }); if (q.length) h += '<p class="sub">In the shipyards: ' + q.length + ' ships, the next one in ' + Math.max(0, Math.min.apply(null, q.map(function (x) { return x.done - S.day; }))) + ' days.</p>';
  h += '<div class="list">';
  fl.forEach(function (f) {
    var w = f.ships.filter(function (x) { return x.t === 'w'; }).length, hp = 0; f.ships.forEach(function (x) { hp += x.h; }); hp = hp / Math.max(1, f.ships.length);
    handlers.push(function () { R.centerOn(f.p, 1.4); selectFleet(f); });
    h += '<button type="button" class="item" data-h="' + (handlers.length - 1) + '"><span class="grow"><b>' + f.ships.length + ' ships at ' + esc(P[f.p].n) + '</b><small>🚢 ' + w + ' · ⛵ ' + (f.ships.length - w) + ' · hulls ' + Math.round(hp * 100) + '%' + (CB.fleetLeader(f) ? ' · ⚓ ' + esc(CB.fleetLeader(f).n) : '') + '</small></span><span class="tag ' + (f.path.length ? 'b' : CB.blockaded(f.p) && f.o !== S.pv[f.p].o ? 'y' : '') + '">' + (f.ret ? 'Fleeing' : f.path.length ? 'Sailing' : CB.blockaded(f.p) && f.o !== S.pv[f.p].o ? 'Blockading' : 'In port') + '</span></button>';
  });
  h += '</div><p class="sub">Fleets fight enemy fleets, blockade enemy ports (no trade, faster sieges) and stop enemy armies crossing the sea.</p>';
  return h + '</div>';
}
function fleetPanel(id) {
  var S = CB.S, f = CB.fleetById(id), me = CB.localId();
  if (!f) { R.selFleet = null; return null; }
  var mine = f.o === me;
  head(mine ? 'Our fleet' : 'Fleet of ' + NS[f.o].n, f.o);
  var w = f.ships.filter(function (x) { return x.t === 'w'; }).length, hp = 0; f.ships.forEach(function (x) { hp += x.h; }); hp = hp / Math.max(1, f.ships.length);
  var h = '<div class="kv"><b>Ships</b><span>🚢 ' + w + ' ' + CB.shipName('w').toLowerCase() + ' · ⛵ ' + (f.ships.length - w) + ' ' + CB.shipName('l').toLowerCase() + '</span><b>Hulls</b><span>' + Math.round(hp * 100) + '%</span><b>Fighting power</b><span>' + Math.round(CB.fleetPower(f)) + '</span><b>Blockade power</b><span>' + CB.blockPower(f).toFixed(1) + '</span></div>';
  var st = f.ret ? '🏃 Fleeing to ' + esc(P[f.path[f.path.length - 1]].n) : f.path.length ? '⛵ Sailing to ' + esc(P[f.path[f.path.length - 1]].n) + ' (' + CB.fleetEta(f) + ' days)' : CB.blockaded(f.p) && S.pv[f.p].o !== f.o ? '⛓ Blockading ' + esc(P[f.p].n) : '⚓ At ' + esc(P[f.p].n);
  h += '<p>' + st + '</p>';
  var ld = CB.fleetLeader(f); if (ld) h += '<p>' + (ld.fam ? '⭐ ' : '⚓ ') + 'Admiral <b>' + esc(ld.n) + '</b> (skill ' + ld.sk + ')</p>';
  if (mine) {
    var adm = CB.leadersOf(me, 'a');
    if (adm.length) { h += '<div class="row"><span class="sub" style="flex:none">Admiral:</span>'; adm.forEach(function (l) { h += B(btn((l.fam ? '⭐ ' : '') + esc(l.n) + ' (' + l.sk + ')', function () { return CB.assignLeader(l.id, f.id); }, 'sm' + (f.ldr === l.id ? ' on' : ''))); }); h += '</div>'; }
    var others = (S.F || []).filter(function (x) { return x !== f && x.o === me && x.p === f.p && !x.path.length; });
    h += '<div class="row">';
    if (f.path.length && !f.ret) h += B(btn('✋ Stop', function () { return CB.stopFleet(f); }));
    h += B(btn('🏠 Sail home', function () { if (!CB.fleetHome(f)) return { why: 'No safe port in reach.' }; }));
    if (f.ships.length > 1) h += B(btn('✂️ Split in half', function () { CB.splitFleet(f); }));
    if (others.length) h += B(btn('🔗 Join ' + others.length + ' other' + (others.length > 1 ? 's' : ''), function () { CB.mergeFleets(f, others); }));
    h += '</div>';
    var pv = S.pv[f.p]; if (pv.o === me && pv.c === me && !f.path.length) h += '<div class="sec"><h3>Build more ships here</h3>' + shipBlock(f.p) + '</div>';
    h += '<div class="row">' + B(btn('Scrap the fleet', function () { confirmBox('Scrap these ' + f.ships.length + ' ships for good?', 'Scrap', function () { CB.scrapFleet(f); R.selFleet = null; closePanel(); R.dirty = true; }); }, 'red sm')) + '</div>';
    h += '<p class="sub">Tap a province by the sea to sail there. Park the fleet next to an enemy port at war to blockade it.</p>';
  } else h += '<div class="row">' + natItem(f.o) + '</div>';
  return h;
}
function selectFleet(f) { R.selFleet = f.id; R.selArmy = null; R.sel = -1; R.dirty = true; openPanel('fleet', f.id); if (f.o === CB.localId()) hint('Tap a province by the sea to sail there.', 3000); }
function selectArmy(a) { R.selArmy = a.id; R.selFleet = null; R.sel = -1; R.dirty = true; openPanel('army', a.id); if (a.o === CB.S.player) hint('Tap any province to march there.', 3000); }
function setMode(m) { R.mode = m; R.mapChanged(); [].forEach.call($('modes').children, function (b) { b.classList.toggle('on', b.dataset.m === m); }); }

// ---------------- buttons ----------------
function bindUI() {
  $('tNew').onclick = function () { snd('click'); showPick(); };
  $('tContinue').onclick = function () { var sv = load(SAVE + 'auto'); if (!sv) return; try { CB.loadData(sv.data); CB.S.humans = []; resumeGame(); } catch (e) { alertBox('This save could not be loaded: ' + e.message); } };
  $('tLoad').onclick = function () { loadMenu(); };
  $('tHow').onclick = function () { howTo(); };
  $('tGfx').onclick = function () { toggleGfx(); };
  $('tSnd').onclick = function () { opts.snd = opts.snd === false; store(OPTS, opts); if (CB.Audio) { CB.Audio.setSfx(opts.snd); if (!opts.snd) CB.Audio.setMusic(false); else CB.Audio.setMusic(opts.music !== false); } sndLabel(); };
  $('pickSearch').oninput = listPick;
  $('pickBack').onclick = function () { showTitle(); CB.newGame(null, { noHist: true, start: G.start }); R.sel = -1; R.mapChanged(); };
  [].forEach.call(document.querySelectorAll('#pickStart button'), function (b) { b.onclick = function () { setPickStart(+b.dataset.start); }; });
  $('pickGo').onclick = function () { if (G.pickMode === 'custom') { if (G.custom && G.customP >= 0) { var c = {}; for (var k in G.custom) c[k] = G.custom[k]; c.p = G.customP; c.id = 'CU1'; G.pickMode = ''; R.hiProvs = null; startGame('CU1', { custom: c }); } return; } if (G.pickId) startGame(G.pickId); };
  $('pickWatch').onclick = function () { startGame(null); };
  [].forEach.call(document.querySelectorAll('[data-diff]'), function (b) { b.onclick = function () { G.diff = b.dataset.diff; [].forEach.call(document.querySelectorAll('[data-diff]'), function (x) { x.classList.toggle('on', x === b); }); }; });
  $('pauseBtn').onclick = function () { pause(); };
  $('slowBtn').onclick = function () { setSpeed(CB.S.speed - 1); };
  $('fastBtn').onclick = function () { setSpeed(CB.S.speed + 1); };
  $('menuBtn').onclick = function () { gameMenu(); };
  $('muteBtn').onclick = function () { var on = opts.snd === false; opts.snd = on; opts.music = on; store(OPTS, opts); if (CB.Audio) { CB.Audio.setSfx(on); CB.Audio.setMusic(on); } sndLabel(); };
  $('tMus').onclick = function () { opts.music = opts.music === false; if (opts.music && opts.snd === false) opts.snd = true; store(OPTS, opts); if (CB.Audio) { CB.Audio.setSfx(opts.snd !== false); CB.Audio.setMusic(opts.music); } sndLabel(); };
  $('tAch').onclick = function () { achModal(); };
  $('tFriends').onclick = function () { if (CB.Net) friendsMenu(); };
  $('pickCustom').onclick = function () { customDesigner(); };
  $('pickFair').onchange = function () { listPick(); };
  $('me').onclick = function () { if (CB.S.player) openPanel('realm'); };
  $('chips').addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('#envChip'); if (t && CB.S.player) openPanel('envoys'); });
  $('realmBtn').onclick = function () { if (CB.S.player) openPanel('realm'); else openPanel('ledger'); };
  $('warsBtn').onclick = function () { openPanel('wars'); };
  $('armiesBtn').onclick = function () { if (CB.S.player) openPanel('armies'); };
  $('landsBtn').onclick = function () { if (CB.S.player) { if (G.landOpen === undefined) G.landOpen = -1; openPanel('lands'); } };
  $('logBtn').onclick = function () { openPanel('log'); };
  $('zin').onclick = function () { R.zoomAt(innerWidth / 2, innerHeight / 2, 1.4); };
  $('zout').onclick = function () { R.zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.4); };
  $('homeBtn').onclick = function () { var id = CB.S.player; if (id) { var c = CB.capitalOf(id); if (c >= 0) R.centerOn(c, 1.4); } };
  [].forEach.call($('modes').children, function (b) { b.onclick = function () {
    var md = $('modes');
    // on small screens the modes fold into one button: tap it to open the list, tap a mode to pick it
    if (innerWidth <= 700 && !md.classList.contains('open')) { md.classList.add('open'); return; }
    md.classList.remove('open'); setMode(b.dataset.m);
  }; });
  $('pClose').onclick = function () { closePanel(); if (R.selArmy || R.selFleet) { R.selArmy = null; R.selFleet = null; R.dirty = true; } };
  $('pBack').onclick = function () { G.stack.pop(); var top = G.stack.pop(); if (top) openPanel(top.t, top.a); else closePanel(); };
}
function gfxLabel() { $('tGfx').textContent = 'Graphics: ' + (R.hq ? 'Fancy' : 'Simple'); }
function sndLabel() { $('tSnd').textContent = opts.snd === false ? '🔇 Sounds off' : '🔊 Sounds on'; $('tMus').textContent = opts.music === false || opts.snd === false ? '🎵 Music off' : '🎵 Music on'; $('muteBtn').textContent = opts.snd === false ? '🔇' : '🔊'; }
function toggleGfx() { R.setHq(!R.hq); opts.gfx = R.hq ? 'fancy' : 'simple'; G.gfxChosen = true; store(OPTS, opts); gfxLabel(); }

// ---------------- toasts, hints, modals ----------------
function toast(t, kind, p) {
  var box = $('toasts'); var d = document.createElement('div'); d.className = kind || ''; d.textContent = t;
  d.onclick = function () { if (p >= 0) { R.centerOn(p, 1.6); openProv(p); } d.remove(); };
  box.appendChild(d); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(function () { d.style.opacity = '0'; setTimeout(function () { d.remove(); }, 450); }, kind === 'war' ? 8000 : 4500);
}
var hintT = 0;
function hint(t, ms) { var h = $('hint'); h.textContent = t; h.classList.remove('hide'); clearTimeout(hintT); hintT = setTimeout(function () { h.classList.add('hide'); }, ms || 3000); }
function modal(html, cls) { $('modalBox').innerHTML = html; $('modal').classList.remove('hide'); }
function closeModal() { $('modal').classList.add('hide'); }
function alertBox(t) { modal('<h2>Crown &amp; Banner</h2><p>' + esc(t) + '</p><div class="opts"><button type="button" class="gold" id="mOk">OK</button></div>'); $('mOk').onclick = closeModal; }
function confirmBox(t, yes, cb) { modal('<h2>Are you sure?</h2><p>' + esc(t) + '</p><div class="opts"><button type="button" class="red" id="mYes">' + esc(yes) + '</button><button type="button" id="mNo">Cancel</button></div>'); $('mYes').onclick = function () { closeModal(); cb(); }; $('mNo').onclick = closeModal; }
function showEvent(ev, text, ctx) {
  var h = '<h2><span>' + ev.e + '</span>' + esc(ev.t) + '</h2><p>' + esc(text) + '</p><div class="opts">';
  ev.o.forEach(function (o, k) { h += '<button type="button" data-k="' + k + '">' + esc(o.t) + '</button>'; });
  modal(h + '</div><p class="sub" id="mRes"></p>');
  [].forEach.call(document.querySelectorAll('#modalBox [data-k]'), function (b) {
    b.onclick = function () { var r = ev.remote ? ev.remote(+b.dataset.k) : CB.applyEvent(ev, +b.dataset.k, ctx, CB.localId()); closeModal(); if (r) toast(ev.e + ' ' + r, 'info'); hud(); R.mapChanged(); refreshPanel(); };
  });
}
function termsText(terms) {
  if (terms.white) return 'No one gives anything up.';
  var t = [];
  if (terms.provs && terms.provs.length) t.push('Provinces: ' + terms.provs.map(function (p) { return P[p].n; }).join(', '));
  if (terms.gold) t.push(terms.gold + ' gold');
  if (terms.vassal) t.push('becoming a vassal');
  return t.join('; ');
}
function showPeaceOffer(w, side, terms, from, concession) {
  var me = CB.S.player;
  var meWins = (side === 'A' ? w.A : w.D).indexOf(me) >= 0;
  var h = '<h2>🕊️ ' + esc(NS[from].n) + ' wants peace</h2>';
  h += '<p>' + (terms.white ? 'They offer a white peace: the war ends and nothing changes.' : meWins ? 'They offer to give us: <b>' + esc(termsText(terms)) + '</b>.' : 'They demand: <b>' + esc(termsText(terms)) + '</b>.') + '</p>';
  h += '<p class="sub">War score: ' + (side === 'A' ? w.ws : -w.ws) * (meWins ? 1 : -1) + ' in our favor.</p>';
  h += '<div class="opts"><button type="button" class="gold" id="mYes">Accept peace</button><button type="button" id="mNo">Refuse and keep fighting</button></div>';
  modal(h);
  $('mYes').onclick = function () { closeModal(); if (CB.S.wars.indexOf(w) >= 0) CB.makePeace(w, side, terms); hud(); R.mapChanged(); refreshPanel(); };
  $('mNo').onclick = function () { closeModal(); CB.addOm(from, me, -5); };
}
function askAlliance(from) {
  var h = '<h2>🤝 ' + esc(NS[from].n) + ' asks for an alliance</h2><p>Allies join each other\'s defensive wars and can be called into your wars.</p><p class="sub">Their opinion of us: ' + CB.opinion(from, CB.S.player) + '</p>';
  modal(h + '<div class="opts"><button type="button" class="gold" id="mYes">Accept the alliance</button><button type="button" id="mNo">Decline politely</button></div>');
  $('mYes').onclick = function () { closeModal(); CB.ally(from, CB.S.player); toast('We are now allied with ' + NS[from].n + '.', 'good'); refreshPanel(); };
  $('mNo').onclick = function () { closeModal(); CB.addOm(from, CB.S.player, -10); };
}
function showDead() {
  modal('<h2>👑 Your realm has fallen</h2><p>' + esc(NS[CB.S.player].n) + ' has been conquered. History goes on without you.</p><div class="opts"><button type="button" id="mWatch">Keep watching</button><button type="button" class="gold" id="mNew">New game</button></div>');
  $('mWatch').onclick = function () { closeModal(); CB.S.player = null; hud(); };
  $('mNew').onclick = function () { closeModal(); showPick(); };
}
function showEnd() {
  var S = CB.S; var ids = CB.NIDS.filter(function (id) { return S.N[id].alive; }).sort(function (a, b) { return CB.scoreOf(b) - CB.scoreOf(a); });
  var rank = S.player ? ids.indexOf(S.player) + 1 : 0;
  var h = '<h2>⌛ The year ' + CB.END_Y + '</h2><p>' + (CB.END_Y - (S.sy || 1453)) + ' years have passed.' + (rank ? ' ' + esc(NS[S.player].n) + ' finished <b>#' + rank + '</b> of ' + ids.length + ' nations.' : '') + '</p><ol class="sub">';
  ids.slice(0, 8).forEach(function (id) { h += '<li>' + esc(NS[id].n) + ' · score ' + CB.scoreOf(id) + '</li>'; });
  modal(h + '</ol><div class="opts"><button type="button" class="gold" id="mGo">Keep playing</button><button type="button" id="mNew">New game</button></div>');
  $('mGo').onclick = closeModal; $('mNew').onclick = function () { closeModal(); showPick(); };
}

// ---------------- panels ----------------
function openPanel(t, a) {
  var top = G.stack[G.stack.length - 1];
  if (!top || top.t !== t || top.a !== a) G.stack.push({ t: t, a: a });
  if (G.stack.length > 8) G.stack.shift();
  G.panel = { t: t, a: a };
  $('panel').classList.remove('hide');
  $('pBack').classList.toggle('hide', G.stack.length < 2);
  renderPanel();
  $('pbody').scrollTop = 0;
}
function closePanel() { $('panel').classList.add('hide'); G.panel = null; G.stack = []; if (R.selFleet) { R.selFleet = null; R.fleetPreview = null; R.dirty = true; } if (R.sel >= 0) { R.sel = -1; R.dirty = true; } R.hiProvs = null; }
function refreshPanel(auto) {
  if (!G.panel) return;
  if (auto && (G.panel.t === 'peace' || G.panel.t === 'log' || G.panel.t === 'nation-war')) return;
  if (auto && document.activeElement && $('panel').contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName)) return;
  var st = $('pbody').scrollTop; renderPanel(); $('pbody').scrollTop = st;
}
function head(title, shieldId) {
  $('pTitle').textContent = title;
  var c = $('pShield');
  if (shieldId) { c.classList.remove('hide'); R.shield(c, shieldId); } else c.classList.add('hide');
}
function btn(label, fn, cls, dis, title) { return { label: label, fn: fn, cls: cls || '', dis: dis, title: title }; }
var handlers = [];
function B(b) { handlers.push(b.fn); return '<button type="button" class="' + b.cls + '" data-h="' + (handlers.length - 1) + '"' + (b.dis ? ' disabled' : '') + (b.title ? ' title="' + esc(b.title) + '"' : '') + '>' + b.label + '</button>'; }
function bindHandlers() { [].forEach.call($('pbody').querySelectorAll('[data-h]'), function (el) { el.onclick = function (e) { e.stopPropagation(); snd('click'); var r = handlers[+el.dataset.h](); if (r && r.why) toast(r.why, 'info'); hud(); refreshPanel(); R.dirty = true; }; }); }
function natItem(id, extra) { handlers.push(function () { openPanel('nation', id); }); return '<button type="button" class="item" data-h="' + (handlers.length - 1) + '"><canvas width="44" height="50" data-shield="' + id + '"></canvas><span class="grow"><b>' + esc(NS[id] ? NS[id].n : 'Rebels') + '</b>' + (extra ? '<small>' + extra + '</small>' : '') + '</span></button>'; }
function drawShields() { [].forEach.call($('pbody').querySelectorAll('canvas[data-shield]'), function (c) { R.shield(c, c.dataset.shield); }); }
function renderPanel() {
  handlers = [];
  var p = G.panel, h = '';
  try {
    if (p.t === 'prov') h = provPanel(p.a);
    else if (p.t === 'army') h = armyPanel(p.a);
    else if (p.t === 'nation') h = nationPanel(p.a);
    else if (p.t === 'realm') h = realmPanel(p.a || 'over');
    else if (p.t === 'wars') h = warsPanel();
    else if (p.t === 'peace') h = peacePanel(p.a);
    else if (p.t === 'log') h = logPanel();
    else if (p.t === 'ledger') h = ledgerPanel();
    else if (p.t === 'armies') h = armiesPanel();
    else if (p.t === 'lands') h = landsPanel();
    else if (p.t === 'envoys') h = envoysPanel();
    else if (p.t === 'fleet') h = fleetPanel(p.a);
  } catch (e) { h = '<p>Something went wrong showing this panel.</p>'; if (window.console) console.error(e); }
  if (h === null) { closePanel(); return; }
  $('pbody').innerHTML = h;
  bindHandlers(); drawShields();
  if (p.t === 'envoys' && CB.S.player) { R.hiProvs = CB.S.N[CB.S.player].env.map(envoySpot).filter(function (x) { return x >= 0; }); R.dirty = true; } else if (G.hiEnv) R.hiProvs = null;
  G.hiEnv = p.t === 'envoys';
  var rps = $('rpSel'); if (rps) rps.onchange = function () { G.rp = +rps.value; refreshPanel(); };
  var fps = $('fpSel'); if (fps) fps.onchange = function () { G.fp = +fps.value; refreshPanel(); };
  [].forEach.call($('pbody').querySelectorAll('[data-sort]'), function (el) { el.onclick = function (e) { e.stopPropagation(); var k = el.dataset.sort; G.ledSort = G.ledSort === k ? k + '-' : k; refreshPanel(); }; });
  [].forEach.call($('pbody').querySelectorAll('tr[data-nat]'), function (el) { el.onclick = function () { openPanel('nation', el.dataset.nat); }; });
  [].forEach.call($('pbody').querySelectorAll('input[type=checkbox][data-pp]'), function (el) { el.onchange = function () { var pz = G.peace; var v = +el.dataset.pp; if (el.checked) pz.terms.provs.push(v); else pz.terms.provs = pz.terms.provs.filter(function (x) { return x !== v; }); refreshPanel(); }; });
}
function openProv(i) { R.sel = i; R.selArmy = null; R.dirty = true; openPanel('prov', i); }

// where an envoy works: the claimed province, or the target's capital
function envoySpot(e) { return e.k === 'fab' ? e.p : CB.capitalOf(e.t); }
function envoyText(e) { return e.k === 'imp' ? '🕊️ Improving relations with ' + NS[e.t].n : e.k === 'fab' ? '📜 Forging a claim on ' + P[e.p].n + ' (' + NS[e.t].n + ')' : '🫱 Annexing ' + NS[e.t].n; }
// every envoy in one list: what each one does, how far along it is, and ideas for free envoys
function envoysPanel() {
  var S = CB.S, me = S.player; if (!me || !S.N[me] || !S.N[me].alive) return null;
  var n = S.N[me], max = CB.envoys(me), free = max - n.env.length; head('Envoys', me);
  var h = '<div class="kv"><b>Envoys</b><span>🕊️ ' + n.env.length + ' busy · ' + free + ' free · ' + max + ' in all</span><b>Gold</b><span>🪙 ' + Math.floor(n.gold) + '</span></div>';
  h += '<p class="sub">You get one more envoy at Seafaring 5, and another at Seafaring 10. The places they work are lit up on the map.</p>';
  h += '<div class="sec"><h3>At work</h3>';
  if (!n.env.length) h += '<p class="sub">All your envoys are at home.</p>';
  h += '<div class="list">';
  n.env.forEach(function (e, k) {
    var pr = CB.envoyProgress(me, e), spot = envoySpot(e);
    var line = e.k === 'imp' ? (pr.full ? '✅ Relations are as good as they get (+100). Call this envoy back to use them somewhere else.' : 'Relations bonus +' + pr.v + ' of +100, rising 3 a month. ' + NS[e.t].n + ' thinks of us: ' + CB.opinion(e.t, me) + '.') : (e.k === 'fab' ? 'The claim is ready' : 'They join our realm') + ' on ' + CB.dateStr(pr.end) + ', in about ' + Math.max(1, Math.ceil(pr.left / 30)) + ' month' + (Math.ceil(pr.left / 30) === 1 ? '' : 's') + '.';
    h += '<div class="item" style="cursor:default;flex-wrap:wrap"><canvas width="44" height="50" data-shield="' + e.t + '"></canvas><span class="grow"><b>' + esc(envoyText(e)) + '</b><small>' + esc(line) + '</small><span class="bar" style="height:5px"><i style="width:' + Math.round(pr.f * 100) + '%;background:' + (pr.full ? '#6fd36a' : 'var(--gold)') + '"></i></span></span>';
    h += '<span class="row" style="width:100%;margin-top:4px">' + (spot >= 0 ? B(btn('📍 Show', function () { R.centerOn(spot, 1.5); }, 'sm')) : '') + B(btn('Open ' + esc(NS[e.t].n), function () { openPanel('nation', e.t); }, 'sm')) + B(btn('Call back', function () { if (e.k === 'imp') { CB.stopEnvoy(me, n.env.indexOf(e)); return; } confirmBox('Call this envoy back? The work so far is lost' + (e.k === 'fab' ? ', and the 25 gold is not paid back.' : ', and the gold is not paid back.'), 'Call back', function () { var x = n.env.indexOf(e); if (x >= 0) CB.stopEnvoy(me, x); refreshPanel(); }); }, 'sm' + (pr.full ? ' gold' : ''))) + '</span></div>';
  });
  h += '</div></div>';
  // ideas for free envoys
  h += '<div class="sec"><h3>' + (free > 0 ? 'Send a free envoy' : 'Ideas for when an envoy is free') + '</h3>';
  var busyImp = function (x) { return n.env.some(function (e) { return e.k === 'imp' && e.t === x; }); };
  var nb = CB.neighbors(me), pool = {};
  n.allies.concat(nb, CB.subjectsOf(me)).forEach(function (x) { if (S.N[x] && S.N[x].alive && x !== me && !CB.atWar(me, x) && !busyImp(x) && ((S.N[x].ir[me] || 0) < 80)) pool[x] = 1; });
  var imp = Object.keys(pool).map(function (x) { return [x, (CB.allied(me, x) ? 60 : 0) + (CB.overlordOf(x) === me ? 40 : 0) + (nb.indexOf(x) >= 0 ? 20 : 0) - (S.N[x].ir[me] || 0) / 2 - Math.max(0, CB.opinion(x, me)) / 4]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3);
  var rows = '';
  imp.forEach(function (x) { var id = x[0], why = CB.allied(me, id) ? 'Ally' : CB.overlordOf(id) === me ? 'Our vassal' : 'Neighbor'; rows += '<div class="item" style="cursor:default"><canvas width="44" height="50" data-shield="' + id + '"></canvas><span class="grow"><b>🕊️ Improve relations with ' + esc(NS[id].n) + '</b><small>' + why + ' · thinks of us: ' + CB.opinion(id, me) + ' · free</small></span>' + B(btn('Send', function () { return CB.startEnvoy(me, 'imp', id); }, 'sm', free <= 0)) + '</div>'; });
  var claims = [];
  CB.provsOf(me).forEach(function (i) { P[i].nb.forEach(function (e) { if (e.k === 'o' || e.k === 'e') return; var q = e.to, o = S.pv[q].o; if (!o || o === me || CB.friendly(me, o) || n.claims[q] > S.day || claims.indexOf(q) >= 0 || n.env.some(function (v) { return v.k === 'fab' && v.p === q; })) return; claims.push(q); }); });
  claims.sort(function (a, b) { return S.pv[b].d - S.pv[a].d; }).slice(0, 2).forEach(function (q) { var o = S.pv[q].o; rows += '<div class="item" style="cursor:default"><canvas width="44" height="50" data-shield="' + o + '"></canvas><span class="grow"><b>📜 Forge a claim on ' + esc(P[q].n) + '</b><small>' + esc(NS[o].n) + ' · wealth ' + S.pv[q].d + ' · 25 gold, 6 months</small></span>' + B(btn('Send', function () { return CB.startEnvoy(me, 'fab', o, q); }, 'sm', free <= 0 || n.gold < 25)) + '</div>'; });
  CB.subjectsOf(me).forEach(function (c) { if (n.env.some(function (e) { return e.k === 'annex' && e.t === c; })) return; var yrs = Math.ceil((3650 - (S.day - S.sub[c].since)) / 365), cost = Math.round(CB.devOf(c) * 5); rows += '<div class="item" style="cursor:default"><canvas width="44" height="50" data-shield="' + c + '"></canvas><span class="grow"><b>🫱 Annex ' + esc(NS[c].n) + '</b><small>' + (yrs > 0 ? 'Possible in ' + yrs + ' more year' + (yrs > 1 ? 's' : '') : cost + ' gold, 1 year') + '</small></span>' + B(btn('Send', function () { return CB.startEnvoy(me, 'annex', c); }, 'sm', free <= 0 || yrs > 0 || n.gold < cost)) + '</div>'; });
  h += rows ? '<div class="list">' + rows + '</div>' : '<p class="sub">No good ideas right now. Open any nation to send an envoy there.</p>';
  return h + '</div>';
}
function provIncome(i) { var pv = CB.S.pv[i], pp = P[i]; return pv.d * 0.1 * ((pv.b & 1) ? 1.5 : 1) * (pv.sep > 0 ? 0.5 : 1) + (pp.co ? pv.d * 0.035 * ((pv.b & 8) ? 2 : 1) : 0); }
// one menu for every territory: see them all, then improve, build and recruit in any of them
function landsPanel() {
  var S = CB.S, me = S.player; if (!me || !S.N[me] || !S.N[me].alive) return null;
  var n = S.N[me]; head('Territories', me);
  var all = CB.provsOf(me).sort(function (a, b) { return S.pv[b].d - S.pv[a].d; });
  var mine = all.filter(function (i) { return S.pv[i].c === me; });
  var canAny = function (i) { return CB.BLD.some(function (b) { return CB.canBuild(me, i, b.k).ok; }); };
  var f = G.landF || 'all';
  var list = f === 'build' ? mine.filter(canAny) : f === 'unrest' ? all.filter(function (i) { return S.pv[i].u > 0 || S.pv[i].c !== me; }) : f === 'coast' ? all.filter(function (i) { return P[i].co; }) : all;
  var regs = CB.regsOf(me), fl = CB.forceLimit(me), tot = 0; mine.forEach(function (i) { tot += provIncome(i); });
  var h = '<div class="kv"><b>Territories</b><span>🏰 ' + all.length + (all.length > mine.length ? ' (' + (all.length - mine.length) + ' held by others)' : '') + ' · ' + tot.toFixed(1) + ' gold a month</span><b>Gold</b><span>🪙 ' + Math.floor(n.gold) + '</span><b>Manpower</b><span>👥 ' + fmt(n.mp) + ' (+' + fmt(CB.mpGain(me)) + ' a month)</span><b>Regiments</b><span>' + regs + ' of ' + fl + ' you can keep without extra cost</span></div>';
  // quick jobs: do the best one of each kind without hunting for the spot
  var quick = '';
  var inv = mine.filter(function (i) { return S.pv[i].d < 30; }).sort(function (a, b) { return CB.investCost(a) - CB.investCost(b); })[0];
  if (inv !== undefined) quick += B(btn('💰 Invest where it is cheapest<small>' + esc(P[inv].n) + ' · ' + CB.investCost(inv) + ' gold</small>', function () { G.landOpen = inv; return CB.invest(me, inv); }, '', n.gold < CB.investCost(inv)));
  CB.BLD.forEach(function (b) {
    var spots = mine.filter(function (i) { return CB.canBuild(me, i, b.k).ok; });
    if (!spots.length) return;
    var best = spots[0], c = CB.canBuild(me, best, b.k).cost;
    quick += B(btn(b.e + ' ' + b.n + ' in the best spot<small>' + esc(P[best].n) + ' · ' + c + ' gold</small>', function () { G.landOpen = best; return CB.build(me, best, b.k); }, '', false, b.d));
  });
  h += '<div class="sec"><h3>Quick jobs</h3>' + (quick ? '<div class="bld">' + quick + '</div>' : '<p class="sub">Nothing you can afford to invest in or build right now.</p>') + '</div>';
  var fs = [['all', 'All'], ['build', 'Can build'], ['unrest', 'Trouble'], ['coast', 'Coast']];
  h += '<div class="sec"><h3>Your territories</h3><div class="tabs">' + fs.map(function (x) { return B(btn(x[1], function () { G.landF = x[0]; }, f === x[0] ? 'on' : '')); }).join('') + '</div>';
  if (!list.length) h += '<p class="sub">' + (f === 'build' ? 'No territory has a building you can afford right now.' : f === 'unrest' ? 'No unrest or lost land. All is calm.' : 'None.') + '</p>';
  h += '<div class="list">';
  list.forEach(function (i) {
    var pv = S.pv[i], open = G.landOpen === i, held = pv.c !== me;
    var icons = CB.BLD.map(function (b, k) { return (pv.b & (1 << k)) ? b.e : ''; }).join('');
    var q = S.queue.filter(function (x) { return x.p === i && x.o === me; }).length;
    handlers.push(function () { G.landOpen = open ? -1 : i; });
    h += '<button type="button" class="item' + (open ? ' on' : '') + '" data-h="' + (handlers.length - 1) + '"><span class="grow"><b>' + (pv.cap ? '👑 ' : '') + esc(P[i].n) + '</b><small>💰 ' + pv.d + ' · +' + provIncome(i).toFixed(1) + ' gold' + (icons ? ' · ' + icons : '') + (pv.u > 0 ? ' · 🔥 unrest ' + pv.u : '') + (q ? ' · training ' + q : '') + (held ? ' · ⚠️ held by ' + (pv.c === 'REB' ? 'rebels' : esc(NS[pv.c].n)) : '') + '</small></span><span>' + (open ? '▾' : '▸') + '</span></button>';
    if (!open) return;
    h += '<div class="sec">';
    if (held) {
      h += '<p class="sub">' + (pv.c === 'REB' ? 'Rebels hold it, so you cannot build or recruit here until an army wins it back.' : esc(NS[pv.c].n) + ' holds it in the war, so you cannot build or recruit here.') + '</p>';
      if (pv.c === 'REB') h += '<div class="row">' + B(btn('⚔️ Send an army to win it back', function () { var r = CB.sendToRetake(me, i); if (r.ok && r.msg) toast(r.msg); return r; }, 'gold')) + '</div>';
    } else {
      h += '<div class="kv"><b>Fort level</b><span>' + CB.fortLevel(i) + '</span><b>Unrest</b><span>' + (pv.u > 5 ? '🔥 ' + pv.u + ' (rebels may rise)' : pv.u) + '</span></div>';
      h += '<h3 style="margin-top:8px">Improve</h3><div class="row">' + B(btn('💰 Invest: +1 wealth (' + CB.investCost(i) + ')', function () { return CB.invest(me, i); }, '', n.gold < CB.investCost(i) || pv.d >= 30)) + '</div>';
      h += '<h3 style="margin-top:8px">Build</h3><div class="bld">';
      CB.BLD.forEach(function (b, k) {
        if (b.co && !P[i].co) return;
        if (pv.b & (1 << k)) { h += '<button type="button" class="done" disabled>' + b.e + ' ' + b.n + '<small>Built</small></button>'; return; }
        var cb = CB.canBuild(me, i, b.k);
        h += B(btn(b.e + ' ' + b.n + '<small>' + (cb.ok ? cb.cost + ' gold' : esc(cb.why)) + '</small>', function () { return CB.build(me, i, b.k); }, '', !cb.ok, b.d));
      });
      h += '</div><h3 style="margin-top:8px">Recruit (ready in 30 days)</h3>' + recruitBlock(i);
      if (P[i].co) h += '<h3 style="margin-top:8px">⚓ Shipyard</h3>' + shipBlock(i);
    }
    h += '<div class="row">' + B(btn('📍 Show on map', function () { R.centerOn(i, 1.6); R.sel = i; }, 'sm')) + '</div></div>';
  });
  return h + '</div></div>';
}
function provPanel(i) {
  var S = CB.S, pv = S.pv[i], pp = P[i], me = S.player;
  head(pp.n, pv.o || null);
  var h = '<div class="sub">' + CB.TER[pp.t].n + (pp.co ? ' · coast' : '') + (pv.o ? ' · ' + CB.REL[pv.r] : '') + (CB.isMarket(i) ? ' · 🪙 great market' : '') + '</div>';
  if (pp.x) return h + '<p>Wasteland. No one can live or march here.</p>';
  if (S.fog && me && !CB.known(me, i)) {
    head('Unknown land', null);
    var ce = CB.canExplore(me, i);
    h = '<p>🌫️ Our maps end here. No one at our court knows what lies in this land.</p><div class="row">' + B(btn('🧭 Send explorers here (' + CB.exploreCost(me) + ' gold)', function () { var r = CB.sendExplorer(me, i); if (r.ok) toast('Our explorers set out. They should arrive in about ' + r.months + ' months, mapping the way.', 'good'); return r.ok ? null : r; }, ce.ok ? 'gold' : '', !ce.ok)) + '</div>' + (ce.ok ? '' : '<p class="sub">' + esc(ce.why) + '</p>');
    var ex = (S.EX || []).filter(function (e) { return e.o === me; }); if (ex.length) h += '<p class="sub">Expeditions out: ' + ex.map(function (e) { return 'to ' + esc(P[e.to].n); }).join(', ') + '.</p>';
    return h;
  }
  if (!pv.o) {
    h += '<p>Empty land' + (pv.nat ? ', home to about ' + fmt(pv.nat * 900) + ' native people who live outside any big nation' : '') + '.</p>';
    if (pv.colBy) { h += '<p>' + (pv.colBy === me ? 'Our' : esc(NS[pv.colBy].n) + '\'s') + ' settlers are building a town here.</p><div class="bar"><i style="width:' + Math.round(pv.col) + '%"></i></div>'; }
    else if (me) { var cc = CB.canColonize(me, i); h += '<div class="row">' + B(btn('🏕️ Send settlers (40 gold)', function () { return CB.colonize(me, i); }, cc.ok ? 'gold' : '', !cc.ok)) + '</div>' + (cc.ok ? '<p class="sub">Settlers cost 0.5 gold a month until the town grows into a province.</p>' : '<p class="sub">' + esc(cc.why) + '</p>'); }
    return h + armiesHere(i);
  }
  var own = pv.o === me && pv.c === me;
  h += '<div class="row" style="margin-top:6px">' + natItem(pv.o, CB.GOV[NS[pv.o].g] + (CB.overlordOf(pv.o) ? ' · vassal of ' + NS[CB.overlordOf(pv.o)].n : '')) + '</div>';
  if (pv.c !== pv.o) h += '<p style="color:#ff9a8a">⚠️ Held by ' + (pv.c === 'REB' ? 'rebels' : esc(NS[pv.c].n)) + '.</p>';
  if (pv.c === 'REB' && pv.o === me) {
    var guardRegs = 0; S.A.forEach(function (x) { if (x.o === 'REB' && x.p === i) guardRegs += x.regs.length; });
    h += '<p class="sub">It is still ours, but the rebels hold it and we get no taxes from it. ' + (guardRegs ? 'A rebel army of ' + guardRegs + ' regiments is there, so we must beat it first. Then any' : 'No rebel army is left inside, so any') + ' army of ours that stands here wins it back in about 20 days.' + (guardRegs ? '' : ' If we leave it, the rebels give up after a year and a half.') + '</p>';
    h += '<div class="row">' + B(btn('⚔️ Send an army to win it back', function () { var r = CB.sendToRetake(me, i); if (r.ok && r.msg) toast(r.msg); return r; }, 'gold')) + '</div>';
  }
  var income = pv.d * 0.1 * ((pv.b & 1) ? 1.5 : 1) * (pv.sep > 0 ? 0.5 : 1) + (pp.co ? pv.d * 0.035 * ((pv.b & 8) ? 2 : 1) : 0);
  h += '<div class="kv"><b>Wealth</b><span>💰 ' + pv.d + '</span><b>Taxes and trade</b><span>' + income.toFixed(1) + ' gold a month</span><b>Fort level</b><span>' + CB.fortLevel(i) + '</span><b>Unrest</b><span>' + (pv.u > 5 ? '🔥 ' : '') + pv.u + (pv.u > 5 ? ' (rebels may rise)' : '') + '</span>' + (pv.sep > 0 ? '<b>Settling in</b><span>' + pv.sep + ' months (half taxes)</span>' : '') + '</div>';
  if (CB.blockaded(i)) h += '<p style="color:#ffcf7a">⛓ Blockaded by an enemy fleet: no trade, and sieges here go faster.</p>';
  var sg = S.sieges[i]; if (sg) h += '<p>⛏ Under siege by ' + (sg.o === 'REB' ? 'rebels' : esc(NS[sg.o].n)) + ' (' + Math.round(sg.prog) + '%)</p>';
  if (own) {
    h += '<div class="sec"><h3>Improve</h3><div class="row">' + B(btn('💰 Invest: +1 wealth (' + CB.investCost(i) + ')', function () { return CB.invest(me, i); }, '', S.N[me].gold < CB.investCost(i))) + '</div>';
    h += '<div class="bld" style="margin-top:8px">';
    CB.BLD.forEach(function (b, k) {
      var built = (pv.b & (1 << k)) !== 0;
      if (b.co && !pp.co) return;
      var cb = CB.canBuild(me, i, b.k);
      if (built) h += '<button type="button" class="done" disabled>' + b.e + ' ' + b.n + '<small>Built</small></button>';
      else h += B(btn(b.e + ' ' + b.n + '<small>' + (cb.ok ? cb.cost + ' gold' : esc(cb.why)) + '</small>', function () { return CB.build(me, i, b.k); }, '', !cb.ok, b.d));
    });
    h += '</div></div><div class="sec"><h3>Recruit (ready in 30 days)</h3>' + recruitBlock(i) + '</div>';
    if (pp.co) h += '<div class="sec"><h3>⚓ Shipyard</h3>' + shipBlock(i) + '</div>';
  } else if (me && pv.o !== me && S.N[me].alive) {
    var acts = '';
    var fab = S.N[me].claims[i] > S.day;
    if (!CB.friendly(me, pv.o)) {
      if (fab) h += '<p class="sub">✅ We claim this province.</p>';
      else if (!S.N[me].env.some(function (e) { return e.k === 'fab' && e.p === i; })) acts += B(btn('📜 Forge a claim (25 gold, 6 months)', function () { return CB.startEnvoy(me, 'fab', pv.o, i); }));
      else h += '<p class="sub">📜 Our envoy is forging a claim here.</p>';
      if (!CB.atWar(me, pv.o)) acts += B(btn('⚔️ Declare war', function () { declareFlow(pv.o); }, 'red'));
    }
    if (acts) h += '<div class="row">' + acts + '</div>';
  }
  if (me && S.N[me] && S.N[me].alive && pv.o) {
    var tr = CB.routesOf(me).find(function (r) { return r.b === i; });
    if (tr) h += '<div class="row"><span class="sub" style="flex:1">🐪 Our merchants trade here: +' + CB.routeVal(tr).toFixed(1) + ' gold a month' + (CB.routeOk(tr) ? '' : ' (cut off now)') + '.</span>' + B(btn('End route', function () { CB.endRoute(me, i); R.mapChanged(); }, 'sm')) + '</div>';
    else if (pv.d >= 6 || CB.isMarket(i)) { var cr = CB.canRoute(me, i); if (cr.ok || /busy|far/.test(cr.why)) h += '<div class="row">' + B(btn('🐪 Open a trade route here' + (cr.ok ? ' (+' + CB.routeVal({ o: me, a: cr.a, b: i }).toFixed(1) + ' a month)' : ''), function () { var r = CB.startRoute(me, i); if (r.ok) { snd('coin'); R.mapChanged(); } return r.ok ? null : r; }, cr.ok ? 'sm gold' : 'sm', !cr.ok)) + (cr.ok ? '' : '<span class="sub">' + esc(cr.why) + '</span>') + '</div>'; }
  }
  return h + armiesHere(i) + fleetsHere(i);
}
function fleetsHere(i) {
  var S = CB.S; var list = (S.F || []).filter(function (f) { return f.p === i; }); if (!list.length) return '';
  var h = '<div class="sec"><h3>Fleets here</h3><div class="list">';
  list.forEach(function (f) { handlers.push(function () { selectFleet(f); }); h += '<button type="button" class="item" data-h="' + (handlers.length - 1) + '"><canvas width="44" height="50" data-shield="' + f.o + '"></canvas><span class="grow"><b>' + esc(NS[f.o].n) + '</b><small>' + f.ships.length + ' ships</small></span></button>'; });
  return h + '</div></div>';
}
function armiesHere(i) {
  var S = CB.S; var list = S.A.filter(function (a) { return a.p === i; });
  if (!list.length) return '';
  var h = '<div class="sec"><h3>Armies here</h3><div class="list">';
  list.forEach(function (a) { handlers.push(function () { selectArmy(a); }); h += '<button type="button" class="item" data-h="' + (handlers.length - 1) + '"><canvas width="44" height="50" data-shield="' + a.o + '"></canvas><span class="grow"><b>' + (a.o === 'REB' ? 'Rebels' : esc(NS[a.o].n)) + '</b><small>' + fmt(CB.menOf(a)) + ' men · ' + a.regs.length + ' regiments' + (a.ret ? ' · retreating' : '') + '</small></span></button>'; });
  return h + '</div></div>';
}
function armyPanel(id) {
  var S = CB.S, a = CB.armyById(id);
  if (!a) { R.selArmy = null; return null; }
  var mine = a.o === S.player;
  head(a.o === 'REB' ? 'Rebel army' : (mine ? 'Our army' : 'Army of ' + NS[a.o].n), a.o === 'REB' ? null : a.o);
  var cnt = { i: 0, c: 0, a: 0 }, men = 0, mor = 0, mm = CB.maxMorale(a.o);
  a.regs.forEach(function (r) { cnt[r.t]++; men += r.s; mor += Math.max(0, r.m); });
  var mf = a.regs.length ? mor / (mm * a.regs.length) : 0;
  var h = '<div class="kv"><b>Soldiers</b><span>' + fmt(men) + ' men in ' + a.regs.length + ' regiments</span><b>Troops</b><span>🛡️ ' + cnt.i + ' · 🐎 ' + cnt.c + ' · 💣 ' + cnt.a + '</span><b>Morale</b><span>' + Math.round(mf * 100) + '%</span><b>General</b><span>' + '★'.repeat(a.gen) + '☆'.repeat(5 - a.gen) + '</span><b>Where</b><span>' + esc(P[a.p].n) + '</span></div>';
  h += '<div class="bar"><i style="width:' + Math.round(mf * 100) + '%;background:' + (mf > 0.6 ? '#6fd36a' : mf > 0.3 ? '#f0c040' : '#e5534b') + '"></i></div>';
  var st = '';
  if (CB.inBattle(a)) st = '⚔️ Fighting a battle!';
  else if (a.ret) st = '🏃 Retreating to ' + esc(P[a.path[a.path.length - 1]].n) + '. It cannot take orders until it arrives.';
  else if (a.path.length) st = '🚶 Marching to ' + esc(P[a.path[a.path.length - 1]].n) + ' (' + R.etaDays(a) + ' days)';
  else if (S.sieges[a.p] && CB.hostileToProvince(a, a.p)) st = '⛏ Besieging ' + esc(P[a.p].n) + ' (' + Math.round(S.sieges[a.p].prog) + '%)';
  else st = '⛺ Camped';
  h += '<p>' + st + '</p>';
  var ld = CB.ldrOf(a), merc = a.regs.filter(function (r) { return r.mer; }).length;
  if (ld) h += '<p>' + (ld.fam ? '⭐ ' : '🎖️ ') + 'Led by <b>' + esc(ld.n) + '</b> (skill ' + ld.sk + ': +' + ld.sk + ' to battle rolls)' + (ld.note ? '<br><small class="sub">' + esc(ld.note) + '</small>' : '') + '</p>';
  if (merc) h += '<p class="sub">💰 ' + merc + ' hired regiment' + (merc > 1 ? 's' : '') + (a.merc ? ' of ' + esc(a.merc) : '') + '. They cost 2.5 times as much to keep.</p>';
  if (mine) {
    var gens = CB.leadersOf(a.o, 'g');
    if (gens.length) { h += '<div class="row"><span class="sub" style="flex:none">General:</span>'; gens.forEach(function (l) { h += B(btn((l.fam ? '⭐ ' : '') + esc(l.n) + ' (' + l.sk + ')', function () { return CB.assignLeader(l.id, a.id); }, 'sm' + (a.ldr === l.id ? ' on' : ''))); }); h += '</div>'; }
    if (merc) h += '<div class="row">' + B(btn('Send the hired soldiers away', function () { CB.dismissMercs(a); }, 'sm')) + '</div>';
    var mineList = myArmies();
    if (mineList.length > 1) { var ix = mineList.indexOf(a); h += '<div class="row">' + B(btn('‹ Previous army', function () { cycleArmy(-1); }, 'sm')) + '<span class="sub" style="flex:none">' + (ix + 1) + ' of ' + mineList.length + '</span>' + B(btn('Next army ›', function () { cycleArmy(1); }, 'sm')) + '</div>'; }
    var others = S.A.filter(function (x) { return x !== a && x.o === a.o && x.p === a.p && !x.path.length && !CB.inBattle(x) && !x.ret; });
    h += '<div class="row">';
    if (a.path.length && !a.ret) h += B(btn('✋ Stop', function () { return CB.stopArmy(a); }));
    if (a.regs.length > 1) h += B(btn('✂️ Split in half', function () { var r = CB.splitArmy(a); return r.ok ? null : r; }));
    if (others.length) h += B(btn('🔗 Join ' + others.length + ' other' + (others.length > 1 ? 's' : '') + ' here', function () { return CB.joinArmies(a, others); }));
    h += '</div>';
    var pv = S.pv[a.p];
    if (pv.o === S.player && pv.c === S.player && !a.path.length) h += '<div class="sec"><h3>Add troops here (30 days)</h3>' + recruitBlock(a.p) + '</div>';
    h += '<div class="row">' + B(btn(a.auto ? '🤖 Computer leads this army: on' : '🤖 Let the computer lead it', function () { return CB.setAuto(a, !a.auto); }, a.auto ? 'on' : '')) + B(btn('Disband', function () { confirmBox('Send these ' + fmt(men) + ' soldiers home for good?', 'Disband', function () { CB.disband(a); R.selArmy = null; closePanel(); R.dirty = true; }); }, 'red sm')) + '</div>';
    h += '<p class="sub">Tap a province to march, or drag the army there. Tap an enemy army to attack it. Tap this army again to let go of it.</p>';
  } else if (a.o !== 'REB' && S.player) h += '<div class="row">' + natItem(a.o) + '</div>';
  return h;
}
function relationTags(me, id) {
  var S = CB.S, t = [];
  if (CB.allied(me, id)) t.push('<span class="tag b">Ally</span>');
  if (CB.atWar(me, id)) t.push('<span class="tag r">At war</span>');
  if (CB.overlordOf(id) === me) t.push('<span class="tag g">Our vassal</span>');
  if (CB.overlordOf(me) === id) t.push('<span class="tag b">Our overlord</span>');
  if (S.N[me].truce[id] > S.day) t.push('<span class="tag y">Truce until ' + CB.dateStr(S.N[me].truce[id], 1) + '</span>');
  if (S.N[me].rm.indexOf(id) >= 0) t.push('<span class="tag">Royal marriage</span>');
  if (CB.S.coal.some(function (c) { return c.t === me && c.m.indexOf(id) >= 0; })) t.push('<span class="tag r">In coalition against us</span>');
  return t.join(' ');
}
function nationPanel(id) {
  var S = CB.S, n = S.N[id], me = S.player;
  if (!n) return null;
  head(NS[id].n, id);
  var h = '<div class="sub">' + CB.GOV[NS[id].g] + ' · ' + CB.REL[n.rel] + ' · ' + CB.TG[NS[id].t].n + ' troops</div>';
  if (!n.alive) return h + '<p>This nation no longer exists.</p>';
  var men = S.A.filter(function (a) { return a.o === id; }).reduce(function (t, a) { return t + CB.menOf(a); }, 0);
  h += '<div class="kv"><b>Ruler</b><span>' + esc(n.ruler.n) + (n.ruler.council ? '' : ' (age ' + Math.floor(n.ruler.age) + ')') + (n.ruler.tr && n.ruler.tr.length ? '<span class="traits">' + traitChips(n.ruler.tr) + '</span>' : '') + (n.heir ? '<small class="sub">Heir: ' + esc(n.heir.n) + '</small>' : '') + '</span><b>Wealth</b><span>💰 ' + CB.devOf(id) + ' in ' + CB.provsOf(id).length + ' provinces</span><b>Army</b><span>⚔️ ' + fmt(men) + ' men</span><b>Research</b><span>📜' + n.tech[0] + ' ⛵' + n.tech[1] + ' 🗡️' + n.tech[2] + '</span>' + (n.allies.length ? '<b>Allies</b><span>' + n.allies.map(function (x) { return esc(NS[x].n); }).join(', ') + '</span>' : '') + (CB.overlordOf(id) ? '<b>Overlord</b><span>' + esc(NS[CB.overlordOf(id)].n) + '</span>' : '') + (CB.subjectsOf(id).length ? '<b>Vassals</b><span>' + CB.subjectsOf(id).map(function (x) { return esc(NS[x].n); }).join(', ') + '</span>' : '') + '</div>';
  var wars = CB.warsOf(id); if (wars.length) h += '<p class="sub">At war: ' + wars.map(function (w) { return esc(w.name); }).join('; ') + '</p>';
  h += '<div class="row">' + B(btn('📍 Show on map', function () { var c = CB.capitalOf(id); if (c >= 0) R.centerOn(c, 1.3); R.hiProvs = CB.provsOf(id); setTimeout(function () { R.hiProvs = null; R.dirty = true; }, 2500); }, 'sm')) + '</div>';
  if (!me || me === id || !S.N[me].alive) return h;
  var op = CB.opinion(id, me, true);
  h += '<div class="sec"><h3>What they think of us: ' + op.v + '</h3><div>' + relationTags(me, id) + '</div><ul class="why">' + op.parts.map(function (p) { return '<li>' + esc(p[0]) + ': ' + (p[1] > 0 ? '+' : '') + p[1] + '</li>'; }).join('') + '</ul></div>';
  h += '<div class="sec"><h3>Diplomacy</h3><div class="row">';
  var atWar = CB.atWar(me, id);
  if (!atWar) {
    var imp = S.N[me].env.findIndex(function (e) { return e.k === 'imp' && e.t === id; });
    h += imp >= 0 ? B(btn('🕊️ Stop improving relations', function () { CB.stopEnvoy(me, imp); })) : B(btn('🕊️ Improve relations', function () { return CB.startEnvoy(me, 'imp', id); }, '', false, 'Sends an envoy. +3 opinion a month up to +100.'));
    var gift = CB.giftAmount(id);
    h += B(btn('🎁 Send a gift (' + gift + ')', function () { return CB.sendGift(me, id, gift); }, '', S.N[me].gold < gift));
    if (CB.allied(me, id)) h += B(btn('💔 Break alliance', function () { confirmBox('Break our alliance with ' + NS[id].n + '? They will be angry.', 'Break it', function () { CB.breakAlliance(me, id); refreshPanel(); }); }));
    else if (!CB.overlordOf(id) && !CB.overlordOf(me)) {
      var sc = CB.allianceScore(me, id);
      h += B(btn('🤝 Offer alliance' + (sc.v > 0 ? ' (they would say yes)' : ''), function () { var r = CB.offerAlliance(me, id); if (r.ok) { toast(NS[id].n + ' is now our ally!', 'good'); return; } return { why: r.why }; }, sc.v > 0 ? 'green' : ''));
    }
    if (NS[me].g === 'k' && NS[id].g === 'k' && S.N[me].rm.indexOf(id) < 0) h += B(btn('💍 Royal marriage', function () { var r = CB.royalMarriage(me, id); if (r.ok) toast('Our royal families are now joined by marriage.', 'good'); return r.ok ? null : { why: r.why }; }));
    if (!CB.overlordOf(id) && CB.devOf(id) < CB.devOf(me) / 3 && !CB.overlordOf(me)) { var vs = CB.vassalScore(me, id); h += B(btn('🏳️ Ask them to become our vassal' + (vs.v > 0 ? ' (likely yes)' : ''), function () { var r = CB.offerVassal(me, id); if (r.ok) { toast(NS[id].n + ' is now our vassal.', 'good'); return; } return { why: r.why }; })); }
    if (CB.overlordOf(id) === me) h += B(btn('🫱 Annex peacefully (' + Math.round(CB.devOf(id) * 5) + ' gold, 1 year)', function () { return CB.startEnvoy(me, 'annex', id); }));
  }
  h += '</div>';
  if (!CB.allianceScore) {}
  if (!atWar && !CB.allied(me, id) && !CB.overlordOf(me)) {
    var sc2 = CB.allianceScore(me, id);
    h += '<details class="sub" style="margin-top:6px"><summary>Would they ally with us?</summary><ul class="why">' + sc2.parts.map(function (p) { return '<li>' + esc(p[0]) + ': ' + (p[1] > 0 ? '+' : '') + p[1] + '</li>'; }).join('') + '<li><b>Total: ' + sc2.v + ' (needs more than 0)</b></li></ul></details>';
  }
  if (!CB.friendly(me, id) && !atWar) {
    h += '<div class="row">' + B(btn('⚔️ Declare war', function () { declareFlow(id); }, 'red'));
    var hw = CB.canHolyWar(me, id);
    if (CB.RELGRP[S.N[me].rel] !== CB.RELGRP[n.rel]) h += B(btn('✝️ Call a ' + CB.crusadeName(me).toLowerCase(), function () { holyFlow(id); }, 'red', !hw.ok, hw.ok ? 'No stability cost. Friends of our faith may join.' : hw.why));
    h += '</div>';
    if (CB.RELGRP[S.N[me].rel] !== CB.RELGRP[n.rel] && !hw.ok) h += '<p class="sub">' + esc(CB.crusadeName(me)) + ': ' + esc(hw.why) + '</p>';
  }
  var sp = CB.spyOf(me);
  if (!CB.allied(me, id)) {
    h += '<div class="sec"><h3>🕵️ Spies</h3>';
    if (sp && sp.t === id) h += '<p class="sub">Our network in ' + esc(NS[id].n) + ': ' + Math.floor(sp.net) + ' / 100 · caught chance ' + CB.spyOdds(me) + '%</p><div class="bar"><i style="width:' + Math.floor(sp.net) + '%"></i></div>' + spyButtons(me);
    else h += '<div class="row">' + B(btn('🕵️ Build a spy network here' + (sp ? ' (stops the one in ' + esc(NS[sp.t].n) + ')' : ''), function () { return CB.startSpy(me, id); }, 'sm')) + '</div><p class="sub">The network grows each month. Spies can steal research, stir up trouble, forge claims or rob the treasury, but if they are caught, ' + esc(NS[id].n) + ' will be furious.</p>';
    h += '</div>';
  }
  if (atWar) { var w = CB.warOf(me, id); h += '<div class="row">' + B(btn('🕊️ Peace talks', function () { openPeace(w); }, 'gold')) + '</div>'; }
  return h + '</div>';
}
function holyFlow(target) {
  var S = CB.S, me = CB.localId(), c = CB.canHolyWar(me, target); if (!c.ok) { alertBox(c.why); return; }
  var j = CB.holyJoiners(me, target), nm = CB.crusadeName(me);
  var h = '<h2>✝️ ' + esc(nm) + ' against ' + esc(NS[CB.topLord(target)].n) + '?</h2><p>A holy war costs 10 prestige but no stability. Our allies are called as usual.</p>';
  h += '<p class="sub">' + (j.length ? 'Realms of our faith that may join: ' + j.map(function (x) { return esc(NS[x].n); }).join(', ') + '.' : 'No other realm of our faith is ready to join.') + '</p><p class="sub">After this we must wait 15 years before the next one.</p>';
  modal(h + '<div class="opts"><button type="button" class="red" id="mYes">Call the ' + esc(nm.toLowerCase()) + '</button><button type="button" id="mNo">Not now</button></div>');
  $('mYes').onclick = function () { closeModal(); var w = CB.declareHolyWar(me, target); if (w) { snd('war'); refreshPanel(); hud(); R.mapChanged(); } };
  $('mNo').onclick = closeModal;
}
function declareFlow(target) {
  var S = CB.S, me = S.player;
  var c = CB.canDeclare(me, target);
  if (!c.ok) { alertBox(c.why.join(' ')); return; }
  var lord = CB.topLord(target);
  var pv = CB.warPreview(me, target);
  var h = '<h2>⚔️ War on ' + esc(NS[lord].n) + '?</h2>';
  var nThem = pv.them.length, nUs = pv.us.length;
  h += '<div class="cols" style="display:flex;gap:10px;margin:6px 0 8px"><div style="flex:1;text-align:center;padding:8px;border:1px solid var(--line);border-radius:10px"><div class="sub">We would fight</div><div style="font:700 22px Cinzel;color:#ff9a8a">' + nThem + ' nation' + (nThem === 1 ? '' : 's') + '</div><div>⚔️ ' + fmt(pv.themMen) + ' troops</div></div><div style="flex:1;text-align:center;padding:8px;border:1px solid var(--line);border-radius:10px"><div class="sub">Our side</div><div style="font:700 22px Cinzel;color:#9fe0a0">' + nUs + ' nation' + (nUs === 1 ? '' : 's') + '</div><div>⚔️ ' + fmt(pv.usMen) + ' troops</div></div></div>';
  var ratio = pv.themMen / Math.max(1, pv.usMen);
  h += '<p>' + (ratio > 1.5 ? '⚠️ They have about ' + ratio.toFixed(1) + ' times as many troops as our side.' : ratio < 0.67 ? '👍 Our side has about ' + (1 / Math.max(0.01, ratio)).toFixed(1) + ' times as many troops.' : 'The two sides are about even.') + '</p>';
  var table = function (list, title) { return '<h3 style="margin:10px 0 4px">' + title + '</h3><table class="led" style="width:100%"><tr><th style="text-align:left">Nation</th><th>Troops</th><th>Ships</th></tr>' + list.map(function (r) { return '<tr><td style="text-align:left">' + esc(NS[r.id].n) + (r.id === me ? ' (us)' : '') + '</td><td>' + fmt(r.men) + '</td><td>' + r.ships + '</td></tr>'; }).join('') + '</table>'; };
  h += table(pv.them, 'Against us');
  h += table(pv.us, 'With us');
  if (pv.refuse.length) h += '<p class="sub">These allies would likely refuse and end our alliance: ' + pv.refuse.map(function (x) { return esc(NS[x].n); }).join(', ') + '.</p>';
  h += '<p style="margin-top:8px">' + (c.cb === 'claim' ? 'We have a claim, so our people will support this war.' : '<b>We have no claim.</b> Forge a claim first (from one of their provinces) to avoid losing stability.') + '</p>';
  if (c.why.length) h += '<ul class="why">' + c.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>';
  h += '<p class="sub">Troops count soldiers in armies today. Allies decide when the war starts, so this is a best guess.</p>';
  modal(h + '<div class="opts"><button type="button" class="red" id="mYes">Declare war</button><button type="button" id="mNo">Not now</button></div>');
  $('mYes').onclick = function () { closeModal(); var w = CB.declareWar(me, target); if (w) { snd('war'); refreshPanel(); hud(); R.mapChanged(); } };
  $('mNo').onclick = closeModal;
}
function realmPanel(tab) {
  var S = CB.S, me = S.player; if (!me) return ledgerPanel();
  var n = S.N[me]; head(NS[me].n, me);
  var tabs = [['over', 'Realm'], ['tech', 'Research'], ['dip', 'Friends'], ['court', 'Court'], ['trade', 'Trade'], ['ledger', 'Rankings'], ['goals', 'Goals']];
  var h = '<div class="tabs">' + tabs.map(function (t) { return B(btn(t[1], function () { G.panel.a = t[0]; G.stack[G.stack.length - 1].a = t[0]; }, tab === t[0] ? 'on' : '')); }).join('') + '</div>';
  if (tab === 'over') {
    var inc = CB.income(me);
    h += '<div class="kv"><b>Ruler</b><span>' + esc(n.ruler.n) + (n.ruler.council ? '' : ', age ' + Math.floor(n.ruler.age)) + ' · 📜' + n.ruler.a + ' ⛵' + n.ruler.d + ' 🗡️' + n.ruler.m + '</span><b>Government</b><span>' + CB.GOV[NS[me].g] + ' · ' + CB.REL[n.rel] + '</span><b>Stability</b><span>' + sgn(n.stab) + ' (from −3 to +3)</span><b>Prestige</b><span>' + Math.round(n.pres) + '</span><b>War weariness</b><span>' + n.we.toFixed(1) + '</span><b>Manpower</b><span>' + fmt(n.mp) + ' of ' + fmt(CB.mpMax(me)) + ' (+' + fmt(CB.mpGain(me)) + ' a month)</span><b>Army limit</b><span>' + CB.regsOf(me) + ' of ' + CB.forceLimit(me) + ' regiments</span></div>';
    h += '<div class="row">' + B(btn('⚖️ Raise stability (' + CB.stabCost(me) + ')', function () { return CB.raiseStab(me); }, '', n.stab >= 3 || n.gold < CB.stabCost(me))) + '</div>';
    h += rulerSec(me, true);
    h += smallHelpSec(me);
    h += '<div class="sec"><h3>Gold each month: ' + sgn(inc.net, 1) + '</h3><div class="kv"><b>Taxes</b><span>+' + inc.tax.toFixed(1) + '</span><b>Trade</b><span>+' + inc.trade.toFixed(1) + '</span>' + (inc.help ? '<b>Help for small realms</b><span>+' + inc.help.toFixed(1) + '</span>' : '') + (inc.trib ? '<b>From vassals</b><span>+' + inc.trib.toFixed(1) + '</span>' : '') + '<b>Army</b><span>−' + inc.army.toFixed(1) + '</span>' + (inc.forts ? '<b>Forts</b><span>−' + inc.forts.toFixed(1) + '</span>' : '') + (inc.loans ? '<b>Loan interest</b><span>−' + inc.loans.toFixed(1) + '</span>' : '') + (inc.cols ? '<b>Settlers</b><span>−' + inc.cols.toFixed(1) + '</span>' : '') + (inc.out ? '<b>To our overlord</b><span>−' + inc.out.toFixed(1) + '</span>' : '') + '</div>';
    h += '<div class="row">' + B(btn('🏦 Take a loan (+100)', function () { return CB.takeLoan(me); }, 'sm')) + B(btn('Repay a loan (100)', function () { return CB.repayLoan(me); }, 'sm', !n.loans || n.gold < 100)) + '</div><p class="sub">Loans: ' + n.loans + ' (each costs 0.4 gold a month).</p></div>';
    h += '<div class="sec"><h3>Envoys (' + n.env.length + ' of ' + CB.envoys(me) + ' busy)</h3><div class="row">' + B(btn('🕊️ Open the envoy list', function () { openPanel('envoys'); }, 'sm')) + '</div>';
    if (!n.env.length) h += '<p class="sub">Free envoys can improve relations, forge claims or annex vassals. Open a nation to use them.</p>';
    n.env.forEach(function (e, k) { var t = e.k === 'imp' ? '🕊️ Improving relations with ' + NS[e.t].n : e.k === 'fab' ? '📜 Forging a claim on ' + P[e.p].n + ' (' + Math.ceil((e.end - S.day) / 30) + ' months)' : '🫱 Annexing ' + NS[e.t].n + ' (' + Math.ceil((e.end - S.day) / 30) + ' months)'; h += '<div class="row"><span style="flex:1">' + esc(t) + '</span>' + B(btn('Stop', function () { CB.stopEnvoy(me, k); }, 'sm')) + '</div>'; });
    h += '</div>';
    if (n.cols.length) h += '<div class="sec"><h3>Settlers</h3>' + n.cols.map(function (p) { return '<div>' + esc(P[p].n) + '<div class="bar"><i style="width:' + Math.round(S.pv[p].col) + '%"></i></div></div>'; }).join('') + '</div>';
    var claims = Object.keys(n.claims).filter(function (p) { return n.claims[p] > S.day && S.pv[p].o !== me; });
    if (claims.length) h += '<div class="sec"><h3>Our claims</h3><p class="sub">' + claims.map(function (p) { return esc(P[p].n) + ' (' + esc(NS[S.pv[p].o] ? NS[S.pv[p].o].n : '') + ')'; }).join(', ') + '</p></div>';
  } else if (tab === 'tech') {
    CB.FIELDS.forEach(function (f, k) {
      var cost = CB.techCost(me, k), rate = CB.researchRate(me, k);
      h += '<div class="sec"><h3>' + f.e + ' ' + f.n + ': level ' + n.tech[k] + '</h3><p class="sub">' + esc(f.d) + '</p><div class="bar"><i style="width:' + Math.min(100, Math.round(n.rp[k] / cost * 100)) + '%"></i></div><p class="sub">' + Math.round(n.rp[k]) + ' / ' + cost + ' · ' + rate.toFixed(1) + ' a month · next level in about ' + Math.ceil((cost - n.rp[k]) / rate) + ' months</p>';
      h += '<div class="row">' + B(btn(n.focus === k ? '★ Our focus (+50%)' : 'Make this our focus', function () { return CB.setFocus(me, k); }, n.focus === k ? 'on sm' : 'sm')) + '</div></div>';
    });
    h += techTree(me);
    h += '<p class="sub">Unlocks: Barracks and Fortress at Statecraft 2 / Warfare 2, Harbor at Statecraft 1 + Seafaring 1. Cannons at Warfare 3. Sea crossings at Seafaring 3, ocean voyages and far colonies at Seafaring 7.</p>';
  } else if (tab === 'dip') {
    var list = [];
    n.allies.forEach(function (x) { list.push([x, 'Ally']); });
    CB.subjectsOf(me).forEach(function (x) { list.push([x, 'Vassal']); });
    if (CB.overlordOf(me)) list.push([CB.overlordOf(me), 'Overlord']);
    CB.neighbors(me).forEach(function (x) { if (!list.some(function (l) { return l[0] === x; })) list.push([x, 'Neighbor']); });
    h += '<div class="list">' + list.map(function (l) { var o = CB.opinion(l[0], me); return natItem(l[0], l[1] + ' · thinks of us: ' + o + (CB.atWar(me, l[0]) ? ' · AT WAR' : '')); }).join('') + '</div>';
    var coal = S.coal.find(function (c) { return c.t === me; }); if (coal) h += '<p style="color:#ff9a8a">⚠️ Coalition against us: ' + coal.m.map(function (x) { return esc(NS[x].n); }).join(', ') + '. Conquer slowly and improve relations to calm them.</p>';
  } else if (tab === 'court') h += courtTab(me);
  else if (tab === 'trade') h += tradeTab(me);
  else if (tab === 'goals') h += goalsBody();
  else h += ledgerBody();
  return h;
}
// ---------- help for small realms ----------
function smallHelpSec(me) {
  var u = CB.underdog(me); if (u <= 0) return '';
  var S = CB.S, pct = Math.round(u * 100), h = '<div class="sec"><h3>🛡️ Help for small realms (' + pct + '%)</h3>';
  h += '<p class="sub">Small realms get a fair start. This help shrinks as we grow and ends at about 45 wealth.</p><ul class="traits" style="padding-left:18px;margin:6px 0">';
  if (CB.sheltered(me)) h += '<li>Peace promise: no nation will attack us, and we stay out of our allies\' wars, until ' + CB.dateStr(S.graceEnd) + '. Starting a war of our own ends it early.</li>';
  h += '<li>+' + (u * 4).toFixed(1) + ' gold a month, +' + fmt(u * 8000) + ' men and room for ' + Math.round(u * 6) + ' more regiments</li>';
  h += '<li>Research ' + Math.round(u * 50) + '% faster</li>';
  if (u > 0.3) h += '<li>Our capital\'s walls are one level stronger</li>';
  if (CB.lastHome(me)) h += '<li>While we hold 3 provinces or fewer, no peace deal can take our capital</li>';
  h += '<li>Other realms are keener to ally with us, and our conquests scare neighbors less</li></ul></div>';
  return h;
}
// ---------- court: generals, hired armies, spies, faith and forming nations ----------
function courtTab(me) {
  var S = CB.S, n = S.N[me], h = '';
  // leaders
  var L = CB.leadersOf(me);
  h += '<div class="sec"><h3>⭐ Generals and admirals (' + L.length + ' of 6)</h3>';
  if (!L.length) h += '<p class="sub">No leaders yet. A good general adds their skill to every battle roll. Famous commanders like Joan of Arc or Napoleon join the nations they served in history.</p>';
  L.forEach(function (l) {
    var where = l.k === 'a' ? (S.F || []).find(function (f) { return f.ldr === l.id; }) : S.A.find(function (a) { return a.ldr === l.id; });
    h += '<div class="item" style="cursor:default"><span class="grow"><b>' + (l.fam ? '⭐ ' : '') + esc(l.n) + '</b><small>' + (l.k === 'a' ? '⚓ Admiral' : '⚔️ General') + ' · skill ' + l.sk + (l.note ? ' · ' + esc(l.note) : '') + ' · ' + (where ? (l.k === 'a' ? 'leads a fleet at ' : 'leads an army at ') + esc(P[where.p].n) : 'waiting for a command') + '</small></span></div>';
  });
  h += '<div class="row">' + B(btn('⚔️ Hire a general (' + CB.leaderCost(me) + ')', function () { var r = CB.hireLeader(me, 'g'); if (r.ok) toast(r.l.n + ' (skill ' + r.l.sk + ') joined us. Put them in charge of an army from its panel.', 'good'); return r.ok ? null : r; }, 'sm', n.gold < CB.leaderCost(me))) + B(btn('⚓ Hire an admiral (' + CB.leaderCost(me) + ')', function () { var r = CB.hireLeader(me, 'a'); if (r.ok) toast(r.l.n + ' (skill ' + r.l.sk + ') joined us. Put them in charge of a fleet.', 'good'); return r.ok ? null : r; }, 'sm', n.gold < CB.leaderCost(me))) + '</div></div>';
  // mercenaries
  h += '<div class="sec"><h3>💰 Soldiers for hire</h3><p class="sub">Ready today and need no manpower, but they cost a lot and their pay is 2.5 times a normal regiment. One company a year.</p><div class="list">';
  CB.mercOffers(me).forEach(function (o) {
    handlers.push(function () { var r = CB.hireMercs(me, o.k); if (r.ok) { snd('coin'); toast(r.txt, 'good', r.a.p); R.centerOn(r.a.p); } return r.ok ? null : r; });
    h += '<button type="button" class="item" data-h="' + (handlers.length - 1) + '"' + (n.gold < o.cost || (n.mercT > S.day) ? ' disabled' : '') + '><span class="grow"><b>' + esc(o.n) + '</b><small>' + (o.size + o.art) + ',000 men (🐎 ' + o.cav + ', 💣 ' + o.art + ') · ' + o.cost + ' gold</small></span><span class="tag">Hire</span></button>';
  });
  h += '</div>' + (n.mercT > S.day ? '<p class="sub">The next company comes looking for work in ' + Math.ceil((n.mercT - S.day) / 30) + ' months.</p>' : '') + '</div>';
  // spies
  var sp = CB.spyOf(me);
  h += '<div class="sec"><h3>🕵️ Spies</h3>';
  if (!sp) h += '<p class="sub">No spy network. Open another nation and press Spy on them. The network grows each month, then you can steal research, stir up trouble, forge claims or rob their treasury.</p>';
  else {
    h += '<p>Spying on <b>' + esc(NS[sp.t].n) + '</b> · network ' + Math.floor(sp.net) + ' / 100 (+' + CB.spyRate(me).toFixed(1) + ' a month) · chance of being caught ' + CB.spyOdds(me) + '%</p><div class="bar"><i style="width:' + Math.floor(sp.net) + '%"></i></div>' + spyButtons(me);
    h += '<div class="row">' + B(btn('Call the spies home', function () { CB.stopSpy(me); }, 'sm')) + '</div>';
  }
  h += '</div>';
  // faith
  h += '<div class="sec"><h3>🙏 Faith: ' + CB.REL[n.rel] + '</h3>';
  var rels = {}; CB.provsOf(me).forEach(function (p) { rels[S.pv[p].r] = (rels[S.pv[p].r] || 0) + 1; });
  h += '<p class="sub">Our provinces: ' + Object.keys(rels).map(function (r) { return CB.REL[r] + ' ' + rels[r]; }).join(' · ') + '</p>';
  Object.keys(rels).forEach(function (r) { if (r === n.rel) return; var c = CB.canConvert(me, r); h += '<div class="row">' + B(btn('Become ' + CB.REL[r] + ' (' + CB.convertCost(me) + ' gold, −2 stability)', function () { return CB.convertFaith(me, r); }, 'sm', !c.ok)) + (c.ok ? '' : '<span class="sub">' + esc(c.why) + '</span>') + '</div>'; });
  if (n.holyT > S.day) h += '<p class="sub">We can call another holy war in ' + Math.ceil((n.holyT - S.day) / 365) + ' years.</p>'; else h += '<p class="sub">Open a neighbor of another faith to call a holy war. Friends of our faith may join it.</p>';
  h += '</div>';
  // forming nations
  h += '<div class="sec"><h3>👑 Form a new nation</h3>';
  if (n.formed) h += '<p>We formed ' + esc(CB.FORM.find(function (f) { return f.k === n.formed; }).n) + '.</p>';
  var shown = 0;
  CB.FORM.forEach(function (f) {
    var st = CB.formStatus(me, f); if (!st.cult && st.have < st.total * 0.25) return; shown++;
    var c = CB.canForm(me, f);
    h += '<div class="item" style="cursor:default"><span class="grow"><b>' + esc(f.n) + '</b><small>' + esc(f.d) + ' · we hold ' + st.have + ' of ' + st.need + ' needed' + (st.done ? ' · already formed' : '') + '</small><span class="bar" style="height:4px"><i style="width:' + Math.min(100, Math.round(st.have / st.need * 100)) + '%"></i></span></span>' + B(btn('Form', function () { var r = CB.formNation(me, f.k); if (r.ok) { snd('ach'); R.mapChanged(); head(NS[me].n, me); $('meName').textContent = NS[me].n; R.shield($('meShield'), me); } return r.ok ? null : r; }, 'sm gold', !c.ok)) + '</div>';
  });
  if (!shown && !n.formed) h += '<p class="sub">No new nation fits our people yet. Germany, Italy, Spain, Great Britain, Russia, Scandinavia, Hindustan and Arabia can be formed by the right peoples.</p>';
  h += '</div>';
  return h;
}
function spyButtons(me) {
  var sp = CB.spyOf(me), h = '<div class="row">';
  Object.keys(CB.SPY_ACTS).forEach(function (k) { var A = CB.SPY_ACTS[k]; h += B(btn(A.e + ' ' + A.n + '<small>needs ' + A.need + '</small>', function () { var r = CB.spyAct(me, k); if (r.ok) { toast('🕵️ ' + r.txt, r.caught ? 'bad' : 'good'); return; } return r; }, 'rbtn', !sp || sp.net < A.need, A.d)); });
  return h + '</div>';
}
// ---------- trade ----------
function tradeTab(me) {
  var S = CB.S, h = '', mine = CB.routesOf(me), inc = CB.routeIncome(me), share = CB.routeShare(me);
  h += '<div class="kv"><b>Merchants</b><span>🐪 ' + mine.length + ' of ' + CB.merchants(me) + ' busy</span><b>Trade routes earn</b><span>+' + inc.toFixed(1) + ' gold a month</span><b>Foreign merchants pay us</b><span>+' + share.toFixed(1) + ' gold a month</span></div>';
  h += '<div class="row">' + B(btn(R.showRoutes ? '🗺️ Hide routes on the map' : '🗺️ Show our routes on the map', function () { R.showRoutes = !R.showRoutes; R.dirty = true; }, 'sm')) + B(btn('🐪 Trade map', function () { setMode('trade'); }, 'sm')) + '</div>';
  h += '<div class="sec"><h3>Our routes</h3>';
  if (!mine.length) h += '<p class="sub">No routes yet. Send a merchant to a rich city below. Routes to the great markets (🪙) and far places pay the most.</p>';
  h += '<div class="list">';
  mine.forEach(function (r) {
    var ok = CB.routeOk(r), v = CB.routeVal(r);
    h += '<div class="item" style="cursor:default"><span class="grow"><b>' + esc(P[r.a].n) + ' → ' + esc(P[r.b].n) + (CB.isMarket(r.b) ? ' 🪙' : '') + '</b><small>' + (ok ? '+' + v.toFixed(1) + ' gold a month' : '⚠️ Cut off: war, enemy troops or a blockade') + (S.pv[r.b].o && S.pv[r.b].o !== me ? ' · ' + esc(NS[S.pv[r.b].o].n) : '') + '</small></span>' + B(btn('End', function () { CB.endRoute(me, r.b); R.mapChanged(); }, 'sm')) + '</div>';
  });
  h += '</div></div>';
  if (mine.length < CB.merchants(me)) {
    h += '<div class="sec"><h3>Best places to trade</h3><div class="list">';
    CB.bestRoutes(me, 8).forEach(function (o) {
      handlers.push(function () { var r = CB.startRoute(me, o.p); if (r.ok) { snd('coin'); toast('A new trade route to ' + P[o.p].n + ' earns +' + r.v.toFixed(1) + ' gold a month.', 'good'); R.mapChanged(); } return r.ok ? null : r; });
      h += '<button type="button" class="item" data-h="' + (handlers.length - 1) + '"><span class="grow"><b>' + esc(P[o.p].n) + (CB.isMarket(o.p) ? ' 🪙' : '') + '</b><small>' + (S.pv[o.p].o ? esc(NS[S.pv[o.p].o].n) + ' · ' : '') + '+' + o.v.toFixed(1) + ' gold a month</small></span><span class="tag g">Trade</span></button>';
    });
    h += '</div><p class="sub">You can also tap any province and open a route to it.</p></div>';
  }
  return h;
}
// ---------- inventions tree ----------
function techTree(me) {
  var n = CB.S.N[me], h = '<div class="sec"><h3>🌳 Inventions</h3><div class="ttree">';
  CB.FIELDS.forEach(function (f, k) {
    var nx = CB.nextInvention(k, n.tech[k]);
    h += '<div class="trow"><span class="tl0">' + f.e + ' ' + esc(f.n) + '</span>';
    CB.INVENTIONS[k].forEach(function (iv, j) {
      var done = n.tech[k] >= iv[0], next = nx && nx[0] === iv[0];
      if (j) h += '<span class="tlink' + (done ? ' done' : '') + '"></span>';
      h += '<span class="tnode' + (done ? ' done' : next ? ' next' : '') + '"><b>Level ' + iv[0] + '</b>' + esc(iv[1]) + (next ? '<br><small>' + Math.max(1, Math.ceil((CB.techCost(me, k) - n.rp[k]) / Math.max(0.1, CB.researchRate(me, k)) + (iv[0] - n.tech[k] - 1) * CB.techCost(me, k) / Math.max(0.1, CB.researchRate(me, k)))) + ' months</small>' : '') + '</span>';
    });
    h += '</div>';
  });
  return h + '</div><p class="sub">Green is done, gold is next. Slide sideways to see more.</p></div>';
}
function traitChips(tr) { return (tr || []).map(function (t) { var T = CB.TRAITS[t]; return '<span class="trait ' + (T.g ? 'good' : 'bad') + '" title="' + esc(T.d) + '">' + T.e + ' ' + esc(T.n) + '</span>'; }).join(''); }
function traitList(tr) { return (tr || []).map(function (t) { var T = CB.TRAITS[t]; return '<li>' + T.e + ' <b>' + esc(T.n) + ':</b> ' + esc(T.d) + '</li>'; }).join(''); }
function rulerSec(id, mine) {
  var n = CB.S.N[id], r = n.ruler, hh = n.heir;
  var h = '<div class="sec"><h3>👑 ' + esc(r.n) + (r.council ? '' : ', age ' + Math.floor(r.age)) + '</h3>';
  if (r.council) return h + '<p class="sub">A council of elders leads, so there is no single ruler or heir.</p></div>';
  h += '<div class="traits">' + (r.tr && r.tr.length ? traitChips(r.tr) : '<span class="sub">No special traits.</span>') + '</div>';
  if (mine && r.tr && r.tr.length) h += '<ul class="tl">' + traitList(r.tr) + '</ul>';
  if (hh) {
    h += '<p style="margin:8px 0 4px"><b>Heir:</b> ' + esc(hh.n) + ', age ' + Math.floor(hh.age) + ' · 📜' + hh.a + ' ⛵' + hh.d + ' 🗡️' + hh.m + '</p><div class="traits">' + (hh.tr.length ? traitChips(hh.tr) : '<span class="sub">No special traits yet.</span>') + '</div>';
    if (mine) { var ce = CB.canEducate(id); h += '<div class="row">' + B(btn('🎓 Hire tutors for the heir (' + CB.eduCost(id) + ')', function () { var r2 = CB.educateHeir(id); if (r2.ok) toast(r2.txt, 'good'); return r2; }, 'sm', !ce.ok)) + '</div>' + (!ce.ok ? '<p class="sub">' + esc(ce.why) + '</p>' : '<p class="sub">Tutors may cure a bad trait, teach a good one or raise a skill.</p>'); }
  } else h += '<p class="sub" style="margin-top:8px">' + (mine ? 'No heir yet. If the ruler dies with no heir, the realm will be shaken, and a crown we married into could even claim the throne of a realm with no heir.' : 'No heir.') + '</p>';
  return h + '</div>';
}
function ledgerBody() {
  var S = CB.S, me = CB.localId(); var ids = CB.NIDS.filter(function (id) { return S.N[id].alive; });
  var cols = [['n', 'Nation'], ['score', 'Score'], ['land', 'Land'], ['dev', 'Wealth'], ['gold', 'Gold'], ['army', 'Army'], ['navy', 'Ships'], ['tech', 'Research']];
  var rows = ids.map(function (id) { var n = S.N[id]; return { id: id, n: NS[id].n, score: n.score, land: CB.provsOf(id).length, dev: CB.devOf(id), gold: Math.round(n.gold), army: S.A.reduce(function (t, a) { return a.o === id ? t + CB.menOf(a) : t; }, 0), navy: CB.shipsOf ? CB.shipsOf(id) : 0, tech: n.tech[0] + n.tech[1] + n.tech[2] }; });
  var sk = (G.ledSort || 'score').replace('-', ''), asc = /-$/.test(G.ledSort || '');
  rows.sort(function (a, b) { var v = sk === 'n' ? (a.n < b.n ? -1 : 1) : b[sk] - a[sk]; return asc ? -v : v; });
  var h = '<p class="sub">Every nation in the world. Tap a column to sort, and a nation to open it.</p><div style="max-height:62vh;overflow:auto"><table class="led"><tr>' + cols.map(function (c) { return '<th data-sort="' + c[0] + '" class="' + (sk === c[0] ? 'on' : '') + '">' + c[1] + (sk === c[0] ? (asc ? ' ▲' : ' ▼') : '') + '</th>'; }).join('') + '</tr>';
  rows.forEach(function (r, k) { h += '<tr data-nat="' + r.id + '" class="' + (r.id === me ? 'me' : '') + '"><td>' + (k + 1) + '. ' + esc(r.n) + '</td><td>' + r.score + '</td><td>' + r.land + '</td><td>' + r.dev + '</td><td>' + fmt(r.gold) + '</td><td>' + fmt(r.army) + '</td><td>' + r.navy + '</td><td>' + r.tech + '</td></tr>'; });
  return h + '</table></div>';
}
function ledgerPanel() { head('World ledger', null); return ledgerBody(); }
// ---------- achievements (kept on this device across games) ----------
var ACHK = 'cbAch';
function achStore() { return load(ACHK) || {}; }
function checkAch() {
  var me = CB.localId(); if (!me || !CB.S.N[me] || !CB.S.N[me].alive) return;
  var have = achStore(), got = CB.checkAch(me), fresh = [];
  got.forEach(function (id) { if (!have[id]) { have[id] = { d: Date.now(), n: NS[me].n, y: CB.year() }; fresh.push(id); } });
  if (!fresh.length) return;
  store(ACHK, have);
  fresh.forEach(function (id, k) { var a = CB.ACH.find(function (x) { return x.id === id; }); setTimeout(function () { toast('🏆 Goal reached: ' + a.e + ' ' + a.n + '!', 'good'); snd('ach'); }, k * 1200); });
}
function goalsBody() {
  var have = achStore(), n = Object.keys(have).filter(function (k) { return CB.ACH.some(function (a) { return a.id === k; }); }).length;
  var h = '<p class="sub">' + n + ' of ' + CB.ACH.length + ' goals reached on this device. They count across all your games.</p>';
  CB.ACH.forEach(function (a) { var g = have[a.id]; h += '<div class="ach' + (g ? '' : ' off') + '"><span class="ae">' + a.e + '</span><span class="grow"><b>' + esc(a.n) + '</b><small>' + esc(a.d) + (g ? ' · reached with ' + esc(g.n) + ' in ' + g.y : '') + '</small></span>' + (g ? '<span class="tag g">Done</span>' : '') + '</div>'; });
  return h;
}
function achModal() { modal('<h2>🏆 Goals to chase</h2><div style="max-height:62vh;overflow:auto;text-align:left">' + goalsBody() + '</div><div class="opts"><button type="button" class="gold" id="mOk">OK</button></div>'); $('mOk').onclick = closeModal; }

function warsPanel() {
  var S = CB.S, me = S.player; head('Wars', null);
  var mine = me ? CB.warsOf(me) : [];
  var h = '';
  if (me && !mine.length) h += '<p>We are at peace.</p>';
  mine.forEach(function (w) {
    var side = CB.sideOf(w, me), ws = side === 'A' ? w.ws : -w.ws;
    var leader = side === 'A' ? w.la === me : w.ld === me;
    h += '<div class="sec"><h3>' + esc(w.name) + '</h3><div class="sub">Since ' + CB.dateStr(w.start, 1) + '</div><div class="wsbar"><i style="left:' + (50 + ws / 2) + '%"></i></div><p>War score: <b>' + (ws > 0 ? '+' : '') + ws + '</b> ' + (ws > 10 ? '(we are winning)' : ws < -10 ? '(we are losing)' : '(even)') + '</p>';
    h += '<p class="sub">Our side: ' + (side === 'A' ? w.A : w.D).map(function (x) { return esc(NS[x].n); }).join(', ') + '<br>Their side: ' + (side === 'A' ? w.D : w.A).map(function (x) { return esc(NS[x].n); }).join(', ') + '</p>';
    h += '<div class="row">' + (leader ? B(btn('🕊️ Peace talks', function () { openPeace(w); }, 'gold')) : B(btn('Leave the war', function () { confirmBox('Leave this war on your own? You lose some prestige.', 'Leave', function () { CB.leaveWar(me, w); refreshPanel(); hud(); }); }))) + '</div></div>';
  });
  var others = S.wars.filter(function (w) { return mine.indexOf(w) < 0; });
  if (me) others.filter(function (w) { return w.holy && CB.RELGRP[S.N[me].rel] === CB.RELGRP[S.N[w.la].rel] && !CB.allied(me, w.ld); }).forEach(function (w) { h += '<div class="sec"><h3>✝️ ' + esc(w.name) + '</h3><p class="sub">A war of our faith. Joining gives +5 prestige.</p><div class="row">' + B(btn('Join the holy war', function () { var r = CB.joinHolyWar(me, w); if (r.ok) toast('We joined ' + w.name + '.', 'war'); return r.ok ? null : r; }, 'red sm')) + '</div></div>'; });
  if (others.length) { h += '<div class="sec"><h3>Other wars in the world</h3><div class="list">'; others.slice(0, 25).forEach(function (w) { h += '<div class="item" style="cursor:default"><span class="grow"><b>' + esc(w.name) + '</b><small>Score ' + w.ws + ' · ' + w.A.length + ' vs ' + w.D.length + ' nations</small></span></div>'; }); h += '</div></div>'; }
  return h;
}
function openPeace(w) {
  var me = CB.S.player; var side = CB.sideOf(w, me);
  var ws = side === 'A' ? w.ws : -w.ws;
  G.peace = { w: w, mode: ws > 5 ? 'demand' : ws < -5 ? 'give' : 'white', terms: { provs: [] } };
  openPanel('peace', w.id);
}
function peacePanel() {
  var S = CB.S, me = S.player, pz = G.peace; if (!pz || S.wars.indexOf(pz.w) < 0) return null;
  var w = pz.w, side = CB.sideOf(w, me), oside = side === 'A' ? 'D' : 'A', ws = side === 'A' ? w.ws : -w.ws;
  var enemy = side === 'A' ? w.ld : w.la;
  head('Peace with ' + NS[enemy].n, enemy);
  var h = '<div class="wsbar"><i style="left:' + (50 + ws / 2) + '%"></i></div><p>War score: <b>' + (ws > 0 ? '+' : '') + ws + '</b>. Ask for what your war score can pay for.</p>';
  h += '<div class="tabs">' + [['demand', 'We demand'], ['white', 'White peace'], ['give', 'We give']].map(function (m) { return B(btn(m[1], function () { pz.mode = m[0]; pz.terms = { provs: [] }; }, pz.mode === m[0] ? 'on' : '')); }).join('') + '</div>';
  var winSide = pz.mode === 'demand' ? side : oside;
  var terms = pz.mode === 'white' ? { white: true } : pz.terms;
  if (pz.mode !== 'white') {
    var valid = CB.peaceValidProvs(w, winSide);
    if (!valid.length) h += '<p class="sub">' + (pz.mode === 'demand' ? 'Capture their provinces (or forge claims) to be able to demand them.' : 'They hold none of our provinces.') + '</p>';
    valid.sort(function (a, b) { return S.pv[b].d - S.pv[a].d; });
    valid.forEach(function (p) {
      var c = CB.peaceCost(w, winSide, { provs: [p] });
      var held = (winSide === side ? (side === 'A' ? w.A : w.D) : (side === 'A' ? w.D : w.A)).indexOf(S.pv[p].c) >= 0;
      h += '<label class="check"><input type="checkbox" data-pp="' + p + '"' + (terms.provs.indexOf(p) >= 0 ? ' checked' : '') + '><span style="flex:1">' + esc(P[p].n) + ' <span class="sub">(' + esc(NS[S.pv[p].o].n) + ', wealth ' + S.pv[p].d + (held ? '' : ', not captured') + ')</span></span><b>' + c + '</b></label>';
    });
    if (pz.mode === 'demand') {
      h += '<div class="row"><span class="sub">Gold:</span>' + [0, 50, 100, 200, 400].map(function (gv) { return B(btn(String(gv), function () { pz.terms.gold = gv; }, 'sm' + ((pz.terms.gold || 0) === gv ? ' on' : ''))); }).join('') + '</div>';
      if (CB.devOf(enemy) < CB.devOf(me)) h += '<label class="check"><input type="checkbox" id="pzV"' + (pz.terms.vassal ? ' checked' : '') + '><span>Make them our vassal</span></label>';
    }
  }
  var cost = pz.mode === 'white' ? 0 : CB.peaceCost(w, winSide, terms);
  var acc = pz.mode === 'give' ? { ok: true } : CB.aiAcceptPeace(w, side, terms);
  h += '<p>Cost: <b>' + cost + '</b> · ' + (acc.ok ? '<span style="color:#9ee08f">They would accept.</span>' : '<span style="color:#ff9a8a">They would refuse.</span>') + '</p>';
  h += '<div class="row">' + B(btn('Send the offer', function () {
    if (S.wars.indexOf(w) < 0) return;
    var r = CB.proposePeace(me, w, winSide, terms, pz.mode === 'give');
    if (r.ok) { G.peace = null; closePanel(); R.mapChanged(); hud(); }
    else if (r.why) toast(r.why, r.pending ? 'info' : 'bad');
  }, 'gold', pz.mode === 'give' && !terms.provs.length)) + '</div>';
  setTimeout(function () { var v = $('pzV'); if (v) v.onchange = function () { pz.terms.vassal = v.checked; refreshPanel(); }; }, 0);
  return h;
}
function logPanel() {
  var S = CB.S; head('News', null);
  var h = '<div class="list">';
  S.msgs.slice().reverse().slice(0, 80).forEach(function (m, k) {
    handlers.push(function () { if (m.p >= 0) { R.centerOn(m.p, 1.6); openProv(m.p); } });
    h += '<button type="button" class="item" data-h="' + (handlers.length - 1) + '"><span class="grow"><small>' + CB.dateStr(m.d, 1) + '</small>' + (m.k === 'war' ? '⚔️ ' : m.k === 'good' ? '✅ ' : m.k === 'bad' ? '⚠️ ' : '') + esc(m.t) + '</span></button>';
  });
  return h + '</div>';
}

// ---------------- battle box ----------------
function updateBattleBox(force) {
  var S = CB.S, box = $('battle');
  var b = S.battles.find(function (x) { return x.id === G.battleId; });
  if (!b && S.player) b = S.battles.find(function (x) { return x.s[0].concat(x.s[1]).some(function (id) { var a = CB.armyById(id); return a && a.o === S.player; }); });
  if (!b) { if (!box.classList.contains('hide')) { box.classList.add('hide'); } return; }
  G.battleId = b.id;
  var side = function (ids) { var men = 0, mor = 0, n = 0, o = null; ids.forEach(function (id) { var a = CB.armyById(id); if (!a) return; o = o || a.o; a.regs.forEach(function (r) { men += r.s; mor += Math.max(0, r.m); n++; }); }); return { men: men, mor: n ? mor / n / 2.5 : 0, o: o }; };
  var a = side(b.s[0]), d = side(b.s[1]);
  var nm = function (o) { return o === 'REB' ? 'Rebels' : o ? NS[o].n : '?'; };
  var bar = function (v, c) { return '<div class="bar"><i style="width:' + Math.round(Math.min(1, v) * 100) + '%;background:' + c + '"></i></div>'; };
  box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>⚔️ Battle of ' + esc(P[b.p].n) + '</b><span class="sub">' + CB.TER[P[b.p].t].n + ' · day ' + b.day + ' · ' + (b.phase ? 'Charge!' : 'Volley!') + '</span><button type="button" class="sm" id="bClose">✕</button></div>' +
    '<div class="sides"><div class="side"><b>' + esc(nm(a.o)) + '</b>' + fmt(a.men) + ' men · 🎲' + b.roll[0] + bar(a.mor, '#6fd36a') + '</div><div class="vs">VS</div><div class="side" style="text-align:right"><b>' + esc(nm(d.o)) + '</b>' + fmt(d.men) + ' men · 🎲' + b.roll[1] + bar(d.mor, '#e5534b') + '</div></div>';
  box.classList.remove('hide');
  $('bClose').onclick = function () { box.classList.add('hide'); G.battleId = -1; };
  if (force) R.centerOn(b.p);
}

// ---------------- menu, save and load ----------------
function gameMenu() {
  pause(true);
  var h = '<h2>☰ Menu</h2><div class="opts">';
  h += '<button type="button" id="gResume" class="gold">Back to the game</button>';
  if (CB.Net && CB.Net.role) h += '<div class="sub" style="text-align:left">👥 Room ' + esc(CB.Net.code) + ': ' + CB.Net.roster.map(function (r) { return esc(r.name) + (r.nat ? ' (' + esc(NS[r.nat].n) + ')' : '') + (r.on ? '' : ' · away'); }).join(', ') + '</div><button type="button" id="gChat">💬 Send a message to everyone</button>';
  if (CB.S.player) h += '<button type="button" id="gSave">💾 Save game</button>';
  h += '<button type="button" id="gLoad">📂 Load game</button><button type="button" id="gGfx">Graphics: ' + (R.hq ? 'Fancy' : 'Simple') + '</button><button type="button" id="gSnd">' + (opts.snd === false ? '🔇 Sound off' : '🔊 Sound on') + '</button><button type="button" id="gMus">' + (opts.music === false || opts.snd === false ? '🎵 Music off' : '🎵 Music on') + '</button><button type="button" id="gHow">How to play</button><button type="button" id="gQuit">Quit to title</button></div><p class="sub" style="text-align:center"><a href="/labs/">← Walker Labs home</a></p>';
  modal(h);
  $('gResume').onclick = closeModal;
  if ($('gChat')) $('gChat').onclick = function () { modal('<h2>💬 Message</h2><input id="chatT" maxlength="120" style="width:100%;min-height:44px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.3);color:var(--ink);padding:6px 10px;font:16px Lexend"><div class="opts"><button type="button" class="gold" id="chatGo">Send</button><button type="button" id="chatNo">Cancel</button></div>'); $('chatGo').onclick = function () { var t = $('chatT').value.trim(); if (t) { CB.Net.chat(t); toast('💬 You: ' + t, 'info'); } closeModal(); }; $('chatNo').onclick = closeModal; };
  if ($('gSave')) $('gSave').onclick = saveMenu;
  $('gLoad').onclick = loadMenu;
  $('gGfx').onclick = function () { toggleGfx(); gameMenu(); };
  $('gSnd').onclick = function () { $('muteBtn').onclick(); gameMenu(); };
  if ($('gMus')) $('gMus').onclick = function () { $('tMus').onclick(); gameMenu(); };
  $('gHow').onclick = howTo;
  $('gQuit').onclick = function () { autosave(); closeModal(); if (CB.Net && CB.Net.role) CB.Net.leave(); showTitle(); };
}
function meta() { var S = CB.S; return { n: S.player ? NS[S.player].n : 'Watching', d: CB.dateStr(S.day, 1), at: Date.now() }; }
function autosave() { if (!CB.S || !CB.S.player || G.screen !== 'game' || (CB.Net && CB.Net.role === 'guest')) return; trim(); store(SAVE + 'auto', { meta: meta(), data: CB.saveData() }); }
function trim() { var S = CB.S; if (S.msgs.length > 60) S.msgs = S.msgs.slice(-60); }
function saveMenu() {
  var h = '<h2>💾 Save game</h2><div class="opts">';
  [1, 2, 3].forEach(function (k) { var sv = load(SAVE + k); h += '<button type="button" data-s="' + k + '">Slot ' + k + ': ' + (sv ? esc(sv.meta.n + ', ' + sv.meta.d) : 'empty') + '</button>'; });
  modal(h + '<button type="button" id="sBack">Back</button></div>');
  [].forEach.call(document.querySelectorAll('[data-s]'), function (b) { b.onclick = function () { trim(); var ok = store(SAVE + b.dataset.s, { meta: meta(), data: CB.saveData() }); if (ok) { toast('Game saved in slot ' + b.dataset.s + '.', 'good'); closeModal(); } else alertBox('There was not enough room to save. Try deleting an old save.'); }; });
  $('sBack').onclick = gameMenu;
}
function loadMenu() {
  var h = '<h2>📂 Load game</h2><div class="opts">';
  var any = false;
  ['auto', 1, 2, 3].forEach(function (k) { var sv = load(SAVE + k); if (!sv) return; any = true; h += '<button type="button" data-l="' + k + '">' + (k === 'auto' ? 'Autosave' : 'Slot ' + k) + ': ' + esc(sv.meta.n + ', ' + sv.meta.d) + '</button>'; });
  if (!any) h += '<p>No saved games yet.</p>';
  modal(h + '<button type="button" id="lBack">Back</button></div>');
  [].forEach.call(document.querySelectorAll('[data-l]'), function (b) { b.onclick = function () { var sv = load(SAVE + b.dataset.l); try { CB.loadData(sv.data); closeModal(); $('pick').classList.add('hide'); resumeGame(); } catch (e) { alertBox('This save could not be loaded: ' + e.message); } }; });
  $('lBack').onclick = function () { if (G.screen === 'game') gameMenu(); else closeModal(); };
}
function howTo() {
  modal('<h2>📖 How to play</h2><div style="max-height:60vh;overflow:auto;user-select:text">' +
    '<p><b>Time:</b> press ▶ to let days pass and ⏸ to stop. Use − and + for speed. The game pauses itself when something important happens.</p>' +
    '<p><b>Armies:</b> tap your army (the shield with a gold edge), then tap a province to march there, or drag the shield onto a province. Tap an enemy army to attack it. Battles start when enemies meet. Terrain matters: attacking into mountains, hills, forests and marshes is harder.</p>' +
    '<p><b>Recruiting:</b> press 🛡️ Armies at the bottom. Pick a province, pick how many (1, 3, 5 or 10) and the kind of troops. New regiments are ready in 30 days. The list also shows every army you have; tap one to go to it.</p>' +
    '<p><b>Sieges:</b> park your army in an enemy province to besiege it. Forts take a long time, and cannons help. Captured provinces give you war score.</p>' +
    '<p><b>War and peace:</b> forge a claim on a province first so your people support the war. When your war score is high, open ⚔️ Wars and make peace to take the provinces you captured.</p>' +
    '<p><b>Money:</b> provinces pay taxes. Spend gold on buildings, more wealth, regiments and stability. Too much debt leads to bankruptcy.</p>' +
    '<p><b>Friends:</b> tap any country to see what it thinks of you. Improve relations, send gifts and make alliances. Conquering too fast scares your neighbors into a coalition.</p>' +
    '<p><b>Research:</b> 📜 Statecraft, ⛵ Seafaring and 🗡️ Warfare grow on their own. Pick one as your focus in 👑 Realm.</p>' +
    '<p><b>Map:</b> drag to move, pinch or scroll to zoom. The map button at the bottom left switches the map: countries, friends and enemies, terrain, wealth and faith.</p>' +
    '<p><b>Keys:</b> Space pauses, 1 to 5 set speed, arrows or WASD move the map, + and − zoom, M changes the map, R opens your realm, F opens your armies, Tab jumps to your next army, Esc closes panels.</p>' +
    '<p class="sub">The game ends in 1910, but you can keep playing.</p></div><div class="opts"><button type="button" class="gold" id="hOk">Got it</button></div>');
  $('hOk').onclick = function () { if (G.screen === 'game') closeModal(); else closeModal(); };
}
var TUT = [
  ['👑 Welcome!', 'You rule your nation from ' + ((CB.S && CB.S.sy) || 1453) + '. Your land is marked with your color and a gold star on your capital.'],
  ['⏯️ Time', 'Time is stopped. Press ▶ at the top to start it, and − or + to change speed.'],
  ['⚔️ Armies', 'Tap one of your shields (gold edge), then tap a province to march there. You can also drag the shield onto a province.'],
  ['🛡️ Recruit', 'Press Armies at the bottom to see all your armies and train 1, 3, 5 or 10 regiments at once.'],
  ['📍 Provinces', 'Tap any province to build, recruit, or look at its owner. Tap a country to make friends or declare war.'],
  ['📜 Claims', 'Before a war, forge a claim on a province you want. Then you can declare war without upsetting your people.']
];
function tutorial(k) {
  k = k || 0;
  if (k >= TUT.length) { opts.tutDone = 1; store(OPTS, opts); closeModal(); return; }
  modal('<h2>' + TUT[k][0] + '</h2><p>' + TUT[k][1] + '</p><div class="opts"><button type="button" class="gold" id="tN">' + (k === TUT.length - 1 ? 'Start playing' : 'Next') + '</button><button type="button" id="tS">Skip tips</button></div><p class="sub">Tip ' + (k + 1) + ' of ' + TUT.length + '</p>');
  $('tN').onclick = function () { tutorial(k + 1); };
  $('tS').onclick = function () { opts.tutDone = 1; store(OPTS, opts); closeModal(); };
}

// the player's armies that the computer leads
var _aiDaily = CB.aiDaily;
CB.aiDaily = function () {
  _aiDaily();
  var S = CB.S; if (!S.player) return;
  S.A.forEach(function (a) { if (CB.isHuman(a.o) && a.auto && !a.ret && !a.path.length && !CB.inBattle(a) && (a.id + S.day) % 5 === 0) CB.aiArmyThink(a); });
};

// ---------- playing with friends ----------
function friendsMenu() {
  var nm = opts.mpName || '';
  var h = '<h2>👥 Play with friends</h2><p>Up to 4 players share one world. One person hosts and the others join with a 5-letter code. The host\'s device runs the game, so the host should keep the game open.</p>';
  h += '<label class="sub" for="mpName">Your name</label><input id="mpName" maxlength="16" value="' + esc(nm) + '" placeholder="Your first name" style="width:100%;min-height:44px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.3);color:var(--ink);padding:6px 10px;font:16px Lexend">';
  h += '<div class="opts"><button type="button" class="gold" id="mpHost">Host a game</button></div>';
  h += '<label class="sub" for="mpCode">Or join with a code</label><div class="row"><input id="mpCode" maxlength="5" placeholder="ABCDE" style="flex:1;min-height:44px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.3);color:var(--ink);padding:6px 10px;font:20px Lexend;letter-spacing:4px;text-transform:uppercase"><button type="button" id="mpJoin">Join</button></div>';
  h += '<p class="sub" id="mpStat">Checking the game server…</p><div class="opts"><button type="button" id="mpBack">Back</button></div>';
  modal(h);
  CB.Net.check().then(function (r) { var e = $('mpStat'); if (e) e.textContent = r === 'ok' ? '✅ The game server is ready (F-OK).' : r === 'rules' ? '⚠️ The game server said no (F-RULES). Ask Mr. Walker to check the database rules.' : r === 'none' ? 'Playing with friends is not set up yet.' : '⚠️ Could not reach the game server (F-NET). Check the internet, or use Chrome.'; });
  var getName = function () { var v = ($('mpName').value || '').trim().slice(0, 16); if (!v) { $('mpStat').textContent = 'Type your name first.'; return ''; } opts.mpName = v; store(OPTS, opts); return v; };
  $('mpHost').onclick = function () {
    var n = getName(); if (!n) return; $('mpStat').textContent = 'Opening a room…';
    G.start = G.start || 1300; CB.newGame(null, { noHist: true, start: CB.Net.lobby.start }); R.mapChanged();
    CB.Net.host(n, function () { lobby(); }, function (why) { $('mpStat').textContent = why; });
  };
  $('mpJoin').onclick = function () {
    var n = getName(); if (!n) return; var code = CB.Net.cleanCode($('mpCode').value);
    if (code.length !== 5) { $('mpStat').textContent = 'Room codes have 5 letters and numbers.'; return; }
    $('mpStat').textContent = 'Joining room ' + code + '…';
    CB.Net.join(code, n, function () { lobby(); }, function (why) { if ($('mpStat')) $('mpStat').textContent = why; else alertBox(why); });
  };
  $('mpBack').onclick = closeModal;
}
function lobby() {
  var Nt = CB.Net, host = Nt.role === 'host', L = Nt.lobby;
  G.screen = 'lobby';
  // friends need the right year's world to pick a nation from
  if (!CB.S || CB.S.sy !== L.start || CB.S.player) { CB.newGame(null, { noHist: true, start: L.start }); R.mapChanged(); }
  var me = host ? Nt.roster[0] : Nt.roster.find(function (r) { return r.name === Nt.myName; });
  var h = '<h2>👥 ' + (host ? 'Your room' : 'Room ' + esc(Nt.code)) + '</h2>';
  if (host) h += '<p style="text-align:center">Room code<br><b style="font-size:34px;letter-spacing:6px;color:#ffe3a0">' + esc(Nt.code) + '</b></p><p class="sub" style="text-align:center">Friends press Play with friends, type this code and join.</p>';
  h += '<p class="sub">Start: <b>' + L.start + '</b> · Unknown world: <b>' + (L.fog ? 'on' : 'off') + '</b></p>';
  if (host) h += '<div class="row">' + [1300, 1453].map(function (y) { return '<button type="button" class="sm' + (L.start === y ? ' on' : '') + '" data-ly="' + y + '">' + y + '</button>'; }).join('') + '<button type="button" class="sm' + (L.fog ? ' on' : '') + '" id="lFog">🌫️ Unknown world</button></div>';
  h += '<div class="list">';
  Nt.roster.forEach(function (r, k) { h += '<div class="item" style="cursor:default">' + (r.nat ? '<canvas width="44" height="50" data-shield="' + r.nat + '"></canvas>' : '') + '<span class="grow"><b>' + esc(r.name) + (k === 0 ? ' (host)' : '') + '</b><small>' + (r.nat ? esc(NS[r.nat].n) : 'Picking a nation…') + (r.on ? '' : ' · not connected') + '</small></span></div>'; });
  h += '</div>';
  var q = G.lq || '';
  h += '<label class="sub" for="lq">Pick your nation</label><input id="lq" value="' + esc(q) + '" placeholder="Search…" style="width:100%;min-height:40px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.3);color:var(--ink);padding:6px 10px;font:15px Lexend"><div class="list" style="max-height:32vh;overflow:auto" id="lList"></div>';
  h += '<div class="opts">' + (host ? '<button type="button" class="gold" id="lGo"' + (me && me.nat ? '' : ' disabled') + '>Start the game</button>' : '<p class="sub">The host starts the game when everyone is ready.</p>') + '<button type="button" id="lLeave">Leave</button></div><p class="sub" id="lMsg"></p>';
  modal(h);
  [].forEach.call($('modalBox').querySelectorAll('canvas[data-shield]'), function (c) { R.shield(c, c.dataset.shield); });
  var list = function () {
    var S = CB.S, qq = ($('lq').value || '').toLowerCase(); G.lq = $('lq').value;
    var ids = CB.NIDS.filter(function (id) { return S.N[id].alive && (!qq || NS[id].n.toLowerCase().indexOf(qq) >= 0); }).sort(function (a, b) { return CB.devOf(b) - CB.devOf(a); }).slice(0, qq ? 40 : 30);
    var box = $('lList'); box.innerHTML = '';
    ids.forEach(function (id) {
      var taken = Nt.roster.some(function (r) { return r.nat === id && r !== me; });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'item' + (me && me.nat === id ? ' on' : ''); b.disabled = taken;
      b.innerHTML = '<canvas width="40" height="46"></canvas><span class="grow"><b>' + esc(NS[id].n) + '</b><small>' + CB.provsOf(id).length + ' provinces' + (taken ? ' · taken' : '') + '</small></span>';
      R.shield(b.querySelector('canvas'), id);
      b.onclick = function () { if (host) { me.nat = id; Nt.lobbyChanged(); } else Nt.pick(id); };
      box.appendChild(b);
    });
  };
  list(); $('lq').oninput = list;
  [].forEach.call($('modalBox').querySelectorAll('[data-ly]'), function (b) { b.onclick = function () { L.start = +b.dataset.ly; Nt.roster.forEach(function (r) { r.nat = null; }); CB.newGame(null, { noHist: true, start: L.start }); R.mapChanged(); Nt.lobbyChanged(); }; });
  if ($('lFog')) $('lFog').onclick = function () { L.fog = !L.fog; Nt.lobbyChanged(); };
  if ($('lGo')) $('lGo').onclick = function () { var why = Nt.startGame(); if (why) $('lMsg').textContent = why; else closeModal(); };
  $('lLeave').onclick = function () { Nt.leave(); closeModal(); G.screen = 'title'; showTitle(); };
  Nt.onLobby = function () { if (G.screen === 'lobby' && !Nt.lobby.started) lobby(); };
  Nt.onStart = function () { closeModal(); G.screen = 'game'; $('title').classList.add('hide'); $('pick').classList.add('hide'); ['top', 'modes', 'dock', 'zoom'].forEach(function (k) { $(k).classList.remove('hide'); }); var id = CB.S.player; if (id) { R.shield($('meShield'), id); $('meName').textContent = NS[id].n; var c = CB.capitalOf(id); if (c >= 0) R.centerOn(c, 1.6); } R.mapChanged(); layout(); hud(); toast('The game has started. You rule ' + NS[id].n + '.', 'good'); };
  Nt.onLost = function (why) { G.screen = 'title'; showTitle(); alertBox(why); };
}
CB.UI = { customSpot: function (i) { customSpot(i); }, declareFlow: function (t) { declareFlow(t); }, openProv: function (i) { openProv(i); }, toast: toast, hud: hud, refreshPanel: refreshPanel, modal: modal, closeModal: closeModal, alertBox: alertBox, showEvent: showEvent, showPeaceOffer: showPeaceOffer, askAlliance: askAlliance, startGame: startGame, showTitle: showTitle, enterGame: function () { resumeGame(); }, esc: esc, snd: snd, G: G, load: load, store: store };
window.addEventListener('beforeunload', function () { autosave(); });
document.addEventListener('visibilitychange', function () { if (document.hidden) { autosave(); if (CB.S && G.screen === 'game') pause(true); } });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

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
    if (m.k === 'info' && !/declared war|fallen|Rebels/.test(m.t)) { if (m.t.length < 4) return; }
    toast(m.t, m.k, m.p);
    if (m.k === 'war') { snd('war'); pause(true); }
    else if (m.k === 'good') snd('good'); else if (m.k === 'bad') snd('bad');
  };
  CB.onMapChange = function () { R.mapChanged(); };
  CB.onWar = function () { R.mapChanged(); refreshPanel(); };
  CB.onBattle = function (b) { G.battleId = b.id; snd('battle'); };
  CB.onBattleEnd = function () { };
  CB.onEvent = function (ev, text, ctx) { pause(true); showEvent(ev, text, ctx); };
  CB.onPeaceOffer = function (w, side, terms, from, concession) { pause(true); showPeaceOffer(w, side, terms, from, concession); };
  CB.onAsk = function (kind, from) { if (kind === 'alliance') { pause(true); askAlliance(from); } };
  CB.onPlayerDead = function () { pause(true); setTimeout(showDead, 200); };
  CB.onEnd = function () { pause(true); showEnd(); };
  CB.onNewYear = function () { autosave(); };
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
  G.start = y; G.pickId = null; R.sel = -1;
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
    var hard = dev > 120 ? 'Easy start' : dev > 50 ? 'Medium' : dev > 20 ? 'Hard' : 'Very hard';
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
function startGame(id) {
  CB.newGame(id, { diff: G.diff, start: G.start || 1300 });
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
  if (!id || !S.N[id].alive) { c.innerHTML = '<span class="chip">' + (id ? 'Your realm has fallen' : '👁 Watching the world') + '</span>'; return; }
  var n = S.N[id], inc = CB.income(id);
  var regs = CB.regsOf(id), fl = CB.forceLimit(id);
  c.innerHTML =
    '<span class="chip" title="Gold">🪙 ' + fmt(n.gold) + ' <small class="' + (inc.net >= 0 ? 'pos' : 'neg') + '">' + sgn(inc.net, 1) + '</small></span>' +
    '<span class="chip" title="Manpower (men ready to recruit)">👥 ' + fmt(n.mp) + '</span>' +
    '<span class="chip" title="Army size / limit">⚔️ ' + regs + '/' + fl + '</span>' +
    '<span class="chip" title="Stability">⚖️ ' + sgn(n.stab) + '</span>' +
    '<span class="chip wide" title="Prestige">⭐ ' + Math.round(n.pres) + '</span>' +
    '<span class="chip wide" title="Research levels">📜' + n.tech[0] + ' ⛵' + n.tech[1] + ' 🗡️' + n.tech[2] + '</span>';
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
  if (G.screen !== 'game' || S.paused || modalOpen) { G.acc = 0; return; }
  G.acc += dt * SPEEDS[S.speed - 1];
  var n = 0;
  while (G.acc >= 1 && n < 16) { G.acc -= 1; CB.tick(); n++; if (performance.now() - now > 28) { G.acc = Math.min(G.acc, 1); break; } if (S.paused) break; }
  if (n) { G.ticked = true; R.dirty = true; }
}
setInterval(simStep, 40);
function loop(now) {
  requestAnimationFrame(loop);
  var S = CB.S; if (!S) return;
  var running = G.screen === 'game' && !S.paused;
  if (G.ticked) { G.ticked = false; if (now - lastHud > 200) { hud(); lastHud = now; } if (now - lastPanel > 700) { refreshPanel(true); lastPanel = now; } updateBattleBox(); }
  var anim = running ? R.hq : (R.hq && R.selArmy && G.screen === 'game');
  var minGap = running ? (R.hq ? 40 : 60) : (R.dirty ? 16 : 80);
  if ((R.dirty || anim) && now - lastDraw >= minGap) {
    var gap = now - lastDraw; lastDraw = now; R.draw(now);
    // switch to Simple if frames come too slowly while time runs (measures the real frame gap, not just script time)
    if (!perf.done && !G.gfxChosen && running && R.hq && gap < 2000) { perf.n++; perf.sum += gap; if (perf.n >= 90) { var avg = perf.sum / perf.n; perf.n = 0; perf.sum = 0; if (avg > 110) { perf.done = true; R.setHq(false); toast('The game switched to Simple graphics to run faster. You can change it in the ☰ menu.', 'info'); } } }
  }
}
function pause(on) { var S = CB.S; S.paused = on === undefined ? !S.paused : on; G.acc = 0; hud(); }

// ---------------- input ----------------
var ptrs = {}, drag = null, pinch = null, moved = false, downAt = 0, armyDrag = null;
function dropArmy() {
  var S = CB.S, d = armyDrag, i = d.to, a0 = d.list[0]; R.pathPreview = null;
  if (i < 0 || i === a0.p) { selectArmy(a0); return; }
  // armies dragged together from one spot march as one
  var here = d.list.filter(function (a) { return a.p === a0.p && !a.path.length && S.A.indexOf(a) >= 0; });
  if (here.length > 1 && here.indexOf(a0) >= 0) here.forEach(function (o) { if (o !== a0) { a0.regs = a0.regs.concat(o.regs); S.A.splice(S.A.indexOf(o), 1); } });
  if (CB.moveArmy(a0, i)) { snd('click'); selectArmy(a0); }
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
    else if (k >= '1' && k <= '5') { CB.S.speed = +k; hud(); }
    else if (k === '+' || k === '=') R.zoomAt(innerWidth / 2, innerHeight / 2, 1.25);
    else if (k === '-' || k === '_') R.zoomAt(innerWidth / 2, innerHeight / 2, 0.8);
    else if (k === 'Escape') { if (R.selArmy) { R.selArmy = null; R.dirty = true; closePanel(); } else closePanel(); }
    else if (/^Arrow|^[wasd]$/i.test(k)) { var s = 80 / R.cam.z; if (k === 'ArrowLeft' || k === 'a') R.cam.x -= s; if (k === 'ArrowRight' || k === 'd') R.cam.x += s; if (k === 'ArrowUp' || k === 'w') R.cam.y -= s; if (k === 'ArrowDown' || k === 's') R.cam.y += s; R.clampCam(); R.dirty = true; e.preventDefault(); }
    else if (k === 'm') { var ms = ['pol', 'dip', 'ter', 'dev', 'rel']; setMode(ms[(ms.indexOf(R.mode) + 1) % ms.length]); }
    else if (k === 'r') openPanel('realm');
    else if (k === 'Tab' || k === '.' || k === ',') { e.preventDefault(); cycleArmy(k === ',' || e.shiftKey ? -1 : 1); }
    else if (k === 'f') openPanel('armies');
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
  if (G.screen === 'pick') { var ip = R.pick(x, y); if (ip >= 0 && CB.S.pv[ip].o) { G.pickId = CB.topLord(CB.S.pv[ip].o) === CB.S.pv[ip].o ? CB.S.pv[ip].o : CB.S.pv[ip].o; listPick(); pickInfo(G.pickId); R.sel = ip; R.dirty = true; } return; }
  if (G.screen !== 'game') return;
  var S = CB.S;
  // battle icon?
  var bt = S.battles.find(function (b) { var p = R.worldToScreen(P[b.p].lx, P[b.p].ly); return Math.hypot(p[0] - x, p[1] - 16 - y) < 22; });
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
    if (CB.moveArmy(sel, i)) { snd('click'); R.pathPreview = null; R.dirty = true; refreshPanel(); }
    else toast(sel.ret ? 'This army is retreating and cannot take orders.' : CB.inBattle(sel) ? 'This army is fighting a battle.' : 'Your army cannot reach ' + P[i].n + '. You may need permission to cross, or a sea route.', 'info');
    return;
  }
  if (i < 0) { R.sel = -1; R.selArmy = null; R.dirty = true; closePanel(); return; }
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
    h += '<div class="row">' + (canJoin ? B(btn('🔗 Join armies that share a province', function () { Object.keys(stack).forEach(function (p) { var l = stack[p]; if (l.length < 2) return; var a0 = l[0]; l.slice(1).forEach(function (o) { a0.regs = a0.regs.concat(o.regs); S.A.splice(S.A.indexOf(o), 1); }); }); }, 'sm')) : '') + B(btn(allAuto ? '🤖 Stop the computer leading them' : '🤖 Let the computer lead all', function () { list.forEach(function (a) { a.auto = !allAuto; }); }, 'sm' + (allAuto ? ' on' : ''))) + '</div><div class="list" style="margin-top:8px">';
    list.forEach(function (a) {
      var st = armyStatus(a), cnt = { i: 0, c: 0, a: 0 }, mor = 0, mm = CB.maxMorale(a.o);
      a.regs.forEach(function (r) { cnt[r.t]++; mor += Math.max(0, r.m); }); var mf = mor / (mm * a.regs.length);
      handlers.push(function () { R.centerOn(a.p, 1.6); selectArmy(a); });
      h += '<button type="button" class="item" data-h="' + (handlers.length - 1) + '"><span class="grow"><b>' + fmt(CB.menOf(a)) + ' men in ' + esc(P[a.p].n) + '</b><small>🛡️ ' + cnt.i + ' · 🐎 ' + cnt.c + ' · 💣 ' + cnt.a + ' · morale ' + Math.round(mf * 100) + '%' + (a.auto ? ' · 🤖' : '') + '</small><span class="bar" style="height:4px"><i style="width:' + Math.round(mf * 100) + '%;background:' + (mf > 0.6 ? '#6fd36a' : mf > 0.3 ? '#f0c040' : '#e5534b') + '"></i></span></span><span class="tag ' + st[1] + '">' + esc(st[0]) + '</span></button>';
    });
    h += '</div>';
  }
  h += '<p class="sub">Tip: press Tab to jump from army to army, or drag an army onto a province to march.</p>';
  return h + '</div>';
}
function selectArmy(a) { R.selArmy = a.id; R.sel = -1; R.dirty = true; openPanel('army', a.id); if (a.o === CB.S.player) hint('Tap any province to march there.', 3000); }
function setMode(m) { R.mode = m; R.mapChanged(); [].forEach.call($('modes').children, function (b) { b.classList.toggle('on', b.dataset.m === m); }); }

// ---------------- buttons ----------------
function bindUI() {
  $('tNew').onclick = function () { snd('click'); showPick(); };
  $('tContinue').onclick = function () { var sv = load(SAVE + 'auto'); if (!sv) return; try { CB.loadData(sv.data); resumeGame(); } catch (e) { alertBox('This save could not be loaded: ' + e.message); } };
  $('tLoad').onclick = function () { loadMenu(); };
  $('tHow').onclick = function () { howTo(); };
  $('tGfx').onclick = function () { toggleGfx(); };
  $('tSnd').onclick = function () { opts.snd = opts.snd === false; store(OPTS, opts); sndLabel(); };
  $('pickSearch').oninput = listPick;
  $('pickBack').onclick = function () { showTitle(); CB.newGame(null, { noHist: true, start: G.start }); R.sel = -1; R.mapChanged(); };
  [].forEach.call(document.querySelectorAll('#pickStart button'), function (b) { b.onclick = function () { setPickStart(+b.dataset.start); }; });
  $('pickGo').onclick = function () { if (G.pickId) startGame(G.pickId); };
  $('pickWatch').onclick = function () { startGame(null); };
  [].forEach.call(document.querySelectorAll('[data-diff]'), function (b) { b.onclick = function () { G.diff = b.dataset.diff; [].forEach.call(document.querySelectorAll('[data-diff]'), function (x) { x.classList.toggle('on', x === b); }); }; });
  $('pauseBtn').onclick = function () { pause(); };
  $('slowBtn').onclick = function () { CB.S.speed = Math.max(1, CB.S.speed - 1); hud(); };
  $('fastBtn').onclick = function () { CB.S.speed = Math.min(5, CB.S.speed + 1); hud(); };
  $('menuBtn').onclick = function () { gameMenu(); };
  $('me').onclick = function () { if (CB.S.player) openPanel('realm'); };
  $('realmBtn').onclick = function () { if (CB.S.player) openPanel('realm'); else openPanel('ledger'); };
  $('warsBtn').onclick = function () { openPanel('wars'); };
  $('armiesBtn').onclick = function () { if (CB.S.player) openPanel('armies'); };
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
  $('pClose').onclick = function () { closePanel(); if (R.selArmy) { R.selArmy = null; R.dirty = true; } };
  $('pBack').onclick = function () { G.stack.pop(); var top = G.stack.pop(); if (top) openPanel(top.t, top.a); else closePanel(); };
}
function gfxLabel() { $('tGfx').textContent = 'Graphics: ' + (R.hq ? 'Fancy' : 'Simple'); }
function sndLabel() { $('tSnd').textContent = opts.snd === false ? '🔇 Sound off' : '🔊 Sound on'; }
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
    b.onclick = function () { var r = CB.applyEvent(ev, +b.dataset.k, ctx); closeModal(); if (r) toast(ev.e + ' ' + r, 'info'); hud(); R.mapChanged(); refreshPanel(); };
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
function closePanel() { $('panel').classList.add('hide'); G.panel = null; G.stack = []; if (R.sel >= 0) { R.sel = -1; R.dirty = true; } R.hiProvs = null; }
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
  } catch (e) { h = '<p>Something went wrong showing this panel.</p>'; if (window.console) console.error(e); }
  if (h === null) { closePanel(); return; }
  $('pbody').innerHTML = h;
  bindHandlers(); drawShields();
  var rps = $('rpSel'); if (rps) rps.onchange = function () { G.rp = +rps.value; refreshPanel(); };
  [].forEach.call($('pbody').querySelectorAll('input[type=checkbox][data-pp]'), function (el) { el.onchange = function () { var pz = G.peace; var v = +el.dataset.pp; if (el.checked) pz.terms.provs.push(v); else pz.terms.provs = pz.terms.provs.filter(function (x) { return x !== v; }); refreshPanel(); }; });
}
function openProv(i) { R.sel = i; R.selArmy = null; R.dirty = true; openPanel('prov', i); }

function provPanel(i) {
  var S = CB.S, pv = S.pv[i], pp = P[i], me = S.player;
  head(pp.n, pv.o || null);
  var h = '<div class="sub">' + CB.TER[pp.t].n + (pp.co ? ' · coast' : '') + (pv.o ? ' · ' + CB.REL[pv.r] : '') + '</div>';
  if (pp.x) return h + '<p>Wasteland. No one can live or march here.</p>';
  if (!pv.o) {
    h += '<p>Empty land' + (pv.nat ? ', home to about ' + fmt(pv.nat * 900) + ' native people who live outside any big nation' : '') + '.</p>';
    if (pv.colBy) { h += '<p>' + (pv.colBy === me ? 'Our' : esc(NS[pv.colBy].n) + '\'s') + ' settlers are building a town here.</p><div class="bar"><i style="width:' + Math.round(pv.col) + '%"></i></div>'; }
    else if (me) { var cc = CB.canColonize(me, i); h += '<div class="row">' + B(btn('🏕️ Send settlers (40 gold)', function () { return CB.colonize(me, i); }, cc.ok ? 'gold' : '', !cc.ok)) + '</div>' + (cc.ok ? '<p class="sub">Settlers cost 0.5 gold a month until the town grows into a province.</p>' : '<p class="sub">' + esc(cc.why) + '</p>'); }
    return h + armiesHere(i);
  }
  var own = pv.o === me && pv.c === me;
  h += '<div class="row" style="margin-top:6px">' + natItem(pv.o, CB.GOV[NS[pv.o].g] + (CB.overlordOf(pv.o) ? ' · vassal of ' + NS[CB.overlordOf(pv.o)].n : '')) + '</div>';
  if (pv.c !== pv.o) h += '<p style="color:#ff9a8a">⚠️ Held by ' + (pv.c === 'REB' ? 'rebels' : esc(NS[pv.c].n)) + '.</p>';
  var income = pv.d * 0.1 * ((pv.b & 1) ? 1.5 : 1) * (pv.sep > 0 ? 0.5 : 1) + (pp.co ? pv.d * 0.035 * ((pv.b & 8) ? 2 : 1) : 0);
  h += '<div class="kv"><b>Wealth</b><span>💰 ' + pv.d + '</span><b>Taxes and trade</b><span>' + income.toFixed(1) + ' gold a month</span><b>Fort level</b><span>' + CB.fortLevel(i) + '</span><b>Unrest</b><span>' + (pv.u > 5 ? '🔥 ' : '') + pv.u + (pv.u > 5 ? ' (rebels may rise)' : '') + '</span>' + (pv.sep > 0 ? '<b>Settling in</b><span>' + pv.sep + ' months (half taxes)</span>' : '') + '</div>';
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
  return h + armiesHere(i);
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
  if (mine) {
    var mineList = myArmies();
    if (mineList.length > 1) { var ix = mineList.indexOf(a); h += '<div class="row">' + B(btn('‹ Previous army', function () { cycleArmy(-1); }, 'sm')) + '<span class="sub" style="flex:none">' + (ix + 1) + ' of ' + mineList.length + '</span>' + B(btn('Next army ›', function () { cycleArmy(1); }, 'sm')) + '</div>'; }
    var others = S.A.filter(function (x) { return x !== a && x.o === a.o && x.p === a.p && !x.path.length && !CB.inBattle(x) && !x.ret; });
    h += '<div class="row">';
    if (a.path.length && !a.ret) h += B(btn('✋ Stop', function () { a.path = []; a.prog = 0; a.ed = 0; }));
    if (a.regs.length > 1) h += B(btn('✂️ Split in half', function () { if (CB.inBattle(a)) return { why: 'Not during a battle.' }; var half = a.regs.splice(Math.floor(a.regs.length / 2)); var b = CB.spawnArmy(a.o, a.p, half); b.gen = a.gen; }));
    if (others.length) h += B(btn('🔗 Join ' + others.length + ' other' + (others.length > 1 ? 's' : '') + ' here', function () { others.forEach(function (o) { a.regs = a.regs.concat(o.regs); S.A.splice(S.A.indexOf(o), 1); }); }));
    h += '</div>';
    var pv = S.pv[a.p];
    if (pv.o === S.player && pv.c === S.player && !a.path.length) h += '<div class="sec"><h3>Add troops here (30 days)</h3>' + recruitBlock(a.p) + '</div>';
    h += '<div class="row">' + B(btn(a.auto ? '🤖 Computer leads this army: on' : '🤖 Let the computer lead it', function () { a.auto = !a.auto; }, a.auto ? 'on' : '')) + B(btn('Disband', function () { confirmBox('Send these ' + fmt(men) + ' soldiers home for good?', 'Disband', function () { S.A.splice(S.A.indexOf(a), 1); R.selArmy = null; closePanel(); R.dirty = true; }); }, 'red sm')) + '</div>';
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
  h += '<div class="kv"><b>Ruler</b><span>' + esc(n.ruler.n) + (n.ruler.council ? '' : ' (age ' + Math.floor(n.ruler.age) + ')') + '</span><b>Wealth</b><span>💰 ' + CB.devOf(id) + ' in ' + CB.provsOf(id).length + ' provinces</span><b>Army</b><span>⚔️ ' + fmt(men) + ' men</span><b>Research</b><span>📜' + n.tech[0] + ' ⛵' + n.tech[1] + ' 🗡️' + n.tech[2] + '</span>' + (n.allies.length ? '<b>Allies</b><span>' + n.allies.map(function (x) { return esc(NS[x].n); }).join(', ') + '</span>' : '') + (CB.overlordOf(id) ? '<b>Overlord</b><span>' + esc(NS[CB.overlordOf(id)].n) + '</span>' : '') + (CB.subjectsOf(id).length ? '<b>Vassals</b><span>' + CB.subjectsOf(id).map(function (x) { return esc(NS[x].n); }).join(', ') + '</span>' : '') + '</div>';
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
  if (!CB.friendly(me, id) && !atWar) h += '<div class="row">' + B(btn('⚔️ Declare war', function () { declareFlow(id); }, 'red')) + '</div>';
  if (atWar) { var w = CB.warOf(me, id); h += '<div class="row">' + B(btn('🕊️ Peace talks', function () { openPeace(w); }, 'gold')) + '</div>'; }
  return h + '</div>';
}
function declareFlow(target) {
  var S = CB.S, me = S.player;
  var c = CB.canDeclare(me, target);
  if (!c.ok) { alertBox(c.why.join(' ')); return; }
  var lord = CB.topLord(target);
  var their = [lord].concat(CB.subjectsOf(lord)).concat(S.N[lord].allies.filter(function (a) { return a !== me && !CB.allied(a, me); }));
  var ours = S.N[me].allies.filter(function (a) { return !CB.allied(a, lord); });
  var h = '<h2>⚔️ War on ' + esc(NS[lord].n) + '?</h2>';
  h += '<p>' + (c.cb === 'claim' ? 'We have a claim, so our people will support this war.' : '<b>We have no claim.</b> Forge a claim first (from one of their provinces) to avoid losing stability.') + '</p>';
  if (c.why.length) h += '<ul class="why">' + c.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>';
  h += '<p class="sub">They will likely fight with: ' + their.map(function (x) { return esc(NS[x].n); }).join(', ') + '.' + (ours.length ? ' We will call our allies: ' + ours.map(function (x) { return esc(NS[x].n); }).join(', ') + '.' : '') + '</p>';
  var mine = CB.strengthOf(me), theirs = their.reduce(function (t, x) { return t + CB.strengthOf(x); }, 0);
  h += '<p class="sub">Our army strength ' + Math.round(mine) + ' vs theirs about ' + Math.round(theirs) + '.</p>';
  modal(h + '<div class="opts"><button type="button" class="red" id="mYes">Declare war</button><button type="button" id="mNo">Not now</button></div>');
  $('mYes').onclick = function () { closeModal(); var w = CB.declareWar(me, target); if (w) { snd('war'); refreshPanel(); hud(); R.mapChanged(); } };
  $('mNo').onclick = closeModal;
}
function realmPanel(tab) {
  var S = CB.S, me = S.player; if (!me) return ledgerPanel();
  var n = S.N[me]; head(NS[me].n, me);
  var tabs = [['over', 'Realm'], ['tech', 'Research'], ['dip', 'Friends'], ['ledger', 'Rankings']];
  var h = '<div class="tabs">' + tabs.map(function (t) { return B(btn(t[1], function () { G.panel.a = t[0]; G.stack[G.stack.length - 1].a = t[0]; }, tab === t[0] ? 'on' : '')); }).join('') + '</div>';
  if (tab === 'over') {
    var inc = CB.income(me);
    h += '<div class="kv"><b>Ruler</b><span>' + esc(n.ruler.n) + (n.ruler.council ? '' : ', age ' + Math.floor(n.ruler.age)) + ' · 📜' + n.ruler.a + ' ⛵' + n.ruler.d + ' 🗡️' + n.ruler.m + '</span><b>Government</b><span>' + CB.GOV[NS[me].g] + ' · ' + CB.REL[n.rel] + '</span><b>Stability</b><span>' + sgn(n.stab) + ' (from −3 to +3)</span><b>Prestige</b><span>' + Math.round(n.pres) + '</span><b>War weariness</b><span>' + n.we.toFixed(1) + '</span><b>Manpower</b><span>' + fmt(n.mp) + ' of ' + fmt(CB.mpMax(me)) + '</span><b>Army limit</b><span>' + CB.regsOf(me) + ' of ' + CB.forceLimit(me) + ' regiments</span></div>';
    h += '<div class="row">' + B(btn('⚖️ Raise stability (' + CB.stabCost(me) + ')', function () { return CB.raiseStab(me); }, '', n.stab >= 3 || n.gold < CB.stabCost(me))) + '</div>';
    h += '<div class="sec"><h3>Gold each month: ' + sgn(inc.net, 1) + '</h3><div class="kv"><b>Taxes</b><span>+' + inc.tax.toFixed(1) + '</span><b>Trade</b><span>+' + inc.trade.toFixed(1) + '</span>' + (inc.trib ? '<b>From vassals</b><span>+' + inc.trib.toFixed(1) + '</span>' : '') + '<b>Army</b><span>−' + inc.army.toFixed(1) + '</span>' + (inc.forts ? '<b>Forts</b><span>−' + inc.forts.toFixed(1) + '</span>' : '') + (inc.loans ? '<b>Loan interest</b><span>−' + inc.loans.toFixed(1) + '</span>' : '') + (inc.cols ? '<b>Settlers</b><span>−' + inc.cols.toFixed(1) + '</span>' : '') + (inc.out ? '<b>To our overlord</b><span>−' + inc.out.toFixed(1) + '</span>' : '') + '</div>';
    h += '<div class="row">' + B(btn('🏦 Take a loan (+100)', function () { return CB.takeLoan(me); }, 'sm')) + B(btn('Repay a loan (100)', function () { return CB.repayLoan(me); }, 'sm', !n.loans || n.gold < 100)) + '</div><p class="sub">Loans: ' + n.loans + ' (each costs 0.4 gold a month).</p></div>';
    h += '<div class="sec"><h3>Envoys (' + n.env.length + ' of ' + CB.envoys(me) + ' busy)</h3>';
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
      h += '<div class="row">' + B(btn(n.focus === k ? '★ Our focus (+50%)' : 'Make this our focus', function () { n.focus = k; }, n.focus === k ? 'on sm' : 'sm')) + '</div></div>';
    });
    h += '<p class="sub">Unlocks: Barracks and Fortress at Statecraft 2 / Warfare 2, Harbor at Statecraft 1 + Seafaring 1. Cannons at Warfare 3. Sea crossings at Seafaring 3, ocean voyages and far colonies at Seafaring 7.</p>';
  } else if (tab === 'dip') {
    var list = [];
    n.allies.forEach(function (x) { list.push([x, 'Ally']); });
    CB.subjectsOf(me).forEach(function (x) { list.push([x, 'Vassal']); });
    if (CB.overlordOf(me)) list.push([CB.overlordOf(me), 'Overlord']);
    CB.neighbors(me).forEach(function (x) { if (!list.some(function (l) { return l[0] === x; })) list.push([x, 'Neighbor']); });
    h += '<div class="list">' + list.map(function (l) { var o = CB.opinion(l[0], me); return natItem(l[0], l[1] + ' · thinks of us: ' + o + (CB.atWar(me, l[0]) ? ' · AT WAR' : '')); }).join('') + '</div>';
    var coal = S.coal.find(function (c) { return c.t === me; }); if (coal) h += '<p style="color:#ff9a8a">⚠️ Coalition against us: ' + coal.m.map(function (x) { return esc(NS[x].n); }).join(', ') + '. Conquer slowly and improve relations to calm them.</p>';
  } else h += ledgerBody();
  return h;
}
function ledgerBody() {
  var S = CB.S; var ids = CB.NIDS.filter(function (id) { return S.N[id].alive; });
  ids.sort(function (a, b) { return S.N[b].score - S.N[a].score; });
  var me = S.player; var h = '<p class="sub">The 15 strongest nations (wealth, research, prestige and armies).</p><div class="list">';
  ids.slice(0, 15).forEach(function (id, k) { h += natItem(id, '#' + (k + 1) + ' · score ' + S.N[id].score + ' · wealth ' + CB.devOf(id)); });
  if (me && S.N[me].alive && ids.indexOf(me) >= 15) h += natItem(me, '#' + (ids.indexOf(me) + 1) + ' · score ' + S.N[me].score);
  return h + '</div>';
}
function ledgerPanel() { head('Rankings', null); return ledgerBody(); }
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
    var ok = pz.mode === 'give' ? true : CB.aiAcceptPeace(w, side, terms).ok;
    if (ok) { CB.makePeace(w, winSide, terms); G.peace = null; closePanel(); R.mapChanged(); hud(); }
    else { toast(NS[enemy].n + ' refused our offer.', 'bad'); w.lastTalk = S.day; }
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
  if (CB.S.player) h += '<button type="button" id="gSave">💾 Save game</button>';
  h += '<button type="button" id="gLoad">📂 Load game</button><button type="button" id="gGfx">Graphics: ' + (R.hq ? 'Fancy' : 'Simple') + '</button><button type="button" id="gSnd">' + (opts.snd === false ? '🔇 Sound off' : '🔊 Sound on') + '</button><button type="button" id="gHow">How to play</button><button type="button" id="gQuit">Quit to title</button></div><p class="sub" style="text-align:center"><a href="/labs/">← Walker Labs home</a></p>';
  modal(h);
  $('gResume').onclick = closeModal;
  if ($('gSave')) $('gSave').onclick = saveMenu;
  $('gLoad').onclick = loadMenu;
  $('gGfx').onclick = function () { toggleGfx(); gameMenu(); };
  $('gSnd').onclick = function () { opts.snd = opts.snd === false; store(OPTS, opts); gameMenu(); };
  $('gHow').onclick = howTo;
  $('gQuit').onclick = function () { autosave(); closeModal(); showTitle(); };
}
function meta() { var S = CB.S; return { n: S.player ? NS[S.player].n : 'Watching', d: CB.dateStr(S.day, 1), at: Date.now() }; }
function autosave() { if (!CB.S || !CB.S.player || G.screen !== 'game') return; trim(); store(SAVE + 'auto', { meta: meta(), data: CB.saveData() }); }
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
  S.A.forEach(function (a) { if (a.o === S.player && a.auto && !a.ret && !a.path.length && !CB.inBattle(a) && (a.id + S.day) % 5 === 0) CB.aiArmyThink(a); });
};

window.addEventListener('beforeunload', function () { autosave(); });
document.addEventListener('visibilitychange', function () { if (document.hidden) { autosave(); if (CB.S && G.screen === 'game') pause(true); } });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

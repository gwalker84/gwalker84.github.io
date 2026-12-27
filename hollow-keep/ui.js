/* Hollow Keep: menus, the top bar, the build bar and the building panel. */
(function () {
'use strict';
var HK = window.HK, G = HK.G, N = HK.net;
var U = HK.ui = {};
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var SAVE = 'hollowkeep-save', BEST = 'hollowkeep-best', OPTS = 'hollowkeep-opts';
function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } }
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
var opts = load(OPTS, {}); if (!opts || typeof opts !== 'object') opts = {};
if (!opts.cls) opts.cls = 'knight';
if (HK.NAMES.indexOf(opts.name) < 0) opts.name = HK.NAMES[Math.floor(Math.random() * HK.NAMES.length)];
if (opts.snd === false) HK.sfx.on = false;
if (opts.gfx === 'simple') HK.setHq(false);
HK.gfxChosen = !!opts.gfx;
var setup = { mode: 'solo', map: 'green', diff: 'normal' };
var touch = matchMedia('(pointer: coarse)').matches;

U.init = function () {
  /* title */
  $('tSolo').onclick = function () { setup.mode = 'solo'; openSetup(); };
  $('tFriends').onclick = function () { show('friends'); checkDb(); };
  $('tHelp').onclick = function () { U.helpFrom = 'title'; show('help'); };
  $('tCont').onclick = continueGame;
  $('tSnd').onclick = $('mSnd').onclick = toggleSound;
  $('mGfx').onclick = function () { HK.setHq(!G.hq); opts.gfx = G.hq ? 'fancy' : 'simple'; HK.gfxChosen = true; store(OPTS, opts); gfxLabel(); };
  $('fHost').onclick = function () { setup.mode = 'host'; openSetup(); };
  $('fJoin').onclick = function () { setup.mode = 'join'; openSetup(); };
  $('friendsBack').onclick = function () { show('title'); };
  $('setupBack').onclick = function () { show(setup.mode === 'solo' ? 'title' : 'friends'); };
  $('setupGo').onclick = go;
  $('nameRoll').onclick = function () { opts.name = HK.NAMES[Math.floor(Math.random() * HK.NAMES.length)]; $('nameSel').value = opts.name; store(OPTS, opts); };
  $('nameSel').onchange = function () { opts.name = this.value; store(OPTS, opts); };
  $('codeIn').oninput = function () { this.value = N.cleanCode(this.value); };
  $('codeIn').onkeydown = function (e) { if (e.key === 'Enter') go(); };
  $('helpBack').onclick = function () { show(U.helpFrom === 'menu' ? 'menu' : U.helpFrom === 'title' ? 'title' : null); };
  /* game */
  $('menuBtn').onclick = openMenu;
  $('mResume').onclick = closeMenu;
  $('mHelp').onclick = function () { U.helpFrom = 'menu'; show('help'); };
  $('mQuit').onclick = quit;
  $('nightBtn').onclick = function () { HK.doAct({ a: 'night' }); };
  $('zin').onclick = function () { HK.zoomBy(1.2); };
  $('zout').onclick = function () { HK.zoomBy(1 / 1.2); };
  $('zall').onclick = function () { HK.showAll(); };
  $('fastBtn').onclick = function () { G.fast = !G.fast; this.classList.toggle('on', G.fast); this.setAttribute('aria-pressed', G.fast); };
  $('abBtn').onclick = function () { HK.doAct({ a: 'ability' }); };
  $('chatBtn').onclick = function () { $('phr').classList.toggle('hide'); };
  $('oAgain').onclick = function () { var S = G.S; leaveNet(); if (S && setup.mode !== 'join') { setup.map = S.mapId; setup.diff = S.diff; } setup.mode = setup.mode === 'join' ? 'solo' : setup.mode; openSetup(); };
  $('oTitle').onclick = function () { leaveNet(); toTitle(); };
  $('oEndless').onclick = function () { HK.doAct({ a: 'endless' }); show(null); };
  var ph = $('phr'); HK.PHRASES.forEach(function (p, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = p; b.onclick = function () { say(i); ph.classList.add('hide'); }; ph.appendChild(b); });
  buildBar();
  sndLabel(); gfxLabel();
  toTitle();
  drawTitleArt();
  addEventListener('visibilitychange', function () { if (document.hidden && G.S && G.mode === 'solo' && !G.paused && G.S.ph !== 'lost' && G.S.ph !== 'won') openMenu(); });
};

function show(id) {
  ['title', 'setup', 'friends', 'menu', 'help', 'over'].forEach(function (s) { $(s).classList.toggle('hide', s !== id); });
  document.body.classList.toggle('menu-open', !!id);
  var inGame = !!G.S && (!id || id === 'menu' || id === 'help' || id === 'over');
  ['top', 'bottom', 'side'].forEach(function (s) { $(s).classList.toggle('hide', !inGame); });
  $('abBtn').classList.toggle('hide', !inGame);
  $('joy').classList.toggle('hide', !inGame || !touch);
  if (!inGame) { $('panel').classList.add('hide'); $('phr').classList.add('hide'); }
  if (id) { var f = $(id).querySelector('button.gold:not(.hide),button'); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 30); }
  setTimeout(function () { HK.bars(); if (G.S) HK.fitZoom(false); }, 0);
}
function toTitle() {
  G.S = null; G.mode = '';
  var sv = load(SAVE, null);
  var c = $('tCont');
  if (sv && sv.v === HK.VER && sv.wave > 0) { c.classList.remove('hide'); c.textContent = '▶ Continue: ' + (HK.MAPS[sv.map] || HK.MAPS.green).n + ', night ' + (sv.wave + 1) + ' (' + HK.DIFF[sv.diff].n + ')'; }
  else c.classList.add('hide');
  show('title');
}
function toggleSound() { HK.sfx.on = !HK.sfx.on; opts.snd = HK.sfx.on; store(OPTS, opts); sndLabel(); HK.sfx.unlock(); HK.sfx.play('click'); }
function gfxLabel() { $('mGfx').textContent = G.hq ? '✨ Graphics: Fancy' : '⚡ Graphics: Simple (faster)'; }
U.autoSimple = function () { gfxLabel(); U.toast('I switched to simple graphics so the game runs smoother. You can change it in the menu.', 6); };
function sndLabel() { var t = HK.sfx.on ? '🔊 Sound on' : '🔇 Sound off'; $('tSnd').textContent = t; $('mSnd').textContent = t; }

/* ---------- picking a hero, map and difficulty ---------- */
function openSetup() {
  var join = setup.mode === 'join';
  $('setupH').textContent = setup.mode === 'solo' ? 'New game' : setup.mode === 'host' ? 'Host a game' : 'Join a game';
  $('setupGo').textContent = setup.mode === 'solo' ? 'Start' : setup.mode === 'host' ? 'Open the room' : 'Join';
  $('mapCard').classList.toggle('hide', join); $('diffCard').classList.toggle('hide', join); $('joinCard').classList.toggle('hide', !join);
  $('setupErr').textContent = ''; $('setupGo').disabled = false;
  var hp = $('heroPick'); hp.innerHTML = '';
  HK.HERO_ORDER.forEach(function (k) {
    var C = HK.HERO[k], b = document.createElement('button'); b.type = 'button'; b.className = 'pick' + (opts.cls === k ? ' on' : ''); b.setAttribute('aria-pressed', opts.cls === k);
    b.innerHTML = '<span class="e">' + C.i + '</span><b>' + C.n + '</b><small>' + esc(C.d) + '</small>';
    b.onclick = function () { opts.cls = k; store(OPTS, opts); openSetup(); };
    hp.appendChild(b);
  });
  var ns = $('nameSel'); ns.innerHTML = HK.NAMES.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join(''); ns.value = opts.name;
  var best = load(BEST, {}), mp = $('mapPick'); mp.innerHTML = '';
  HK.MAP_ORDER.forEach(function (k) {
    var M = HK.MAPS[k], b = document.createElement('button'), bw = best[k + '-' + setup.diff];
    b.type = 'button'; b.className = 'pick' + (setup.map === k ? ' on' : ''); b.setAttribute('aria-pressed', setup.map === k);
    b.innerHTML = '<span class="e">' + (k === 'green' ? '🌳' : k === 'mire' ? '🌉' : '🏔️') + '</span><b>' + M.n + '</b><small>' + esc(M.d) + (bw ? '<br>Your best: ' + (bw >= HK.WIN_WAVE ? '🏆 won' + (bw > HK.WIN_WAVE ? ', night ' + bw : '') : 'night ' + bw) : '') + '</small>';
    b.onclick = function () { setup.map = k; openSetup(); };
    mp.appendChild(b);
  });
  var dp = $('diffPick'); dp.innerHTML = '';
  Object.keys(HK.DIFF).forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.className = setup.diff === k ? 'on' : ''; b.setAttribute('aria-pressed', setup.diff === k);
    b.textContent = HK.DIFF[k].n; b.onclick = function () { setup.diff = k; openSetup(); }; dp.appendChild(b);
  });
  show('setup');
  if (join) setTimeout(function () { $('codeIn').focus(); }, 40);
}
function go() {
  var err = $('setupErr'); err.textContent = '';
  if (setup.mode === 'solo') { store(SAVE, null); startLocal(HK.newGame(setup.map, setup.diff), 'solo'); return; }
  if (setup.mode === 'host') {
    var S = HK.newGame(setup.map, setup.diff);
    $('setupGo').disabled = true; err.textContent = 'Opening a room…';
    N.host(function (code) { $('setupGo').disabled = false; err.textContent = ''; startLocal(S, 'host'); U.toast('Room open! Friends join with the code ' + code + '.', 6); }, function (msg) { $('setupGo').disabled = false; err.textContent = msg; });
    return;
  }
  var code = N.cleanCode($('codeIn').value);
  if (code.length !== 5) { err.textContent = 'Type the 5-letter room code from your friend\'s screen.'; return; }
  $('setupGo').disabled = true; err.textContent = 'Joining…';
  N.join(code, opts.cls, opts.name, function (w) {
    $('setupGo').disabled = false; err.textContent = '';
    var S = HK.client.start(w, opts.cls, opts.name);
    HK.begin(S, 'client', w.pid); afterBegin();
    U.toast('You joined! Help defend the keep.', 4); HK.sfx.play('join');
  }, function (msg) { $('setupGo').disabled = false; err.textContent = msg; });
}
function startLocal(S, mode) {
  HK.addHero(S, 'p1', opts.cls, opts.name, HK.COLORS[0]);
  HK.begin(S, mode, 'p1'); afterBegin();
  if (mode === 'solo' && S.wave === 0) U.toast('Build towers and walls before night falls. Tap a building at the bottom to start.', 6);
}
function continueGame() {
  var sv = load(SAVE, null), S = HK.unpack(sv); if (!S) { toTitle(); return; }
  setup.mode = 'solo'; setup.map = S.mapId; setup.diff = S.diff;
  startLocal(S, 'solo'); U.toast('Welcome back! Night ' + (S.wave + 1) + ' is coming.', 4);
}
function afterBegin() {
  show(null); U.refresh(); U.players();
  var mp = G.mode !== 'solo';
  $('room').classList.toggle('hide', !mp); $('players').classList.toggle('hide', !mp); $('chatBtn').classList.toggle('hide', !mp);
  $('fastBtn').classList.toggle('hide', mp); $('fastBtn').classList.remove('on');
  $('room').textContent = '🔑 ' + N.code;
  $('chat').innerHTML = '';
  var C = HK.HERO[G.S.h[G.me].cls]; $('abI').textContent = C.abI; $('abN').textContent = C.ab; $('abBtn').setAttribute('aria-label', 'Hero power: ' + C.ab);
  lastHud = {};
}
function checkDb() {
  var el = $('fbState'); el.textContent = 'Checking the game server…';
  HK.fbCheck().then(function (r) {
    el.textContent = r === 'ok' ? '✅ The game server is ready.' : r === 'none' ? 'Playing with friends isn\'t set up yet.' : r === 'rules' ? 'The game server said no (F-RULES).' : 'Couldn\'t reach the game server (F-NET). The school network may block it. Try again at home, or in Chrome.';
  });
}

/* ---------- in the game ---------- */
function openMenu() {
  if (!G.S) return;
  if (G.mode === 'solo') G.paused = true;
  $('menuNote').textContent = G.mode === 'solo' ? 'Your game saves every morning, so you can come back to it later.' : 'The game keeps going while this menu is open.' + (G.mode === 'host' ? ' If you leave, the game ends for everyone.' : '');
  show('menu');
}
function closeMenu() { G.paused = false; show(null); }
U.escape = function () { if (!$('help').classList.contains('hide')) $('helpBack').click(); else if (!$('menu').classList.contains('hide')) closeMenu(); else if (G.S && $('over').classList.contains('hide')) openMenu(); };
function quit() { leaveNet(); toTitle(); }
function leaveNet() { if (N.role) N.leave(); }
U.lost = function (msg) { if (G.mode !== 'client') return; G.S = null; toTitle(); $('fbState').textContent = ''; U.toast(msg, 6); };
U.dawn = function () {
  var S = G.S; if (!S) return;
  if (G.mode === 'solo') store(SAVE, HK.pack(S));
  bestNow();
};
function bestNow() { var S = G.S; if (!S || G.mode === 'client') return; var b = load(BEST, {}), k = S.mapId + '-' + S.diff, w = S.ph === 'won' || S.ph === 'day' ? S.wave : S.wave - 1; if (w > (b[k] || 0)) { b[k] = w; store(BEST, b); } }
U.over = function () {
  var S = G.S; if (!S) return;
  bestNow();
  var won = S.ph === 'won';
  if (G.mode === 'solo') store(SAVE, null);
  $('overH').textContent = won ? '🏆 The keep stands!' : '💀 The keep has fallen';
  $('overP').textContent = won ? 'You held off all 20 nights, including The Hollow Heart. Hollow Keep is safe.' : 'You made it to night ' + S.wave + ' on ' + HK.MAPS[S.mapId].n + ' (' + HK.DIFF[S.diff].n + ').';
  var st = S.stats || {};
  $('overStats').innerHTML = '<div><b>' + (won ? S.wave : Math.max(0, S.wave - 1)) + '</b>nights survived</div><div><b>' + (st.kills || 0) + '</b>monsters stopped</div><div><b>' + (st.built || 0) + '</b>buildings built</div>';
  if (G.mode === 'client') $('overStats').innerHTML = '<div><b>' + Math.max(0, won ? S.wave : S.wave - 1) + '</b>nights survived</div>';
  $('oEndless').classList.toggle('hide', !won || G.mode === 'client');
  $('oAgain').classList.toggle('hide', G.mode === 'client');
  setTimeout(function () { if (G.S === S && (S.ph === 'won' || S.ph === 'lost')) show('over'); }, won ? 1200 : 1800);
};

/* ---------- build bar ---------- */
function buildBar() {
  var bar = $('build'); bar.innerHTML = '';
  HK.BORDER.forEach(function (k, i) {
    var B = HK.B[k], b = document.createElement('button'); b.type = 'button'; b.id = 'bb-' + k;
    b.innerHTML = '<span class="e" aria-hidden="true">' + B.i + '</span><b>' + B.n + '</b><small>' + B.cost + ' gold</small>' + (touch ? '' : '<kbd>' + (i + 1) + '</kbd>');
    b.title = B.n + ' (' + B.cost + ' gold): ' + B.d;
    b.setAttribute('aria-label', B.n + ', ' + B.cost + ' gold. ' + B.d);
    b.onclick = function () { U.pick(k); };
    bar.appendChild(b);
  });
}
var tipped = load('hollowkeep-tips', {});
U.pick = function (k) {
  if (!G.S || !k) return;
  var B = HK.B[k];
  if (B.unlock && G.S.wave < B.unlock - 1) { U.toast(B.n + ' unlocks after night ' + (B.unlock - 1) + '.'); return; }
  G.sel = G.sel === k ? null : k; G.selB = null;
  if (G.sel && !tipped[k]) { tipped[k] = 1; store('hollowkeep-tips', tipped); U.toast(B.n + ': ' + B.d + (k === 'wall' || k === 'spikes' ? ' Drag to lay a line.' : '') + ' Tap the same button again to stop building.', 5); }
  else if (G.sel) U.toast('Tap a square to build a ' + B.n + '.', 2);
  HK.sfx.play('click'); U.refresh();
};
var lastHud = {};
function setTxt(id, v) { if (lastHud[id] !== v) { lastHud[id] = v; $(id).textContent = v; } }
U.refresh = function () { lastHud = {}; U.panel(); };
var pt = 0;
U.tick = function (dt) {
  var S = G.S; if (!S || $('top').classList.contains('hide')) return;
  setTxt('gold', String(S.gold));
  setTxt('waveChip', S.wave > HK.WIN_WAVE || S.endless ? 'Night ' + S.wave + ' (endless)' : innerWidth < 640 ? 'Night ' + S.wave + '/' + HK.WIN_WAVE : 'Night ' + S.wave + ' of ' + HK.WIN_WAVE);
  var kp = Math.max(0, S.keep.hp / S.keep.max);
  if (lastHud.kp !== Math.round(kp * 200)) { lastHud.kp = Math.round(kp * 200); var kb = $('keepbar'); kb.style.width = (kp * 100).toFixed(1) + '%'; kb.style.background = kp > 0.5 ? '' : kp > 0.25 ? '#f2b632' : '#e5534b'; $('keepbarW').setAttribute('aria-valuenow', Math.round(kp * 100)); $('keepbarW').setAttribute('aria-valuetext', Math.round(S.keep.hp) + ' of ' + S.keep.max); }
  var phTxt = S.ph === 'day' ? '☀️ Night in ' + Math.max(0, Math.ceil(S.timer)) + ' s' : S.ph === 'night' ? '🌙 ' + S.m.length + ' monster' + (S.m.length === 1 ? '' : 's') + ' out' : S.ph === 'won' ? '🏆 You won!' : '💀 The keep fell';
  setTxt('phaseTxt', phTxt);
  var canNight = S.ph === 'day' && G.mode !== 'client';
  if (lastHud.nb !== canNight) { lastHud.nb = canNight; $('nightBtn').classList.toggle('hide', !canNight); }
  if (canNight) { var early = Math.floor(Math.max(0, S.timer) / 3); setTxt('nightBtn', early > 0 ? 'Start now (+' + early + ')' : 'Start night'); }
  /* build buttons */
  HK.BORDER.forEach(function (k) {
    var B = HK.B[k], el = $('bb-' + k), lock = B.unlock && S.wave < B.unlock - 1, st = (lock ? 'L' : '') + (S.gold < B.cost ? 'P' : '') + (G.sel === k ? 'S' : '');
    if (lastHud['b' + k] === st) return; lastHud['b' + k] = st;
    el.classList.toggle('on', G.sel === k); el.setAttribute('aria-pressed', G.sel === k);
    el.classList.toggle('lock', !!lock); el.style.opacity = lock ? 0.5 : S.gold < B.cost ? 0.65 : 1;
    el.querySelector('small').textContent = lock ? 'after night ' + (B.unlock - 1) : B.cost + ' gold';
  });
  /* hero power */
  var h = S.h[G.me];
  if (h) { var C = HK.HERO[h.cls], f = h.dead ? 1 : Math.max(0, Math.min(1, h.ab / C.abCd)); if (lastHud.ab !== Math.round(f * 50)) { lastHud.ab = Math.round(f * 50); $('abCd').style.height = (f * 100) + '%'; $('abBtn').disabled = f > 0; } }
  pt -= dt; if (pt <= 0) { pt = 0.25; HK.bars(); if (G.selB) U.panel(); if (G.mode !== 'solo') U.players(); }
};
U.players = function () {
  var S = G.S, el = $('players'); if (!S || !el) return;
  var html = ''; for (var k in S.h) html += '<span style="background:' + esc(S.h[k].col) + '" title="' + esc(S.h[k].name) + '"></span>';
  var n = Object.keys(S.h).length;
  if (lastHud.pl !== html) { lastHud.pl = html; el.innerHTML = html + '<small>' + n + '</small>'; el.setAttribute('aria-label', n + ' player' + (n === 1 ? '' : 's')); }
};

/* ---------- panel for a picked building ---------- */
var sellArm = 0;
U.panel = function () {
  var S = G.S, el = $('panel');
  if (!S || !G.selB) { el.classList.add('hide'); return; }
  if (G.selB === 'keep') {
    el.innerHTML = '<button class="x" type="button" aria-label="Close">✕</button><h3>🏰 Hollow Keep</h3><div class="k">' + Math.round(S.keep.hp) + ' of ' + S.keep.max + ' health. If it falls, the game is over. Its own archers shoot monsters that get close. A Mender can fix it.</div><div class="hbar"><i style="width:' + (100 * S.keep.hp / S.keep.max) + '%"></i></div>';
    el.querySelector('.x').onclick = function () { G.selB = null; U.panel(); };
    el.classList.remove('hide'); return;
  }
  var b = S.b[G.selB]; if (!b) { G.selB = null; el.classList.add('hide'); return; }
  var B = HK.B[b.t], L = b.lv - 1, name = B.lvn ? B.lvn[L] : B.n, info = [];
  if (B.dmg) info.push('Damage ' + B.dmg[L]);
  if (B.rng) info.push('Range ' + B.rng[L]);
  if (B.slow) info.push('Slows ' + Math.round(B.slow[L] * 100) + '%');
  if (B.chain) info.push('Hits ' + B.chain[L] + ' monsters');
  if (B.splash) info.push('Blast ' + B.splash[L]);
  if (B.pay) info.push(B.pay[L] + ' gold each morning');
  var defs = S.d.filter(function (d) { return d.bid === b.id; });
  if (B.cap) info.push(defs.length + ' of ' + B.cap[L] + ' defenders');
  var up = b.lv < 3 ? B.up[L] : 0, rep = HK.repairCost(b), back = Math.floor(b.spent * 0.5 * Math.max(0.2, b.hp / b.max));
  var key = [b.id, b.lv, Math.round(b.hp), S.gold >= up, S.gold >= rep, defs.length, sellArm === b.id, S.gold >= 20, S.gold >= 25, S.gold >= 35].join();
  if (el.dataset.key === key && !el.classList.contains('hide')) return;
  el.dataset.key = key;
  var h = '<button class="x" type="button" aria-label="Close">✕</button><h3><span aria-hidden="true">' + B.i + '</span>' + esc(name) + ' <span class="k">Level ' + b.lv + '</span></h3>';
  h += '<div class="k">' + Math.round(b.hp) + ' of ' + b.max + ' health' + (info.length ? ' · ' + info.join(' · ') : '') + '</div><div class="hbar"><i style="width:' + (100 * b.hp / b.max) + '%;background:' + (b.hp / b.max > 0.5 ? '' : b.hp / b.max > 0.25 ? '#f2b632' : '#e5534b') + '"></i></div><div class="row">';
  if (b.lv < 3) h += '<button data-a="upgrade" type="button"' + (S.gold < up ? ' disabled' : '') + '>⬆ Upgrade (' + up + ' gold)</button>';
  else h += '<button type="button" disabled>⭐ Fully upgraded</button>';
  if (rep) h += '<button data-a="repair" type="button"' + (S.gold < rep ? ' disabled' : '') + '>🔧 Fix (' + rep + ' gold)</button>';
  h += '<button data-a="sell" type="button" class="' + (sellArm === b.id ? 'red' : '') + '">' + (sellArm === b.id ? 'Tap again to sell' : '💰 Sell (+' + back + ')') + '</button></div>';
  if (b.t === 'barracks') {
    h += '<div class="row">' + Object.keys(HK.D).map(function (k) { var D = HK.D[k]; return '<button data-train="' + k + '" type="button" title="' + esc(D.d) + '"' + (S.gold < D.cost || defs.length >= B.cap[L] ? ' disabled' : '') + '>' + D.i + ' ' + D.n + ' (' + D.cost + ')</button>'; }).join('') + '</div>';
  }
  el.innerHTML = h; el.classList.remove('hide');
  el.querySelector('.x').onclick = function () { G.selB = null; sellArm = 0; U.panel(); };
  [].forEach.call(el.querySelectorAll('[data-a]'), function (btn) {
    btn.onclick = function () {
      var a = btn.getAttribute('data-a');
      if (a === 'sell' && sellArm !== b.id) { sellArm = b.id; el.dataset.key = ''; U.panel(); return; }
      sellArm = 0; HK.doAct({ a: a, id: b.id }); el.dataset.key = '';
      if (a === 'sell') { G.selB = null; }
      setTimeout(U.panel, 60);
    };
  });
  [].forEach.call(el.querySelectorAll('[data-train]'), function (btn) { btn.onclick = function () { HK.doAct({ a: 'train', id: b.id, k: btn.getAttribute('data-train') }); el.dataset.key = ''; setTimeout(U.panel, 60); }; });
};

/* ---------- messages ---------- */
var toastT = null;
U.toast = function (msg, secs) {
  var el = $('toast'); el.textContent = msg; el.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(function () { el.style.opacity = 0; }, (secs || 3) * 1000);
};
var banT = null;
U.banner = function (h, p) {
  $('banH').textContent = h; $('banP').textContent = p || ''; var el = $('banner'); el.style.opacity = 1;
  clearTimeout(banT); banT = setTimeout(function () { el.style.opacity = 0; }, 2600);
};
function say(i) {
  var S = G.S, me = S && S.h[G.me]; if (!me) return;
  var m = { k: 'say', from: me.name, col: me.col, txt: HK.PHRASES[i] };
  U.say(m);
  if (G.mode === 'client') N.send({ k: 'say', i: i }); else if (G.mode === 'host') N.broadcast(m);
}
U.say = function (m) {
  var el = $('chat'), d = document.createElement('div');
  d.innerHTML = '<b style="color:' + esc(m.col || '#fff') + '">' + esc(m.from) + '</b> ' + esc(m.txt);
  el.appendChild(d); while (el.children.length > 4) el.removeChild(el.firstChild);
  setTimeout(function () { d.style.opacity = 0; setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 600); }, 7000);
};

/* ---------- title picture ---------- */
function drawTitleArt() {
  var c = $('titleArt'), x = c.getContext('2d'), S = HK.newGame('green', 'normal');
  var k = HK.KEEP;
  [['wall', 12, 8], ['wall', 12, 9], ['wall', 12, 10], ['wall', 12, 11], ['wall', 12, 12], ['archer', 11, 9], ['bomb', 11, 11], ['frost', 18, 10], ['archer', 18, 8], ['barracks', 13, 13], ['mine', 17, 13]].forEach(function (a, i) {
    var b = { id: i + 1, t: a[0], x: a[1], y: a[2], lv: 1 + (i % 3), hp: 1, max: 1, spent: 0 }; S.b[b.id] = b; S.occ[HK.idx(b.x, b.y)] = b.id;
  });
  var gimg = HK.art.ground(S, 48);
  function draw(t) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    var z = 52; x.setTransform(z, 0, 0, z, -6.6 * z, -5.6 * z);
    x.drawImage(gimg, 0, 0, HK.W, HK.H);
    var list = [], P = HK.art.pal(S); for (var i in S.b) list.push({ y: S.b[i].y + 0.9, b: S.b[i] });
    (S.map.trees || []).forEach(function (tr) { list.push({ y: tr.y + 0.2, tr: tr }); });
    list.push({ y: k.y + 2.9, keep: 1 });
    list.sort(function (a, b) { return a.y - b.y; });
    list.forEach(function (o) { if (o.tr) HK.art.tree(x, o.tr, P, S.map.pal, t, !HK.reduce); else if (o.keep) HK.art.keep(x, S, t); else HK.art.building(x, S, o.b, t, true); });
    var ms = [['gloom', 7.5, 10.5], ['thorn', 8.6, 11.2], ['skitter', 9.3, 10], ['wisp', 21.5, 9.2], ['gloom', 22.6, 10.6]];
    ms.forEach(function (a, i) { HK.art.monster(x, { id: i, t: a[0], x: a[1] + Math.sin(t * 0.8 + i) * 0.15, y: a[2], hp: 1, max: 1, walk: t, face: a[1] < 15 ? 1 : -1 }, t); });
    HK.art.person(x, { x: 15.5, y: 12.9, col: '#3f7bd8', kind: 'knight', face: 1, walk: 0, s: 1.25 }, t);
    HK.art.person(x, { x: 10.3, y: 10.5, col: '#7d8796', kind: 'foot', face: -1, walk: 0, s: 0.95 }, t);
    if (!$('title').classList.contains('hide')) requestAnimationFrame(function (n) { draw(n / 1000); });
    else U.titleWait = true;
  }
  U.titleDraw = draw;
  draw(0);
}
var oldShow = show;
show = function (id) { oldShow(id); if (id === 'title' && U.titleWait && U.titleDraw) { U.titleWait = false; requestAnimationFrame(function (n) { U.titleDraw(n / 1000); }); } };
})();

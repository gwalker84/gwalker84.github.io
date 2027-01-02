/* Digestive Dash: ride Mo the Morsel through the digestive system in a 3-lane tunnel runner.
   Saves through /shared/game-save.js (key ddash, area sci). Progress on this device: localStorage digestiveDash1. */
(function () {
  'use strict';
  var D = window.DD_DATA, IT = D.ITEMS, OR = D.ORGANS, MEALS = D.MEALS;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $('#app'), live = $('#live'), dlg = $('#dlg');
  var KEY = 'digestiveDash1';
  var P = load();
  var where = 'Menu';
  var GS = window.MWGame ? MWGame({ name: 'Digestive Dash', key: 'ddash', area: 'sci', site: 'Science Lab', where: function () { return where; } })
    : { answer: function () {}, run: function () {}, box: function () {} };
  GS.box($('#save'));

  function load() { try { var p = JSON.parse(localStorage.getItem(KEY) || '{}'); return { best: p.best || {}, guide: p.guide || [], band: p.band || '', plays: p.plays || 0 }; } catch (e) { return { best: {}, guide: [], band: '', plays: 0 }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  function grade() { try { var s = window.mwStudent && window.mwStudent.get(); return s && s.grade ? String(s.grade) : ''; } catch (e) { return ''; } }
  function band() { if (P.band) return P.band; var g = grade(); return g === '7' || g === '8' ? '78' : '56'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 30); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function starStr(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
  function isDark() { var t = document.documentElement.dataset.wlTheme; return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); }
  function fancy() { return !window.WLGfx || WLGfx.q.fancy; }

  /* ---------- body map ---------- */
  var BODY_ORGANS = {
    mouth: '<path class="org" data-o="mouth" d="M88 50 Q100 60 112 50 Q100 56 88 50Z" fill="#d94a64"/>',
    esophagus: '<path class="org" data-o="esophagus" d="M100 60 C100 85 104 110 112 136" fill="none" stroke="#e07a8e" stroke-linecap="round" style="stroke:#e07a8e;stroke-width:7"/>',
    blood: '<g class="org" data-o="blood"><path d="M62 96 Q72 86 90 94 L92 140 Q70 150 60 136Z" fill="#8fc3ea"/><path d="M138 96 Q128 86 110 94 L108 140 Q130 150 140 136Z" fill="#8fc3ea"/><path d="M98 112 q8 -8 14 0 q6 -8 12 2 q-4 12 -14 18 q-14 -8 -12 -20Z" fill="#d7263d"/><path d="M104 132 L104 250 M120 118 L150 150 L150 230" fill="none" stroke="#d7263d" stroke-width="2.5" stroke-dasharray="4 3"/></g>',
    liver: '<path class="org" data-o="liver" d="M58 142 Q80 132 112 140 Q110 158 84 162 Q64 164 58 142Z" fill="#8a4a2a"/>',
    stomach: '<path class="org" data-o="stomach" d="M112 136 Q134 130 142 146 Q148 168 130 176 Q114 180 110 168 Q120 166 124 158 Q124 146 112 146Z" fill="#f08a4b"/>',
    pancreas: '<path class="org" data-o="pancreas" d="M96 182 Q116 176 138 182 Q136 188 116 188 Q100 190 96 182Z" fill="#e9b949"/>',
    large: '<path class="org" data-o="large" d="M72 262 L72 196 Q72 190 80 190 L122 190 Q130 190 130 198 L130 262" fill="none" stroke="#b98a4e" stroke-linejoin="round" style="stroke:#b98a4e;stroke-width:12"/>',
    small: '<path class="org" data-o="small" d="M86 206 Q116 200 114 212 Q84 216 88 226 Q118 222 116 234 Q86 238 88 248 Q110 246 112 254" fill="none" stroke="#e59a7e" stroke-linecap="round" style="stroke:#e59a7e;stroke-width:7"/>'
  };
  var BODY_ORDER = ['blood', 'liver', 'large', 'small', 'pancreas', 'stomach', 'esophagus', 'mouth'];
  function bodySvg(lit, cur, label) {
    lit = lit || []; var s = '<svg class="body" viewBox="0 0 200 290" role="img" aria-label="' + esc(label || 'Body map of the digestive system') + '">';
    s += '<circle class="skin" cx="100" cy="40" r="30" stroke-width="2"/><path class="skin" stroke-width="2" d="M88 66 L88 80 Q50 84 48 110 L46 250 Q46 280 76 282 L124 282 Q154 280 154 250 L152 110 Q150 84 112 80 L112 66Z"/>';
    s += '<circle cx="90" cy="36" r="3" fill="#2b1522"/><circle cx="110" cy="36" r="3" fill="#2b1522"/>';
    BODY_ORDER.forEach(function (o) {
      var h = BODY_ORGANS[o], c = (lit.indexOf(o) >= 0 ? ' lit' : '') + (o === cur || (cur === 'small' && (o === 'liver' || o === 'pancreas') && false) ? ' cur' : '');
      s += h.replace('class="org"', 'class="org' + c + '"');
    });
    return s + '</svg>';
  }

  /* ---------- menu ---------- */
  function nextMeal() { for (var i = 0; i < MEALS.length; i++) if (!P.best[MEALS[i].id]) return i; return -1; }
  function menu() {
    stopLoop(); where = 'Menu';
    var nx = nextMeal(), b = band();
    var h = '<div class="card hero"><div><h2>Ride a bite of food through your body</h2>' +
      '<p>You are <b>Mo the Morsel</b>, a bite of food on the trip of a lifetime. Steer through each organ, grab the helpers that break food down, dodge trouble, and answer a check question at the end of every organ.</p>' +
      '<div class="row"><button type="button" id="go">▶ ' + (nx >= 0 ? 'Play ' + esc(MEALS[nx].n) : 'Play again') + '</button><button type="button" class="g" id="gb">📖 Gut Guide (' + P.guide.length + ' of ' + D.GUIDE.length + ')</button></div>' +
      '<div class="row"><span class="k">Questions for:</span><span class="seg" role="group" aria-label="Question level"><button type="button" data-b="56" class="' + (b === '56' ? 'sel' : '') + '" aria-pressed="' + (b === '56') + '">5th / 6th grade</button><button type="button" data-b="78" class="' + (b === '78' ? 'sel' : '') + '" aria-pressed="' + (b === '78') + '">7th / 8th grade</button></span></div></div>' +
      '<div>' + bodySvg(['mouth', 'esophagus', 'stomach', 'small', 'large', 'liver', 'pancreas', 'blood'], '', 'The digestive system: mouth, esophagus, stomach, liver, pancreas, small intestine and large intestine, with the heart and lungs') + '</div></div>';
    h += '<h2 class="sec">Pick a meal</h2><div class="chaps">';
    MEALS.forEach(function (m, i) {
      var st = P.best[m.id] || 0;
      h += '<button type="button" data-m="' + i + '" class="' + (i === nx ? 'next' : '') + '"><span class="e" aria-hidden="true">' + m.e + '</span><b>' + (i + 1) + '. ' + esc(m.n) + '</b><small>' + esc(m.d) + '</small>' +
        '<span class="route">' + m.stages.map(function (o) { return OR[o].n; }).join(' → ') + '</span>' +
        '<span class="stars" aria-label="' + st + ' of 3 stars">' + starStr(st) + '</span></button>';
    });
    h += '</div>';
    h += '<details class="card teach"><summary>How to play</summary><ul>' +
      '<li>Move left and right with the arrow keys (or A and D), the ◀ ▶ buttons, or a swipe. Jump with ↑, Space, the Jump button, or a swipe up.</li>' +
      '<li>Grab the helpers listed for each organ. They break Mo down into nutrients. Things that belong in a different organ cost you a heart.</li>' +
      '<li>Dodge or jump the obstacles. If you run out of hearts, Mo rests and you try that organ again.</li>' +
      '<li>Answer a check question at the end of every organ. Right answers earn the third star.</li>' +
      '<li>Stars: ⭐ finish the meal, ⭐ break down at least 70% of the food, ⭐ get at least 80% of the questions right.</li></ul></details>';
    h += '<details class="card teach"><summary>For teachers</summary>' +
      '<p><b>6.LS1.3</b> body as a system of interacting subsystems: levels of organization (cells, tissues, organs, systems) and how the digestive, circulatory, respiratory, muscular and nervous systems work together. <b>7.LS1.7</b> food molecules are broken down and rearranged, and cells use glucose and oxygen to release energy (7th/8th questions and the Bloodstream stage). <b>5.PS3.1</b> food gives energy and materials.</p>' +
      '<ul><li>Apple Slice Breakfast teaches the path. Turkey Sandwich adds germs and stomach acid. Pizza Party adds bile and pancreas juice from side ducts. Field Day and Taco Tuesday add a Bloodstream stage that carries nutrients and oxygen to a muscle cell.</li>' +
      '<li>Questions switch between 5th/6th and 7th/8th by the student\'s sign-in grade, or with the buttons above. Taco Tuesday mixes in harder questions.</li>' +
      '<li>Each check question is saved with its standard. A finished meal saves a round with stars, questions right and how much food was broken down.</li></ul></details>';
    app.innerHTML = h;
    $('#go').onclick = function () { start(nx >= 0 ? nx : 0); };
    $('#gb').onclick = guide;
    app.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { start(+b.dataset.m); }; });
    app.querySelectorAll('[data-b]').forEach(function (x) { x.onclick = function () { P.band = x.dataset.b; save(); menu(); }; });
  }

  function guide() {
    var h = '<div class="dh"><h2>📖 Gut Guide</h2><button type="button" class="g" id="gx">Close</button></div><div class="db"><p class="k">Pass an organ to unlock its card. ' + P.guide.length + ' of ' + D.GUIDE.length + ' found.</p><div class="book">';
    D.GUIDE.forEach(function (c) {
      var on = P.guide.indexOf(c.id) >= 0;
      h += '<div class="bk' + (on ? '' : ' lock') + '"><span class="e" aria-hidden="true">' + (on ? c.e : '🔒') + '</span><div><b>' + esc(c.n) + '</b><p>' + (on ? esc(c.t) : 'Not found yet.') + '</p></div></div>';
    });
    dlg.innerHTML = h + '</div></div>';
    $('#gx', dlg).onclick = function () { dlg.close(); };
    dlg.showModal();
  }

  /* ---------- game state ---------- */
  var LANE = [-1.35, 0, 1.35], FL = 2.3, TR = 3.4, ZMAX = 42, DZ = 3.1;
  var S = null, raf = 0, cv = null, g = null, W = 0, H = 0, DPR = 1, last = 0;
  var TS = (function () { var m = /[?&]ddtest=(\d+)/.exec(location.search); return m ? +m[1] : 1; })();
  if (TS > 1 || /[?&]ddtest/.test(location.search)) window.__DD = { st: function () { return S; }, lane: function (l) { if (S) S.lane = l; }, jump: function () { jump(); } };

  function start(mi) {
    var m = MEALS[mi];
    S = { mi: mi, meal: m, si: 0, hearts: 5, qr: 0, qt: 0, log: [], usedQ: {}, nutrients: 0, zapped: 0, newGuide: [], lit: [] };
    P.plays++; save();
    playScreen();
    intro();
  }

  function playScreen() {
    var m = S.meal;
    app.innerHTML = '<div class="hud"><span class="pill mealp">' + m.e + ' ' + esc(m.n) + '</span><span class="pill" id="hOrg"></span><span class="sp"></span>' +
      '<span class="pill" id="hHp" aria-label="Hearts"></span><span class="pill">Broken down <span class="meter" aria-hidden="true"><i id="hMe"></i></span> <span id="hMt">0%</span></span><span class="pill" id="hNu" title="Nutrients absorbed into the blood">🍬 Nutrients 0</span></div>' +
      '<div class="trip" id="trip"></div>' +
      '<div id="panel"></div>' +
      '<div id="stage" hidden><div class="wrap"><canvas id="cv" tabindex="0" aria-label="Digestive Dash tunnel. Use left and right arrows to switch lanes and up or space to jump."></canvas><div class="tipbar" id="tip" hidden></div><div class="over" id="over" hidden></div></div>' +
      '<div class="ctl"><button type="button" class="g arrow" id="bL" aria-label="Move left">◀</button><button type="button" class="g arrow" id="bJ" aria-label="Jump">⤒ Jump</button><button type="button" class="g arrow" id="bR" aria-label="Move right">▶</button><span class="sp"></span><button type="button" class="g" id="bP">Pause</button><button type="button" class="g" id="bQ">Menu</button></div>' +
      '<p class="keys">Keys: ← → or A D switch lanes · ↑ or Space jumps · P pauses. On a phone, swipe or tap the sides.</p></div>';
    cv = $('#cv'); g = cv.getContext('2d');
    $('#bL').onclick = function () { move(-1); cv.focus(); };
    $('#bR').onclick = function () { move(1); cv.focus(); };
    $('#bJ').onclick = function () { jump(); cv.focus(); };
    $('#bP').onclick = function () { pause(!S.paused); };
    $('#bQ').onclick = function () { if (confirmLeave()) menu(); };
    var sx = 0, sy = 0, st = 0;
    cv.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; st = Date.now(); });
    cv.addEventListener('pointerup', function (e) {
      if (!S || !S.run || S.paused) return;
      var dx = e.clientX - sx, dy = e.clientY - sy, r = cv.getBoundingClientRect();
      if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1);
      else if (dy < -28) jump();
      else if (Date.now() - st < 400) { var fx = (e.clientX - r.left) / r.width; if (fx < 0.33) move(-1); else if (fx > 0.67) move(1); else jump(); }
    });
    updTrip();
  }
  function confirmLeave() { return !S || S.finished || window.confirm('Leave this meal? Your progress on it will be lost.'); }

  function updTrip() {
    var t = $('#trip'); if (!t) return;
    t.innerHTML = S.meal.stages.map(function (o, i) { return '<span class="' + (i < S.si ? 'done' : i === S.si ? 'now' : '') + '">' + (i < S.si ? '✓ ' : '') + OR[o].e + ' ' + OR[o].n + '</span>'; }).join('');
    $('#hOrg').textContent = OR[S.meal.stages[S.si]] ? OR[S.meal.stages[S.si]].e + ' ' + OR[S.meal.stages[S.si]].n + ' (' + (S.si + 1) + ' of ' + S.meal.stages.length + ')' : '';
    hud(true);
  }
  function hud(force) {
    if (!S) return; var now = performance.now();
    if (!force && now - (S.hudT || 0) < 120) return; S.hudT = now;
    var hp = $('#hHp'); if (hp) { hp.textContent = '❤️'.repeat(Math.max(0, S.hearts)) + '🤍'.repeat(Math.max(0, 5 - S.hearts)); hp.setAttribute('aria-label', S.hearts + ' hearts'); }
    var pct = S.st ? bdPct() : 0, any = S.st && S.st.seenGood > 0; var me = $('#hMe'); if (me) { me.style.width = (any ? pct : 0) + '%'; $('#hMt').textContent = any ? pct + '%' : '–'; }
    var nu = $('#hNu'); if (nu) nu.textContent = '🍬 Nutrients ' + S.nutrients;
  }
  function bdPct() { var st = S.st; if (!st) return 0; var seen = Math.max(1, st.seenGood * 0.85); return Math.min(100, Math.round(100 * st.got / seen)); }

  /* ---------- intro panel ---------- */
  function intro() {
    var o = S.meal.stages[S.si], O = OR[o], n = S.meal.stages.length;
    where = S.meal.n + ' · ' + O.n;
    $('#stage').hidden = true; updTrip();
    var grab = O.helpers.map(function (k) { return '<span class="chip good">' + esc(IT[k].n) + '</span>'; }).join('');
    var watch = hazNames(o).map(function (t) { return '<span class="chip bad">' + esc(t) + '</span>'; }).join('');
    var coach = '';
    if (S.mi === 0 && S.si === 0) coach = '<div class="coach">Mo is ' + esc(S.meal.bite) + '. Steer with ◀ ▶ (or swipe). Jump with ⤒ (or swipe up). Grab the helpers in green to break Mo down.</div>';
    else if (o === 'stomach' && S.mi >= 1) coach = '<div class="coach">Grab acid to get an acid shield for a few seconds. It zaps germs. The stomach also churns, so watch for the arrows that shove Mo sideways.</div>';
    else if (o === 'small' && S.meal.ducts) coach = '<div class="coach">Watch the side of the tunnel. The gallbladder squirts bile and the pancreas sends juice. Grab them, then grab the nutrients so the villi can soak them up.</div>';
    else if (o === 'blood') coach = '<div class="coach">Mo is now a sugar bit riding a red blood cell. Grab oxygen from the lungs and glucose, and get them to the muscle cell.</div>';
    else if (o === 'esophagus' && S.mi === 0) coach = '<div class="coach">Rings of muscle squeeze shut in waves. Slip through the open gap.</div>';
    else if (o === 'large' && S.mi === 0) coach = '<div class="coach">Folds stretch across the whole tunnel here, so you have to jump them.</div>';
    var p = $('#panel');
    p.innerHTML = '<div class="card panel"><div class="oh"><span class="e" aria-hidden="true">' + O.e + '</span><div><small>Organ ' + (S.si + 1) + ' of ' + n + '</small><h3>' + esc(O.n) + '</h3></div></div>' +
      '<div class="ogrid"><div>' + bodySvg(S.lit.concat([o]), o, 'Body map with the ' + O.n + ' highlighted') + '</div><div><p>' + esc(O.what) + '</p>' +
      '<p><b>Grab:</b> ' + grab + '</p>' + (watch ? '<p><b>Watch out:</b> ' + watch + '</p>' : '') + coach +
      '<div class="row"><button type="button" id="gogo">Go! ▶</button></div></div></div></div>';
    p.hidden = false;
    var b = $('#gogo'); b.onclick = startStage; b.focus();
    say('Organ ' + (S.si + 1) + ': ' + O.n + '. ' + O.what);
  }
  function hazNames(o) {
    var m = S.meal, out = [];
    var HN = { tonguebump: 'Tongue bumps (jump)', ring: 'Muscle squeezes (find the gap)', germ: 'Germs', churn: 'Churning shoves', fiber: 'Fiber clumps (jump)', fold: 'Folds (jump)', traffic: 'Blood cell traffic' };
    OR[o].haz.forEach(function (h) { if (h === 'germ' && m.trap === 0) return; if (h === 'churn' && S.mi < 1) return; out.push(HN[h]); });
    if (m.trap > 0 && OR[o].traps.length) out.push('Things from other organs: ' + OR[o].traps.map(function (k) { return IT[k].n; }).join(', '));
    var E = { fork: 'The windpipe at the end', sphincter: 'The closing ring at the end', valve: 'The valve at the end' };
    if (E[OR[o].end]) out.push(E[OR[o].end]);
    return out;
  }

  /* ---------- stage ---------- */
  function startStage() {
    var o = S.meal.stages[S.si], m = S.meal, n = m.stages.length;
    S.organ = o; S.O = OR[o];
    S.sp = m.sp * (1 + 0.16 * (S.si / Math.max(1, n - 1)));
    S.rate = m.rate * (1 + 0.12 * (S.si / Math.max(1, n - 1)));
    S.dur = m.dur; S.t = 0; S.dist = 0; S.items = []; S.spawnT = 0.8; S.lane = 1; S.px = 0; S.jt = 0; S.jh = 0;
    S.shield = 0; S.inv = 0; S.run = true; S.paused = false; S.endSpawned = false; S.done = 0; S.parts = []; S.floats = [];
    S.churnT = 4 + Math.random() * 2; S.churnWarn = 0; S.churnDir = 0; S.ductT = 3; S.shake = 0; S.wob = 0;
    S.st = { got: 0, seenGood: 0, hits: 0 }; S.startHearts = S.hearts;
    S.curve = { a: 0, b: 0, ta: (Math.random() - 0.5) * 0.008, tb: (Math.random() - 0.5) * 0.003, t: 0 };
    if (S.organ === 'blood') initCells();
    $('#panel').hidden = true; $('#panel').innerHTML = ''; $('#stage').hidden = false; $('#over').hidden = true; $('#over').innerHTML = ''; tip('');
    $('#bP').textContent = 'Pause';
    resize(); cv.focus();
    startLoop();
  }
  function startLoop() { stopLoop(); last = performance.now(); raf = requestAnimationFrame(loop); }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, (now - last) / 1000) * TS; last = now;
    if (window.WLGfx && WLGfx.frame) WLGfx.frame(now);
    if (S && S.run && !S.paused) update(dt);
    if (S && (S.run || S.done) && !(S.paused && S.drewP)) { draw(now / 1000); S.drewP = !!S.paused; }
  }
  function pause(on) {
    if (!S || !S.run) return; S.paused = on;
    var ov = $('#over'); $('#bP').textContent = on ? '▶ Resume' : 'Pause';
    if (on) { ov.innerHTML = '<div><h3>Paused</h3><p>Mo is waiting in the ' + esc(S.O.n.toLowerCase()) + '.</p><button type="button" id="res">▶ Resume</button></div>'; ov.hidden = false; $('#res').onclick = function () { pause(false); cv.focus(); }; $('#res').focus(); }
    else { ov.hidden = true; last = performance.now(); }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && S && S.run && !S.paused) pause(true); });
  addEventListener('resize', function () { var st = $('#stage'); if (S && cv && st && !st.hidden) resize(); });
  function resize() {
    var r = cv.parentElement.getBoundingClientRect(); DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(280, r.width); H = Math.round(Math.max(300, Math.min(W < 600 ? W * 1.05 : W * 0.6, innerHeight * 0.62, 560)));
    cv.style.height = H + 'px'; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }

  function move(d) { if (!S || !S.run || S.paused) return; var n = Math.max(0, Math.min(2, S.lane + d)); if (n !== S.lane) { S.lane = n; S.wob = 1; } }
  function jump() { if (!S || !S.run || S.paused) return; if (S.jt <= 0) S.jt = 0.8; }
  document.addEventListener('keydown', function (e) {
    if (!S || !S.run || $('#stage').hidden) return;
    if (dlg.open) return;
    var k = e.key;
    if (k === 'p' || k === 'P' || k === 'Escape') { pause(!S.paused); e.preventDefault(); return; }
    if (S.paused) return;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { move(-1); e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { move(1); e.preventDefault(); }
    else if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') { jump(); e.preventDefault(); }
  });

  function tip(text, kind) {
    var t = $('#tip'); if (!t) return;
    if (!text) { t.hidden = true; S && (S.tipT = 0); return; }
    t.textContent = text; t.className = 'tipbar' + (kind ? ' ' + kind : ''); t.hidden = false; S.tipT = Math.max(2.2, Math.min(4.5, text.length / 18));
    if (kind) say(text);
  }

  /* spawning */
  function laneFree(z) { return true; }
  function add(it) { it.z = it.z == null ? ZMAX : it.z; it.pz = it.z; S.items.push(it); if (it.kind === 'good') it.counted = false; return it; }
  function goodKind() {
    var o = S.organ, h = S.O.helpers;
    if (o === 'small') {
      var f = S.t / S.dur;
      if (f < 0.4) return pick(['bile', 'pjuice', 'pjuice', 'bile', 'glucose']);
      return pick(['glucose', 'amino', 'fat', 'glucose', 'amino', S.meal.id === 'pizza' || S.meal.id === 'taco' ? 'fat' : 'glucose', 'pjuice']);
    }
    if (o === 'mouth') return Math.random() < 0.55 ? 'chomp' : 'saliva';
    if (o === 'stomach') return Math.random() < 0.55 ? 'acid' : 'pepsin';
    return pick(h);
  }
  function spawnRow() {
    var m = S.meal, r = Math.random(), o = S.organ;
    var hz = m.haz * (1 + 0.5 * S.si / m.stages.length);
    if (r < hz) { spawnHaz(); if (Math.random() < 0.5) { var fl = freeLanes(); if (fl.length) add({ kind: 'good', k: goodKind(), lane: pick(fl) }); } return; }
    if (r < hz + m.trap && S.O.traps.length) {
      var L = Math.floor(Math.random() * 3);
      add({ kind: 'trap', k: pick(S.O.traps), lane: L });
      var others = [0, 1, 2].filter(function (x) { return x !== L; });
      add({ kind: 'good', k: goodKind(), lane: pick(others) });
      return;
    }
    var roll = Math.random();
    if (roll < 0.3) { var ln = Math.floor(Math.random() * 3), k = goodKind(); for (var i = 0; i < 3; i++) add({ kind: 'good', k: k, lane: ln, z: ZMAX + i * 2.2, nolab: i > 0 }); S.spawnT += 0.25; }
    else if (roll < 0.6) { var two = shuffle([0, 1, 2]).slice(0, 2); two.forEach(function (ln2) { add({ kind: 'good', k: goodKind(), lane: ln2, pv: 0.5 }); }); }
    else add({ kind: 'good', k: goodKind(), lane: Math.floor(Math.random() * 3) });
  }
  function freeLanes() { var busy = {}; S.items.forEach(function (it) { if (it.z > ZMAX - 3) (it.lanes || [it.lane]).forEach(function (l) { busy[l] = 1; }); }); return [0, 1, 2].filter(function (l) { return !busy[l]; }); }
  function spawnHaz() {
    var o = S.organ, m = S.meal, list = S.O.haz.filter(function (h) { return h !== 'churn' && !(h === 'germ' && m.trap === 0 && S.mi === 0); });
    if (!list.length) list = ['tonguebump'];
    var h = pick(list), L = Math.floor(Math.random() * 3);
    if (h === 'ring' || h === 'traffic') {
      var open = Math.floor(Math.random() * 3), blocked = [0, 1, 2].filter(function (x) { return x !== open; });
      if (h === 'traffic' && Math.random() < 0.5) blocked = [L];
      add({ kind: 'haz', k: h, lanes: blocked, lane: blocked[0], tall: true, open: open });
    } else if (h === 'fold') add({ kind: 'haz', k: 'fold', lanes: [0, 1, 2], lane: 1, low: true });
    else if (h === 'germ') { add({ kind: 'haz', k: 'germ', lane: L, ph: Math.random() * 6 }); if (m.hard && Math.random() < 0.4) add({ kind: 'haz', k: 'germ', lane: (L + 1 + Math.floor(Math.random() * 2)) % 3, ph: Math.random() * 6, z: ZMAX + 3 }); }
    else add({ kind: 'haz', k: h, lane: L, low: true });
  }
  function spawnEnd() {
    var e = S.O.end, it = { kind: 'end', k: e, lanes: [0, 1, 2], lane: 1, z: ZMAX };
    if (e === 'fork') { it.bad = Math.random() < 0.5 ? 0 : 2; }
    if (e === 'sphincter' || e === 'valve') { it.open = Math.floor(Math.random() * 3); }
    add(it); S.endSpawned = true;
  }

  function update(dt) {
    var o = S.organ;
    S.t += dt; S.dist += S.sp * dt;
    S.curve.t += dt;
    S.curve.a += (S.curve.ta - S.curve.a) * Math.min(1, dt * 0.6); S.curve.b += (S.curve.tb - S.curve.b) * Math.min(1, dt * 0.6);
    if (S.curve.t > 4) { S.curve.t = 0; S.curve.ta = (Math.random() - 0.5) * (RM ? 0.004 : 0.009); S.curve.tb = (Math.random() - 0.5) * (RM ? 0.0015 : 0.0035); }
    var travel = ZMAX / S.sp;
    if (!S.endSpawned) {
      if (S.t >= S.dur - travel) spawnEnd();
      else if (S.t < S.dur - travel - 1.2) {
        S.spawnT -= dt;
        if (S.spawnT <= 0) { spawnRow(); S.spawnT += (1 / S.rate) * (0.8 + Math.random() * 0.4); }
      }
    }
    /* churn in the stomach (from meal 2) */
    if (o === 'stomach' && S.mi >= 1 && !S.endSpawned) {
      S.churnT -= dt;
      if (S.churnT <= 1.1 && !S.churnWarn) { S.churnDir = S.lane === 0 ? 1 : S.lane === 2 ? -1 : (Math.random() < 0.5 ? -1 : 1); S.churnWarn = 1; tip('The stomach is churning! Mo gets shoved ' + (S.churnDir < 0 ? 'left' : 'right') + '.'); }
      if (S.churnT <= 0) { S.lane = Math.max(0, Math.min(2, S.lane + S.churnDir)); S.wob = 1.4; S.churnWarn = 0; S.churnT = 5 + Math.random() * 3; if (!RM) S.shake = 0.25; }
    }
    /* side ducts in the small intestine (pizza and later) */
    if (o === 'small' && S.meal.ducts && !S.endSpawned && S.t < S.dur * 0.7) {
      S.ductT -= dt;
      if (S.ductT <= 0) {
        var bileTurn = Math.random() < 0.5, ln = Math.floor(Math.random() * 3), k = bileTurn ? 'bile' : 'pjuice';
        for (var i = 0; i < 3; i++) add({ kind: 'good', k: k, lane: ln, z: ZMAX + i * 2, nolab: i > 0 });
        S.duct = { side: ln === 0 ? -1 : ln === 2 ? 1 : (Math.random() < 0.5 ? -1 : 1), k: k, t: 2.2 };
        tip(bileTurn ? 'The gallbladder squirts bile from the liver!' : 'The pancreas sends in its juice!');
        S.ductT = 4 + Math.random() * 2;
      }
    }
    if (S.duct) { S.duct.t -= dt; if (S.duct.t <= 0) S.duct = null; }
    if (S.jt > 0) { S.jt -= dt; var p = 1 - Math.max(0, S.jt) / 0.8; S.jh = Math.sin(Math.PI * p) * 1.25; } else S.jh = 0;
    S.px += (LANE[S.lane] - S.px) * Math.min(1, dt * 14);
    S.wob = Math.max(0, S.wob - dt * 3); S.shake = Math.max(0, S.shake - dt);
    if (S.shield > 0) S.shield -= dt; if (S.inv > 0) S.inv -= dt;
    if (S.tipT > 0) { S.tipT -= dt; if (S.tipT <= 0) tip(''); }
    /* move items and resolve */
    var pl = nearestLane();
    for (var j = 0; j < S.items.length; j++) {
      var it = S.items[j]; it.pz = it.z; it.z -= S.sp * dt;
      if (it.kind === 'good' && !it.counted && it.z <= 0.35) { it.counted = true; S.st.seenGood += it.pv == null ? 1 : it.pv; }
      if (!it.res && it.pz > 0.35 && it.z <= 0.35) resolve(it, pl);
      if (it.k === 'germ' && !it.res) it.ph += dt * 3;
    }
    S.items = S.items.filter(function (it) { return it.z > -3 && !it.gone; });
    updParts(dt);
    if (S.organ === 'blood') updCells(dt);
    hud();
    if (S.done > 0) { S.done -= dt; if (S.done <= 0) endStage(); }
    else if (S.hearts <= 0) outOfHearts();
  }
  function nearestLane() { var best = 0, bd = 9; for (var i = 0; i < 3; i++) { var d = Math.abs(S.px - LANE[i]); if (d < bd) { bd = d; best = i; } } return best; }

  function resolve(it, pl) {
    var lanes = it.lanes || [it.lane], inLane = lanes.indexOf(pl) >= 0;
    if (it.kind === 'end') { it.res = true; endEvent(it, pl); return; }
    if (!inLane) return;
    if (it.kind === 'good') {
      if (it.low && S.jh > 0.5) return;
      if (S.jh > 0.9) return; /* sailed over it */
      it.res = true; it.gone = true; S.st.got++;
      var I = IT[it.k]; if (I.nut) S.nutrients++;
      if (it.k === 'acid') S.shield = 3.5;
      burst(it, goodColor(it.k), 10); floatText('+' + I.n, '#6fd08f');
      if (!S.seenTip) S.seenTip = {};
      if (!S.seenTip[it.k]) { S.seenTip[it.k] = 1; tip(I.n + ': ' + I.tip, 'good'); }
      return;
    }
    if (it.kind === 'trap') {
      if (S.jh > 0.9) return;
      it.res = true; it.gone = true;
      var T = IT[it.k];
      hurt(T.n + ' belongs in the ' + OR[T.home].n.toLowerCase() + ', not the ' + S.O.n.toLowerCase() + '. ' + T.tip);
      return;
    }
    if (it.kind === 'haz') {
      if (it.low && S.jh > 0.25) { it.res = true; if (it.k === 'fold' || it.k === 'fiber') floatText('Nice jump!', '#f2b632'); return; }
      if (it.k === 'germ' && S.shield > 0) { it.res = true; it.gone = true; S.zapped++; S.st.got++; S.st.seenGood++; burst(it, '#c8f04a', 16); floatText('Zap! +1', '#c8f04a'); if (!S.zapTip) { S.zapTip = 1; tip('Stomach acid zapped a germ! Strong acid kills many germs in food.', 'good'); } return; }
      if (it.k === 'germ' && S.jh > 0.9) return;
      it.res = true; if (it.k === 'germ') it.gone = true;
      var HT = {
        tonguebump: 'Bonk! Jump over the tongue bumps.',
        ring: 'Squished! The muscle ring was squeezing there. Look for the open gap.',
        germ: S.mi < 1 ? 'A germ got Mo! Dodge germs.' : 'A germ got Mo! Grab acid first and the acid shield will zap germs.',
        fiber: 'Fiber clump! Fiber does not break down here. Jump over it. It moves on to the large intestine, where it helps move waste along.',
        fold: 'Bump! Jump the folds in the large intestine.',
        traffic: 'Traffic jam! A crowd of red blood cells blocked that lane.'
      };
      hurt(HT[it.k] || 'Ouch!');
    }
  }
  function hurt(msg) {
    if (S.inv > 0) { tip(msg, 'bad'); return; }
    S.hearts--; S.st.hits++; S.inv = 1.1; if (!RM) S.shake = 0.35;
    burst({ lane: nearestLane(), z: 0 }, '#ff6b6b', 12);
    tip(msg, 'bad'); hud(true);
  }
  function endEvent(it, pl) {
    var e = it.k;
    if (e === 'fork') {
      if (pl === it.bad) hurt('Cough, cough! Food almost went down the windpipe to the lungs. The epiglottis flap should cover it. Steer into the esophagus.');
      else { tip('Swallowed! The epiglottis covered the windpipe, so Mo went down the esophagus.', 'good'); burst(it, '#ffffff', 14); }
    } else if (e === 'sphincter' || e === 'valve') {
      if (pl !== it.open && S.jh < 0.9) hurt(e === 'valve' ? 'Bonk! The pyloric valve only opens a little. Aim for the open spot.' : 'Bonk! The muscle ring at the bottom was closed there. Aim for the open spot.');
      else { tip(e === 'valve' ? 'Through the pyloric valve! Mo is now chyme, a thick soup.' : 'Into the stomach!', 'good'); burst(it, '#f2b632', 14); }
    } else {
      tip(S.O.endTip, 'good'); burst(it, '#f2b632', 20);
    }
    S.done = 1.1;
  }
  function outOfHearts() {
    S.run = false;
    var ov = $('#over');
    ov.innerHTML = '<div><h3>Mo is worn out</h3><p>Take a breath and try the ' + esc(S.O.n.toLowerCase()) + ' again. You get 3 hearts.</p><button type="button" id="again">Try again ▶</button></div>';
    ov.hidden = false; say('Out of hearts. Try the ' + S.O.n + ' again.');
    $('#again').onclick = function () { S.hearts = Math.max(3, S.startHearts); startStage(); };
    $('#again').focus();
  }

  function endStage() {
    S.run = false; stopLoop();
    var o = S.organ, pct = bdPct();
    S.log.push({ o: o, pct: pct, hits: S.st.hits });
    if (S.lit.indexOf(o) < 0) S.lit.push(o);
    if (o === 'small') ['liver', 'pancreas'].forEach(function (x) { if (S.lit.indexOf(x) < 0) S.lit.push(x); });
    (D.UNLOCK[o] || []).forEach(function (id) { if (P.guide.indexOf(id) < 0) { P.guide.push(id); S.newGuide.push(id); } });
    save();
    question();
  }

  /* ---------- questions ---------- */
  function getQ(o) {
    var b = band(), pool = D.Q[b][o];
    if (S.meal.hard && b === '56' && Math.random() < 0.5) { pool = D.Q['78'][o]; b = '78'; }
    var used = S.usedQ[b + o] || (S.usedQ[b + o] = []);
    var left = pool.map(function (_, i) { return i; }).filter(function (i) { return used.indexOf(i) < 0; });
    if (!left.length) { used.length = 0; left = pool.map(function (_, i) { return i; }); }
    var i = pick(left); used.push(i); return pool[i];
  }
  function question() {
    var o = S.organ, O = OR[o], q = getQ(o), pct = S.log[S.log.length - 1].pct;
    $('#stage').hidden = true;
    var order = shuffle(q[1].map(function (_, i) { return i; }));
    var p = $('#panel');
    p.innerHTML = '<div class="card panel"><p class="k">' + O.e + ' ' + esc(O.n) + ' done · broken down ' + pct + '%</p><h3 style="font-size:22px">Check question</h3><p style="font-size:18px;margin:6px 0">' + esc(q[0]) + '</p>' +
      '<div class="opts">' + order.map(function (i) { return '<button type="button" data-i="' + i + '">' + esc(q[1][i]) + '</button>'; }).join('') + '</div>' +
      '<div id="qfb"></div><div class="row" id="qnext" hidden></div></div>';
    p.hidden = false;
    var bs = p.querySelectorAll('.opts button'); bs[0].focus();
    bs.forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.i, ok = i === q[2];
        bs.forEach(function (x) { x.disabled = true; if (+x.dataset.i === q[2]) x.className = 'ok'; });
        if (!ok) b.className = 'no';
        S.qt++; if (ok) S.qr++;
        GS.answer(q[4], ok);
        var fb = $('#qfb'); fb.className = 'fb ' + (ok ? 'ok' : 'no');
        fb.innerHTML = (ok ? '<b class="okt">✓ Right!</b> ' : '<b class="not">Not quite.</b> The answer is <b>' + esc(q[1][q[2]]) + '</b>. ') + esc(q[3]);
        say((ok ? 'Right! ' : 'Not quite. The answer is ' + q[1][q[2]] + '. ') + q[3]);
        var nx = $('#qnext'), last = S.si >= S.meal.stages.length - 1;
        nx.innerHTML = '<button type="button" id="qgo">' + (last ? 'Finish the meal ▶' : 'On to the ' + esc(OR[S.meal.stages[S.si + 1]].n.toLowerCase()) + ' ▶') + '</button>';
        nx.hidden = false; $('#qgo').focus();
        $('#qgo').onclick = function () { if (last) finish(); else { S.si++; intro(); } };
      };
    });
  }

  /* ---------- finish ---------- */
  function finish() {
    S.finished = true; stopLoop();
    var m = S.meal, avg = Math.round(S.log.reduce(function (a, l) { return a + l.pct; }, 0) / S.log.length);
    var s1 = true, s2 = avg >= 70, s3 = S.qt && S.qr / S.qt >= 0.8, stars = 1 + (s2 ? 1 : 0) + (s3 ? 1 : 0);
    var prev = P.best[m.id] || 0; if (stars > prev) P.best[m.id] = stars; save();
    GS.run(m.n + ': ' + stars + ' stars, ' + S.qr + '/' + S.qt + ' right, ' + avg + '% broken down');
    where = m.n + ' · finished';
    var nx = MEALS[S.mi + 1];
    var h = '<div class="card"><div class="fgrid"><div>' + bodySvg(S.lit, '', 'Body map with every organ Mo visited lit up') + '</div><div>' +
      '<h2 style="font-size:28px">' + m.e + ' ' + esc(m.n) + ' digested!</h2><div class="big stars" aria-label="' + stars + ' of 3 stars">' + starStr(stars) + '</div>' +
      '<ul class="starlist"><li>' + (s1 ? '⭐' : '☆') + ' Made the whole trip</li><li>' + (s2 ? '⭐' : '☆') + ' Broke down ' + avg + '% of the food (70% for a star)</li><li>' + (s3 ? '⭐' : '☆') + ' Got ' + S.qr + ' of ' + S.qt + ' questions right (80% for a star)</li></ul>' +
      '<p>' + S.nutrients + ' nutrients soaked into the blood' + (S.zapped ? ', and ' + S.zapped + ' germs zapped by stomach acid' : '') + '.</p>' +
      '<div class="row">' + (nx ? '<button type="button" id="fn">Next: ' + esc(nx.n) + ' ▶</button>' : '') + '<button type="button" class="g" id="fa">Play again</button><button type="button" class="g" id="fm">All meals</button><button type="button" class="g" id="fg">📖 Gut Guide</button></div>' +
      '</div></div>' +
      '<table class="log"><thead><tr><th>Organ</th><th>Broken down</th><th>Bumps</th></tr></thead><tbody>' +
      S.log.map(function (l) { return '<tr><td>' + OR[l.o].e + ' ' + OR[l.o].n + '</td><td>' + l.pct + '%</td><td>' + l.hits + '</td></tr>'; }).join('') + '</tbody></table>';
    if (S.newGuide.length) h += '<h3 style="margin-top:14px">New Gut Guide cards</h3><div class="book">' + S.newGuide.map(function (id) { var c = D.GUIDE.filter(function (x) { return x.id === id; })[0]; return '<div class="bk"><span class="e" aria-hidden="true">' + c.e + '</span><div><b>' + esc(c.n) + '</b><p>' + esc(c.t) + '</p></div></div>'; }).join('') + '</div>';
    h += '<p class="k" style="margin-top:12px">The big idea: your digestive system breaks food into nutrients, your circulatory system carries them, your respiratory system brings oxygen, and your cells use both for energy. Organs and systems working together keep you going.</p></div>';
    app.innerHTML = h;
    if (nx) $('#fn').onclick = function () { start(S.mi + 1); };
    $('#fa').onclick = function () { start(S.mi); };
    $('#fm').onclick = menu; $('#fg').onclick = guide;
    ($('#fn') || $('#fa')).focus();
    say(m.n + ' digested. ' + stars + ' of 3 stars.');
    scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  }

  /* ---------- particles ---------- */
  function burst(it, col, n) { if (!fancy()) n = Math.ceil(n / 3); if (RM) n = Math.ceil(n / 2); for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, v = 0.6 + Math.random() * 1.8; S.parts.push({ x: LANE[it.lane != null ? it.lane : 1], y: FL - 0.5 - S.jh, z: Math.max(0.2, it.z || 0.2), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 0.6, t: 0, c: col }); } }
  function floatText(t, c) { S.floats.push({ t: 0, s: t, c: c }); if (S.floats.length > 4) S.floats.shift(); }
  function updParts(dt) {
    S.parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 3 * dt; });
    S.parts = S.parts.filter(function (p) { return p.t < p.life; });
    S.floats.forEach(function (f) { f.t += dt; }); S.floats = S.floats.filter(function (f) { return f.t < 1; });
  }
  function initCells() { S.cells = []; for (var i = 0; i < 18; i++) S.cells.push(newCell(Math.random() * ZMAX)); }
  function newCell(z) { var a = Math.random() * 6.28, r = 1.6 + Math.random() * 0.9; return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8 - 0.3, z: z, rot: Math.random() * 6, s: 0.35 + Math.random() * 0.2 }; }
  function updCells(dt) { S.cells.forEach(function (c) { c.z -= S.sp * 0.6 * dt; c.rot += dt; if (c.z < -1) { var n = newCell(ZMAX); c.x = n.x; c.y = n.y; c.z = ZMAX; } }); }

  /* ---------- drawing ---------- */
  var U = 100, HY = 0, CX = 0;
  function sc(z) { return DZ / (Math.max(-2.5, z) + DZ); }
  function ox(z) { return S.curve.a * z * z; }
  function oy(z) { return S.curve.b * z * z; }
  function PX(x, z) { return CX + (x + ox(z)) * U * sc(z); }
  function PY(y, z) { return HY + (y + oy(z)) * U * sc(z); }
  function goodColor(k) { return { chomp: '#ffffff', saliva: '#9fe6ff', squeeze: '#ff8fb1', acid: '#c8f04a', pepsin: '#a77bff', bile: '#5fbf3f', pjuice: '#4aa3ff', glucose: '#ffd23f', amino: '#ff7ac6', fat: '#ffb347', water: '#4fc3ff', bact: '#38d39f', oxygen: '#7fd3ff', gluc2: '#ffd23f' }[k] || '#fff'; }

  function draw(time) {
    var ctx = g; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    U = Math.min(W * (W < 600 ? 0.17 : 0.135), H * 0.235); CX = W / 2; HY = Math.max(H * 0.3, H * 0.86 - (FL + 0.1) * U);
    var shx = 0, shy = 0; if (S.shake > 0) { shx = (Math.random() - 0.5) * 10 * S.shake; shy = (Math.random() - 0.5) * 10 * S.shake; }
    ctx.save(); ctx.translate(shx, shy);
    var C = S.O.col, fx = fancy();
    /* background glow toward the far end */
    var vx = PX(0, ZMAX), vy = PY(0, ZMAX);
    var grd = ctx.createRadialGradient(vx, vy, 4, vx, vy, Math.max(W, H) * 0.8);
    grd.addColorStop(0, '#12040a'); grd.addColorStop(0.18, C[0]); grd.addColorStop(0.75, C[1]); grd.addColorStop(1, C[2]);
    ctx.fillStyle = grd; ctx.fillRect(-20, -20, W + 40, H + 40);
    drawRings(ctx, time, C, fx);
    drawFloor(ctx, time, C);
    if (S.organ === 'blood') drawCells(ctx);
    if (S.duct) drawDuct(ctx, time);
    /* items far to near, player at z=0 in between */
    var list = S.items.slice().sort(function (a, b) { return b.z - a.z; });
    var drawnP = false;
    for (var i = 0; i < list.length; i++) {
      if (!drawnP && list[i].z < 0) { drawPlayer(ctx, time); drawnP = true; }
      drawItem(ctx, list[i], time);
    }
    if (!drawnP) drawPlayer(ctx, time);
    /* particles */
    S.parts.forEach(function (p) { var s = sc(p.z); ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(PX(p.x, p.z), PY(p.y, p.z), Math.max(1.5, 0.07 * U * s), 0, 6.28); ctx.fill(); });
    ctx.globalAlpha = 1;
    S.floats.forEach(function (f, i) { var y = PY(FL - 1.4 - S.jh, 0) - f.t * 40 - i * 4; ctx.globalAlpha = 1 - f.t; ctx.font = '600 ' + Math.round(Math.max(14, U * 0.2)) + 'px Fredoka, Lexend, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#0009'; ctx.strokeText(f.s, PX(S.px, 0), y); ctx.fillStyle = f.c; ctx.fillText(f.s, PX(S.px, 0), y); });
    ctx.globalAlpha = 1;
    /* progress along the organ */
    var pr = Math.min(1, S.t / S.dur);
    ctx.fillStyle = '#0006'; roundRect(ctx, 12, H - 18, W - 24, 8, 4); ctx.fill();
    ctx.fillStyle = '#f2b632'; roundRect(ctx, 12, H - 18, Math.max(8, (W - 24) * pr), 8, 4); ctx.fill();
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function drawRings(ctx, time, C, fx) {
    var o = S.organ, step = o === 'large' ? 3 : 2, off = S.dist % step;
    for (var z = ZMAX - off; z > -1.5; z -= step) {
      var s = sc(z), cx = PX(0, z), cy = PY(0, z), r = TR * U * s;
      var idx = Math.round((z + S.dist) / step);
      if (o === 'esophagus' && !RM) r *= 1 - 0.1 * Math.max(0, Math.sin((z + S.dist) * 0.45 - time * 5));
      var fog = Math.min(1, z / ZMAX);
      ctx.globalAlpha = 0.9 - fog * 0.7;
      ctx.strokeStyle = idx % 2 ? C[2] : C[1];
      ctx.lineWidth = Math.max(1, (o === 'large' ? 0.55 : 0.32) * U * s);
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.92, 0, 0, 6.28); ctx.stroke();
      if (!fx || z > 30) continue;
      if (o === 'mouth' && idx % 2 === 0 && z < 24) { /* teeth on the upper arc */
        ctx.fillStyle = '#fffdf6';
        for (var a = -2.5; a <= -0.6; a += 0.38) { var tx = cx + Math.cos(a) * r * 0.9, ty = cy + Math.sin(a) * r * 0.83, tw = 0.24 * U * s; roundRect(ctx, tx - tw / 2, ty - tw * 0.2, tw, tw * 1.2, tw * 0.35); ctx.fill(); }
      } else if (o === 'small') { /* villi */
        ctx.strokeStyle = C[2]; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, 0.12 * U * s);
        for (var b = 0; b < 6.28; b += 0.35) { if (Math.sin(b) > 0.55) continue; var x1 = cx + Math.cos(b) * r, y1 = cy + Math.sin(b) * r * 0.92, x2 = cx + Math.cos(b) * r * 0.86, y2 = cy + Math.sin(b) * r * 0.79; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
      } else if (o === 'stomach' && idx % 2 === 0) { /* folds (rugae) */
        ctx.strokeStyle = C[2]; ctx.lineWidth = Math.max(1, 0.08 * U * s);
        ctx.beginPath(); for (var c = -2.8; c <= -0.3; c += 0.1) { var rr = r * (0.88 + 0.04 * Math.sin(c * 9 + idx)); var px = cx + Math.cos(c) * rr, py = cy + Math.sin(c) * rr * 0.9; if (c === -2.8) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke();
      } else if (o === 'large') { /* pouches */
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = Math.max(1, 0.2 * U * s); ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.93, r * 0.85, 0, 3.6, 5.8); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1; ctx.lineCap = 'butt';
  }
  function drawFloor(ctx, time, C) {
    var o = S.organ, zs = [], n = 14;
    for (var i = 0; i <= n; i++) zs.push(ZMAX * Math.pow(i / n, 1.6));
    /* floor band */
    ctx.beginPath();
    zs.forEach(function (z, i) { var x = PX(-2.15, z), y = PY(FL, z); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    for (var j = zs.length - 1; j >= 0; j--) ctx.lineTo(PX(2.15, zs[j]), PY(FL, zs[j]));
    ctx.closePath();
    var flc = { mouth: 'rgba(255,120,150,.22)', stomach: 'rgba(200,240,74,.22)', blood: 'rgba(255,255,255,.05)' }[o] || 'rgba(0,0,0,.1)';
    ctx.fillStyle = flc; ctx.fill();
    if (o === 'stomach' && fancy()) { /* acid bubbles */
      ctx.fillStyle = 'rgba(230,255,160,.6)';
      for (var k = 0; k < 10; k++) { var bz = (k * 4.3 - S.dist * 0.3) % ZMAX; if (bz < 0) bz += ZMAX; var bx = -1.9 + ((k * 1.37) % 3.8), s = sc(bz); ctx.beginPath(); ctx.arc(PX(bx, bz), PY(FL, bz) - Math.abs(Math.sin(time * 2 + k)) * 6 * s, Math.max(1, 0.07 * U * s), 0, 6.28); ctx.fill(); }
    }
    /* lane dashes */
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    [-0.68, 0.68].forEach(function (x) {
      for (var z = 0; z < ZMAX; z += 3) {
        var z0 = z - (S.dist % 3), z1 = z0 + 1.4; if (z1 < 0) continue; z0 = Math.max(0, z0);
        ctx.lineWidth = Math.max(1, 0.06 * U * sc(z0));
        ctx.beginPath(); ctx.moveTo(PX(x, z0), PY(FL, z0)); ctx.lineTo(PX(x, z1), PY(FL, z1)); ctx.stroke();
      }
    });
  }
  function drawDuct(ctx, time) {
    var d = S.duct, z = 10, s = sc(z), x = PX(d.side * 2.35, z), y = PY(-0.2, z), r = 0.55 * U * s;
    ctx.globalAlpha = Math.min(1, d.t * 2);
    ctx.fillStyle = '#2a0c08'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.2, 0, 0, 6.28); ctx.fill();
    ctx.fillStyle = goodColor(d.k);
    for (var i = 0; i < 5; i++) { var t = (time * 2 + i * 0.2) % 1; ctx.beginPath(); ctx.arc(x - d.side * t * r * 2.2, y + t * t * r * 2.5, r * 0.22, 0, 6.28); ctx.fill(); }
    label(ctx, d.k === 'bile' ? 'Gallbladder' : 'Pancreas', x, y - r * 1.6, 13, '#fff');
    ctx.globalAlpha = 1;
  }
  function drawCells(ctx) {
    S.cells.slice().sort(function (a, b) { return b.z - a.z; }).forEach(function (c) {
      if (c.z < 0) return; var s = sc(c.z), x = PX(c.x, c.z), y = PY(c.y, c.z), r = c.s * U * s;
      ctx.globalAlpha = 0.55 * (1 - c.z / ZMAX) + 0.2; rbc(ctx, x, y, r, c.rot);
    });
    ctx.globalAlpha = 1;
  }
  function rbc(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.55 + 0.35 * Math.abs(Math.sin(rot)));
    ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#a3121f'; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, 6.28); ctx.fill(); ctx.restore();
  }
  function label(ctx, t, x, y, px, col) {
    ctx.font = '600 ' + px + 'px Lexend, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var w = ctx.measureText(t).width + 12; ctx.fillStyle = 'rgba(0,0,0,.6)'; roundRect(ctx, x - w / 2, y - px * 0.75, w, px * 1.5, px * 0.6); ctx.fill();
    ctx.fillStyle = col || '#fff'; ctx.fillText(t, x, y + 1); ctx.textBaseline = 'alphabetic';
  }

  function drawItem(ctx, it, time) {
    var z = it.z; if (z > ZMAX + 0.5 || z < -2.4) return;
    var s = sc(z), fog = Math.max(0, Math.min(1, (z - ZMAX * 0.6) / (ZMAX * 0.4)));
    ctx.globalAlpha = 1 - fog * 0.85;
    var x = PX(LANE[it.lane], z), yF = PY(FL, z), r = 0.36 * U * s;
    if (it.kind === 'end') { drawEnd(ctx, it, time); ctx.globalAlpha = 1; return; }
    if (it.kind === 'haz') { drawHaz(ctx, it, time, s); ctx.globalAlpha = 1; return; }
    var bob = Math.sin(time * 4 + it.lane + z) * 0.08;
    var y = PY(FL - 0.55 + bob, z);
    /* shadow */
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, yF, r * 0.8, r * 0.25, 0, 0, 6.28); ctx.fill();
    icon(ctx, it.k, x, y, r, time);
    if (z < 15 && z > 0.4 && !it.nolab) label(ctx, IT[it.k].n, x, y + r * 1.55, Math.round(Math.max(11, Math.min(15, 0.15 * U * s + 6))), it.kind === 'trap' ? '#ffe08a' : '#fff');
    ctx.globalAlpha = 1;
  }
  function drop(ctx, x, y, r, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - r * 1.25);
    ctx.bezierCurveTo(x + r * 0.2, y - r * 0.7, x + r, y - r * 0.2, x + r, y + r * 0.25);
    ctx.arc(x, y + r * 0.25, r, 0, Math.PI); ctx.bezierCurveTo(x - r, y - r * 0.2, x - r * 0.2, y - r * 0.7, x, y - r * 1.25); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y + r * 0.05, r * 0.18, r * 0.3, -0.4, 0, 6.28); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = Math.max(1, r * 0.08); ctx.stroke();
  }
  function icon(ctx, k, x, y, r, time) {
    var c = goodColor(k);
    if (k === 'saliva' || k === 'acid' || k === 'bile' || k === 'pjuice' || k === 'water') { drop(ctx, x, y, r, c); if (k === 'acid') { ctx.fillStyle = '#f6ffd0'; ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.4, r * 0.15, 0, 6.28); ctx.arc(x + r * 0.05, y + r * 0.7, r * 0.1, 0, 6.28); ctx.fill(); } return; }
    if (k === 'chomp') {
      ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = '#c9b9a6'; ctx.lineWidth = Math.max(1, r * 0.1);
      ctx.beginPath(); ctx.moveTo(x - r * 0.85, y - r * 0.4); ctx.quadraticCurveTo(x - r * 0.9, y - r, x - r * 0.3, y - r * 0.95); ctx.quadraticCurveTo(x, y - r * 0.8, x + r * 0.3, y - r * 0.95); ctx.quadraticCurveTo(x + r * 0.9, y - r, x + r * 0.85, y - r * 0.4);
      ctx.quadraticCurveTo(x + r * 0.8, y + r * 0.2, x + r * 0.5, y + r); ctx.quadraticCurveTo(x + r * 0.3, y + r * 0.9, x + r * 0.15, y + r * 0.2); ctx.quadraticCurveTo(x, y + r * 0.05, x - r * 0.15, y + r * 0.2); ctx.quadraticCurveTo(x - r * 0.3, y + r * 0.9, x - r * 0.5, y + r); ctx.quadraticCurveTo(x - r * 0.8, y + r * 0.2, x - r * 0.85, y - r * 0.4);
      ctx.fill(); ctx.stroke(); return;
    }
    if (k === 'squeeze') {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, r * 0.32); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var i = 0; i < 2; i++) { var yy = y + r * 0.5 - i * r * 0.75 - ((time * 2) % 1) * r * 0.2; ctx.beginPath(); ctx.moveTo(x - r * 0.8, yy + r * 0.35); ctx.lineTo(x, yy - r * 0.35); ctx.lineTo(x + r * 0.8, yy + r * 0.35); ctx.stroke(); }
      ctx.lineCap = 'butt'; return;
    }
    if (k === 'pepsin') { /* enzyme: a round cutter with a notch */
      var m = 0.35 + 0.25 * Math.abs(Math.sin(time * 6));
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, m, 6.28 - m); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * 0.1, y - r * 0.45, r * 0.18, 0, 6.28); ctx.fill(); ctx.fillStyle = '#2b1522'; ctx.beginPath(); ctx.arc(x - r * 0.05, y - r * 0.45, r * 0.09, 0, 6.28); ctx.fill(); return;
    }
    if (k === 'glucose' || k === 'gluc2') {
      ctx.fillStyle = c; ctx.strokeStyle = '#b88a00'; ctx.lineWidth = Math.max(1, r * 0.1); ctx.beginPath();
      for (var h = 0; h < 6; h++) { var a = h * Math.PI / 3 + Math.PI / 6; var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (!h) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); return;
    }
    if (k === 'amino') { var cols = ['#ff7ac6', '#a77bff', '#ffb347']; ctx.strokeStyle = '#fff8'; ctx.lineWidth = Math.max(1, r * 0.12); ctx.beginPath(); ctx.moveTo(x - r * 0.75, y + r * 0.2); ctx.lineTo(x, y - r * 0.2); ctx.lineTo(x + r * 0.75, y + r * 0.2); ctx.stroke(); [[-0.75, 0.2], [0, -0.2], [0.75, 0.2]].forEach(function (p, i) { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(x + p[0] * r, y + p[1] * r, r * 0.38, 0, 6.28); ctx.fill(); }); return; }
    if (k === 'fat') { ctx.fillStyle = c; [[-0.4, 0.2, 0.45], [0.35, 0.25, 0.4], [0, -0.35, 0.42]].forEach(function (p) { ctx.beginPath(); ctx.arc(x + p[0] * r, y + p[1] * r, p[2] * r, 0, 6.28); ctx.fill(); }); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(x - r * 0.1, y - r * 0.45, r * 0.12, 0, 6.28); ctx.fill(); return; }
    if (k === 'bact') {
      ctx.fillStyle = c; roundRect(ctx, x - r, y - r * 0.55, r * 2, r * 1.1, r * 0.55); ctx.fill();
      ctx.fillStyle = '#123'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.1, r * 0.11, 0, 6.28); ctx.arc(x + r * 0.35, y - r * 0.1, r * 0.11, 0, 6.28); ctx.fill();
      ctx.strokeStyle = '#123'; ctx.lineWidth = Math.max(1, r * 0.09); ctx.beginPath(); ctx.arc(x, y + r * 0.05, r * 0.25, 0.3, 2.84); ctx.stroke(); return;
    }
    if (k === 'oxygen') {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x - r * 0.38, y, r * 0.6, 0, 6.28); ctx.arc(x + r * 0.38, y, r * 0.6, 0, 6.28); ctx.fill();
      ctx.fillStyle = '#063a5a'; ctx.font = '700 ' + Math.round(r * 0.7) + 'px Lexend, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('O₂', x, y + 1); ctx.textBaseline = 'alphabetic'; return;
    }
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill();
  }
  function germ(ctx, x, y, r, ph) {
    ctx.fillStyle = '#6fbf2f'; ctx.beginPath();
    for (var i = 0; i < 20; i++) { var a = i / 20 * 6.28, rr = r * (i % 2 ? 0.8 : 1.05 + 0.06 * Math.sin(ph + i)); var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.closePath(); ctx.fill(); ctx.fillStyle = '#4e9a1c'; ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.35, r * 0.15, 0, 6.28); ctx.arc(x - r * 0.4, y + r * 0.3, r * 0.1, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * 0.28, y - r * 0.15, r * 0.22, 0, 6.28); ctx.arc(x + r * 0.28, y - r * 0.15, r * 0.22, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#1b2a0a'; ctx.beginPath(); ctx.arc(x - r * 0.24, y - r * 0.1, r * 0.1, 0, 6.28); ctx.arc(x + r * 0.24, y - r * 0.1, r * 0.1, 0, 6.28); ctx.fill();
    ctx.strokeStyle = '#1b2a0a'; ctx.lineWidth = Math.max(1, r * 0.08); ctx.beginPath(); ctx.moveTo(x - r * 0.45, y - r * 0.45); ctx.lineTo(x - r * 0.1, y - r * 0.33); ctx.moveTo(x + r * 0.45, y - r * 0.45); ctx.lineTo(x + r * 0.1, y - r * 0.33); ctx.stroke();
  }
  function drawHaz(ctx, it, time, s) {
    var z = it.z, C = S.O.col;
    if (it.k === 'germ') { var x = PX(LANE[it.lane], z), y = PY(FL - 0.55 + Math.sin(it.ph) * 0.1, z), r = 0.42 * U * s; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, PY(FL, z), r * 0.8, r * 0.25, 0, 0, 6.28); ctx.fill(); germ(ctx, x, y, r, it.ph); if (z < 15 && z > 0.4) label(ctx, 'Germ', x, y + r * 1.5, 13, '#ffb4b4'); return; }
    if (it.k === 'fold') {
      var zz = z, l = PX(-2.2, zz), rr = PX(2.2, zz), yb = PY(FL, zz), yt = PY(FL - 0.42, zz);
      ctx.fillStyle = C[2]; ctx.beginPath(); ctx.moveTo(l, yb); ctx.quadraticCurveTo((l + rr) / 2, yt - (yb - yt) * 0.6, rr, yb); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = Math.max(1, 0.05 * U * s); ctx.stroke();
      if (z < 15 && z > 0.4) label(ctx, 'Fold: jump!', (l + rr) / 2, yt - 0.5 * U * s, 13, '#ffe08a'); return;
    }
    if (it.k === 'tonguebump' || it.k === 'fiber') {
      var x2 = PX(LANE[it.lane], z), yb2 = PY(FL, z), w = 0.55 * U * s, h = 0.45 * U * s;
      if (it.k === 'tonguebump') { ctx.fillStyle = '#ff8fa6'; ctx.beginPath(); ctx.ellipse(x2, yb2, w, h, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#ffb3c2'; ctx.beginPath(); ctx.arc(x2 - w * 0.3, yb2 - h * 0.6, w * 0.12, 0, 6.28); ctx.arc(x2 + w * 0.2, yb2 - h * 0.45, w * 0.1, 0, 6.28); ctx.fill(); }
      else { ctx.strokeStyle = '#3f8f2f'; ctx.lineWidth = Math.max(1.5, 0.08 * U * s); for (var i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(x2 + Math.sin(i * 2.1) * w * 0.4, yb2 - h * 0.5 + Math.cos(i * 1.7) * h * 0.25, w * 0.5, h * 0.35, i, 0, 6.28); ctx.stroke(); } }
      if (z < 15 && z > 0.4) label(ctx, it.k === 'fiber' ? 'Fiber: jump' : 'Bump: jump', x2, yb2 - h - 0.35 * U * s, 13, '#ffe08a'); return;
    }
    if (it.k === 'ring' || it.k === 'traffic') {
      it.lanes.forEach(function (ln) {
        var x3 = PX(LANE[ln], z), yb3 = PY(FL, z), w3 = 1.2 * U * s, h3 = 1.9 * U * s;
        if (it.k === 'ring') {
          var grd = ctx.createLinearGradient(x3 - w3 / 2, 0, x3 + w3 / 2, 0); grd.addColorStop(0, '#8a1f38'); grd.addColorStop(0.5, '#d5536f'); grd.addColorStop(1, '#8a1f38');
          ctx.fillStyle = grd; roundRect(ctx, x3 - w3 / 2, yb3 - h3, w3, h3, w3 * 0.3); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = Math.max(1, 0.04 * U * s); for (var k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x3 - w3 * 0.4, yb3 - h3 * k / 5); ctx.lineTo(x3 + w3 * 0.4, yb3 - h3 * k / 5 - w3 * 0.1); ctx.stroke(); }
        } else { for (var c = 0; c < 4; c++) rbc(ctx, x3 + Math.sin(c * 2) * w3 * 0.15, yb3 - h3 * (c + 0.5) / 4.2, w3 * 0.42, 1.2 + c); }
      });
      if (z < 15 && z > 0.4 && it.open != null && it.k === 'ring') label(ctx, 'Squeeze! Go through the gap', PX(LANE[it.open], z), PY(FL - 1.0, z), 13, '#ffe08a');
      else if (z < 15 && z > 0.4 && it.k === 'traffic') label(ctx, 'Traffic jam', PX(LANE[it.lanes[0]], z), PY(FL - 2.2, z), 13, '#ffe08a');
    }
  }
  function drawEnd(ctx, it, time) {
    var z = it.z, s = sc(z), e = it.k;
    var l = PX(-2.4, z), r = PX(2.4, z), top = PY(-1.6, z), yb = PY(FL, z), fs = Math.round(Math.max(12, Math.min(18, 0.16 * U * s + 8)));
    if (e === 'fork') {
      for (var i = 0; i < 3; i++) {
        var x = PX(LANE[i], z), bad = i === it.bad, w = 1.15 * U * s, h = 1.7 * U * s;
        ctx.fillStyle = bad ? '#1a0a10' : '#2a0810'; roundRect(ctx, x - w / 2, yb - h, w, h, w * 0.45); ctx.fill();
        if (bad) { /* epiglottis flap half over the windpipe */ ctx.fillStyle = '#ff9fb2'; ctx.beginPath(); ctx.ellipse(x, yb - h * 0.9, w * 0.55, h * 0.2, -0.25, 0, 6.28); ctx.fill(); ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = Math.max(1, 0.05 * U * s); for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - w * 0.35, yb - h * k / 4); ctx.lineTo(x + w * 0.35, yb - h * k / 4); ctx.stroke(); } }
        if (z < 20) label(ctx, bad ? '✕ Windpipe (to lungs)' : 'Esophagus ⬇', x, yb - h - fs, fs, bad ? '#ffb4b4' : '#b8ffcf');
      }
      return;
    }
    if (e === 'sphincter' || e === 'valve') {
      ctx.fillStyle = e === 'valve' ? '#a8431e' : '#9c2f48';
      ctx.beginPath(); ctx.ellipse(PX(0, z), PY(0, z), TR * U * s, TR * U * s * 0.92, 0, 0, 6.28);
      var ox2 = PX(LANE[it.open], z), oy2 = PY(FL - 0.6, z), orr = 0.62 * U * s;
      ctx.moveTo(ox2 + orr, oy2); ctx.ellipse(ox2, oy2, orr, orr * 1.1, 0, 0, 6.28, true);
      ctx.fill('evenodd');
      ctx.strokeStyle = '#f2b632'; ctx.lineWidth = Math.max(2, 0.08 * U * s * (1 + 0.3 * Math.sin(time * 8))); ctx.beginPath(); ctx.ellipse(ox2, oy2, orr, orr * 1.1, 0, 0, 6.28); ctx.stroke();
      if (z < 22) label(ctx, e === 'valve' ? 'Pyloric valve: aim for the opening' : 'Muscle ring: aim for the opening', PX(0, z), PY(-1.2, z), fs, '#ffe08a');
      return;
    }
    var txt = { split: 'Nutrients → blood   ·   Leftovers → large intestine', exit: 'Exit: waste leaves the body', cell: '⚡ Muscle cell: energy delivered!' }[e];
    ctx.strokeStyle = '#f2b632'; ctx.lineWidth = Math.max(2, 0.12 * U * s); ctx.beginPath(); ctx.ellipse(PX(0, z), PY(0, z), TR * U * s * 0.97, TR * U * s * 0.9, 0, 0, 6.28); ctx.stroke();
    if (e === 'cell') { ctx.fillStyle = 'rgba(255,180,120,.35)'; ctx.beginPath(); ctx.ellipse(PX(0, z), PY(0, z), TR * U * s * 0.9, TR * U * s * 0.82, 0, 0, 6.28); ctx.fill(); }
    if (z < 26) label(ctx, txt, PX(0, z), PY(-1.1, z), fs, '#ffe08a');
    void l; void r; void top;
  }

  function drawPlayer(ctx, time) {
    var o = S.organ, m = S.meal, x = PX(S.px, 0), yF = PY(FL, 0), R = 0.42 * U;
    var stageIdx = ['mouth', 'esophagus', 'stomach', 'small', 'large', 'blood'].indexOf(o);
    var y = PY(FL - 0.5 - S.jh, 0);
    /* shadow */
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, yF, R * (0.9 - S.jh * 0.2), R * 0.25, 0, 0, 6.28); ctx.fill();
    if (S.inv > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
    var size = R * (1 - 0.1 * Math.min(stageIdx, 3));
    if (o === 'blood') { rbc(ctx, x, y + size * 0.55, size * 1.2, 1.4); size *= 0.6; y -= size * 0.5; }
    var sq = 1 + (S.jt > 0 ? -0.08 : 0) + Math.sin(time * 10) * 0.02 + S.wob * 0.08 * Math.sin(time * 30);
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / sq, sq);
    var col = o === 'blood' ? '#ffd23f' : m.col;
    if (stageIdx >= 3 && o !== 'blood') col = lighten(m.col, 0.35);
    /* body: round bite, wobbly soup after the stomach */
    ctx.fillStyle = col; ctx.beginPath();
    if (stageIdx >= 3 && o !== 'blood') { for (var i = 0; i <= 24; i++) { var a = i / 24 * 6.28, rr = size * (1 + 0.07 * Math.sin(a * 5 + time * 6)); var px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.92; if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.closePath(); }
    else if (o === 'blood') { for (var h = 0; h < 6; h++) { var a2 = h * Math.PI / 3 + Math.PI / 6; var px2 = Math.cos(a2) * size, py2 = Math.sin(a2) * size; if (!h) ctx.moveTo(px2, py2); else ctx.lineTo(px2, py2); } ctx.closePath(); }
    else { ctx.arc(0, 0, size, 0, 6.28); }
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = Math.max(1.5, size * 0.07); ctx.stroke();
    /* food details */
    if (stageIdx <= 1 && o !== 'blood') {
      if (m.id === 'apple') { ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(size * 0.2, size * 0.15, size * 0.62, 0, 6.28); ctx.fill(); ctx.fillStyle = '#4a2a10'; ctx.beginPath(); ctx.ellipse(size * 0.15, size * 0.1, size * 0.05, size * 0.1, 0.3, 0, 6.28); ctx.fill(); }
      else if (m.id === 'pizza') { ctx.fillStyle = '#ffd86b'; ctx.beginPath(); ctx.arc(0, size * 0.1, size * 0.72, 0, 6.28); ctx.fill(); ctx.fillStyle = '#c8322c'; [[-0.35, 0.35], [0.35, 0.3], [0, -0.05]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0] * size, p[1] * size + size * 0.2, size * 0.14, 0, 6.28); ctx.fill(); }); }
      else if (m.id === 'sandwich') { ctx.fillStyle = '#f7d9a0'; ctx.fillRect(-size * 0.8, size * 0.05, size * 1.6, size * 0.2); ctx.fillStyle = '#7bc043'; ctx.fillRect(-size * 0.8, size * 0.25, size * 1.6, size * 0.1); }
      else if (m.id === 'taco') { ctx.fillStyle = '#7bc043'; ctx.fillRect(-size * 0.7, size * 0.2, size * 1.4, size * 0.13); ctx.fillStyle = '#c8322c'; ctx.beginPath(); ctx.arc(-size * 0.3, size * 0.25, size * 0.1, 0, 6.28); ctx.arc(size * 0.3, size * 0.27, size * 0.1, 0, 6.28); ctx.fill(); }
      else { ctx.fillStyle = '#8a5a2a'; [[-0.4, 0.3], [0.3, 0.4], [0.1, 0.1]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0] * size, p[1] * size, size * 0.1, 0, 6.28); ctx.fill(); }); }
    }
    /* face */
    var look = (LANE[S.lane] - S.px) * 0.15;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-size * 0.32 + look * size, -size * 0.22, size * 0.2, 0, 6.28); ctx.arc(size * 0.32 + look * size, -size * 0.22, size * 0.2, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#2b1522'; ctx.beginPath(); ctx.arc(-size * 0.3 + look * size * 1.5, -size * 0.25, size * 0.1, 0, 6.28); ctx.arc(size * 0.34 + look * size * 1.5, -size * 0.25, size * 0.1, 0, 6.28); ctx.fill();
    ctx.strokeStyle = '#2b1522'; ctx.lineWidth = Math.max(1.5, size * 0.08); ctx.lineCap = 'round';
    ctx.beginPath(); if (S.inv > 0) ctx.arc(0, size * 0.28, size * 0.16, 3.6, 5.8); else ctx.arc(0, size * 0.02, size * 0.26, 0.5, 2.64); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.restore(); ctx.globalAlpha = 1;
    /* little nutrient bits trail in the small intestine */
    if (o === 'small' && fancy()) { for (var b = 0; b < 3; b++) { var a3 = time * 3 + b * 2.1; ctx.fillStyle = ['#ffd23f', '#ff7ac6', '#ffb347'][b]; ctx.beginPath(); ctx.arc(x + Math.cos(a3) * size * 1.35, y + Math.sin(a3) * size * 0.5, size * 0.16, 0, 6.28); ctx.fill(); } }
    if (S.shield > 0) { ctx.strokeStyle = 'rgba(200,240,74,' + (0.5 + 0.3 * Math.sin(time * 10)) + ')'; ctx.lineWidth = Math.max(2, R * 0.1); ctx.beginPath(); ctx.arc(x, y, R * 1.35, 0, 6.28); ctx.stroke(); }
  }
  function lighten(hex, amt) { var n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g2 = n >> 8 & 255, b = n & 255; return 'rgb(' + [r, g2, b].map(function (v) { return Math.round(v + (255 - v) * amt); }).join(',') + ')'; }

  /* repaint the menu when the student signs in (their grade picks the question level) */
  addEventListener('mwstudent', function () { if (!S || (!S.run && (S.finished || !$('#panel')))) { if (!S) menu(); } });
  menu();
})();

/* Game of the Week bonuses, on the featured game's own page. Loaded by /shared/tracker.js on every student page;
   it does nothing unless this page is this week's Game of the Week (see /shared/lab-of-week.js).
   A signed-in student earns three bonuses a week, 20 Lab Coins each (60 in all):
     ⭐ Played it: 5 minutes of play or 5 answers.   🎯 Sharp mind: 10 right answers this week (20 minutes in a game with no questions).
     🔁 Came back: played on 3 different days this week (a day counts with 3 minutes or 3 answers).
   Play time counts only while the page is open and the student has clicked, tapped or typed in the last minute.
   Answers come from MWGame games (/shared/game-save.js sends "mwgameanswer") and lab checks (/shared/tracker.js sends "mwlabcheck").
   Each bonus is one results row, id "pr:gotw:<Monday>:<bonus>", with a fixed sid so a repeat is ignored. No server change. */
(function () {
  if (window.__wlGotw) return; window.__wlGotw = true;
  if (/\/teacher\//.test(location.pathname)) return;
  var SK = 'wlGotwMe';
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function stu() { try { var s = window.mwStudent ? mwStudent.get() : lsGet('mwStudent'); return s && s.name ? s : null; } catch (e) { return null; } }
  function skey(s) { return String(s.name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + '|' + (s.hour || ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function boot() {
    var W = window.WL_GOTW; if (!W) return;
    var mine = W.find(); if (!mine) return; /* not a game in the rotation */
    var tries = 0;
    (function wait() { /* tracker.js loads the results address */
      if (window.RESULTS_URL === undefined && tries++ < 40) return setTimeout(wait, 250);
      W.load().then(function () { var g = W.now(); if (!g.off && g.id === mine[0]) start(g); });
    })();
  }

  function start(G) {
    var W = window.WL_GOTW, B = W.BONUS, S = null, lastAct = Date.now(), gameAns = false, lab = { r: 0, w: 0 }, sending = {}, open = false;
    function fresh(s) { return { w: G.week, g: G.id, k: s ? skey(s) : '', sec: 0, n: 0, c: 0, days: {}, got: {} }; }
    function state() {
      var s = stu(); if (!s) return null;
      if (!S || S.k !== skey(s) || S.w !== G.week || S.g !== G.id) {
        var o = lsGet(SK); S = o && o.k === skey(s) && o.w === G.week && o.g === G.id ? o : fresh(s);
        S.days = S.days || {}; S.got = S.got || {};
      }
      return S;
    }
    function save() { if (S) lsSet(SK, S); }
    function today() { var t = W.week().day, d = S.days[t] || (S.days[t] = { s: 0, n: 0 }); return d; }
    function daysPlayed() { var n = 0; for (var k in S.days) { var d = S.days[k]; if (d.s >= 180 || d.n >= 3) n++; } return n; }
    function earned(k) {
      if (k === 'play') return S.sec >= 300 || S.n >= 5;
      if (k === 'sharp') return S.c >= 10 || (S.n === 0 && S.sec >= 1200);
      if (k === 'back') return daysPlayed() >= 3;
      return false;
    }
    function prog(k) {
      if (k === 'play') return S.n >= 5 ? '5 of 5 answers' : Math.min(5, Math.floor(S.sec / 60)) + ' of 5 minutes' + (S.n ? ' · ' + S.n + ' of 5 answers' : '');
      if (k === 'sharp') return S.n ? Math.min(10, S.c) + ' of 10 right' : Math.min(20, Math.floor(S.sec / 60)) + ' of 20 minutes';
      if (k === 'back') return Math.min(3, daysPlayed()) + ' of 3 days';
      return '';
    }
    function count() { var n = 0; B.forEach(function (b) { if (S && S.got[b.k]) n++; }); return n; }

    function send(b) {
      var s = stu(), u = window.RESULTS_URL; if (!s || !u || sending[b.k]) return;
      sending[b.k] = true;
      var nm = String(s.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
      var row = { id: 'pr:gotw:' + G.week + ':' + b.k, sid: 'gotw-' + G.week + '-' + b.k + '-' + nm + '-' + String(s.hour || '').replace(/\W/g, ''), name: s.name, hour: s.hour, grade: s.grade,
        test: '⭐ Game of the Week bonus: ' + b.n, standards: 'Game of the Week', mc: '', fib: '', score: 100, total: 100, bonus: '',
        missed: G.n + ' · week of ' + W.label(G.week) + ' · ' + b.how + ' · +' + b.coins + ' Lab Coins', written: '', area: 'sci' };
      fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(row), keepalive: true })
        .then(function () { var st = state(); if (st) { st.got[b.k] = Date.now(); save(); } toast(b); paint(); })
        .catch(function () {}) /* offline: try again on the next check */
        .then(function () { sending[b.k] = false; });
    }
    function check() { var st = state(); if (!st) return; B.forEach(function (b) { if (!st.got[b.k] && earned(b.k)) send(b); }); }

    /* play time: every 5 seconds while the page is showing and the student did something in the last minute */
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (e) { document.addEventListener(e, function () { lastAct = Date.now(); }, { capture: true, passive: true }); });
    setInterval(function () {
      if (document.visibilityState !== 'visible' || Date.now() - lastAct > 60000) return;
      var st = state(); if (!st) return; st.sec += 5; today().s += 5; save(); check(); if (open) paint();
    }, 5000);
    function answer(ok) { var st = state(); if (!st) return; st.n++; if (ok) st.c++; today().n++; save(); check(); paint(); }
    addEventListener('mwgameanswer', function (e) { gameAns = true; answer(!!(e.detail && e.detail.ok)); });
    addEventListener('mwlabcheck', function (e) {
      var d = e.detail || {}, r = Number(d.right) || 0, w = Number(d.wrong) || 0, dr = r - lab.r, dw = w - lab.w; lab = { r: r, w: w };
      if (gameAns) return; /* MWGame games already count their own answers */
      for (var i = 0; i < dr; i++) answer(true); for (var j = 0; j < dw; j++) answer(false);
    });
    addEventListener('mwstudent', function () { S = null; paint(); check(); });

    /* the gold chip in the bottom-right corner, and its panel */
    var css = document.createElement('style');
    css.textContent = '#wlGotw{position:fixed;right:12px;bottom:12px;z-index:2147480500;font:600 14px/1.35 Lexend,system-ui,sans-serif;display:flex;flex-direction:column;align-items:flex-end;gap:8px;max-width:calc(100vw - 24px)}' +
      '#wlGotw .gc{min-height:44px;padding:6px 14px;border-radius:999px;border:2px solid #b8860b;background:#f2b632;color:#231a00;font:700 14px Lexend,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px #0004}' +
      '#wlGotw .gc:focus-visible,#wlGotw button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '#wlGotw .gp{width:min(330px,calc(100vw - 24px));background:#10233f;color:#f1f5fb;border:2px solid #f2b632;border-radius:16px;padding:14px 16px;box-shadow:0 8px 28px #0006}' +
      '#wlGotw .gp h2{font:700 18px Fredoka,Lexend,sans-serif;margin:0 0 2px;color:#ffd257}#wlGotw .gp p{margin:0 0 8px;font-weight:500;font-size:13.5px;color:#d6e0ee}' +
      '#wlGotw ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}#wlGotw li{display:flex;gap:10px;align-items:flex-start}#wlGotw li .e{font-size:20px;line-height:1.2}' +
      '#wlGotw li b{display:block}#wlGotw li small{display:block;font-weight:500;color:#c6d2e3;font-size:12.5px}#wlGotw li .st{font-weight:700;color:#ffd257;font-size:12.5px}#wlGotw li.ok .st{color:#7be0a0}' +
      '#wlGotw .gx{float:right;min-height:32px;min-width:32px;border-radius:8px;border:1px solid #ffffff55;background:transparent;color:#fff;font:700 15px system-ui;cursor:pointer;margin:-4px -6px 0 6px}' +
      '#wlGotw .gs{margin-top:10px;min-height:40px;padding:4px 14px;border-radius:10px;border:2px solid #f2b632;background:#f2b632;color:#231a00;font:700 14px Lexend,sans-serif;cursor:pointer}' +
      '#wlGotwT{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147481500;background:#f2b632;color:#231a00;border:2px solid #b8860b;border-radius:14px;padding:10px 18px;font:700 17px/1.35 Lexend,system-ui,sans-serif;text-align:center;box-shadow:0 8px 24px #0005;max-width:calc(100vw - 24px)}' +
      '#wlGotwT small{display:block;font-weight:600;font-size:13.5px}' +
      '#wlGotw .sm{display:none}@media(max-width:600px){#wlGotw .lg{display:none}#wlGotw .sm{display:inline}#wlGotw{bottom:12px}}' +
      '@media print{#wlGotw,#wlGotwT{display:none}}';
    document.head.appendChild(css);
    var box = document.createElement('div'); box.id = 'wlGotw'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Game of the Week bonuses');
    document.body.appendChild(box);
    function paint() {
      var st = state(), n = count(), s = stu();
      var chip = '<button type="button" class="gc" aria-expanded="' + open + '" aria-controls="wlGotwP" aria-label="Game of the Week' + (s ? ', ' + n + ' of 3 bonuses earned' : '') + '">' +
        '<span class="lg" aria-hidden="true">⭐ Game of the Week' + (s ? ' · ' + n + '/3' : '') + '</span><span class="sm" aria-hidden="true">⭐ ' + (s ? n + '/3' : 'Bonus') + '</span></button>';
      var panel = '';
      if (open) {
        panel = '<div class="gp" id="wlGotwP"><button type="button" class="gx" aria-label="Close">✕</button><h2>⭐ Game of the Week</h2><p>' + esc(G.n) + ' is this week\'s Game of the Week. Earn up to 60 bonus Lab Coins this week.</p><ul>' +
          B.map(function (b) { var got = st && st.got[b.k]; return '<li class="' + (got ? 'ok' : '') + '"><span class="e" aria-hidden="true">' + b.i + '</span><span><b>' + esc(b.n) + ' · +' + b.coins + ' Lab Coins</b><small>' + esc(b.how) + '</small>' +
            (st ? '<span class="st">' + (got ? '✅ Earned' : esc(prog(b.k))) + '</span>' : '') + '</span></li>'; }).join('') + '</ul>' +
          (s ? (n === 3 ? '<p style="margin:10px 0 0;color:#7be0a0;font-weight:700">You earned every bonus this week. A new Game of the Week starts Monday.</p>' : '') : '<button type="button" class="gs">Sign in to earn bonuses</button>') + '</div>';
      }
      box.innerHTML = panel + chip;
      box.querySelector('.gc').onclick = function () { open = !open; paint(); if (open) { var x = box.querySelector('.gx'); if (x) x.focus(); } };
      var x = box.querySelector('.gx'); if (x) x.onclick = function () { open = false; paint(); box.querySelector('.gc').focus(); };
      var si = box.querySelector('.gs'); if (si) si.onclick = function () { if (window.mwStudent) mwStudent.signIn(); };
    }
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { open = false; paint(); box.querySelector('.gc').focus(); } });
    var tt = null;
    function toast(b) {
      var t = document.getElementById('wlGotwT'); if (!t) { t = document.createElement('div'); t.id = 'wlGotwT'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
      t.innerHTML = b.i + ' +' + b.coins + ' Lab Coins!<small>Game of the Week bonus: ' + esc(b.n) + '</small>'; t.hidden = false;
      clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 5000);
    }
    /* show the panel once on the first visit this week, so students see the bonuses */
    var seen = lsGet('wlGotwSeen'); if (seen !== G.week + G.id) { open = true; lsSet('wlGotwSeen', G.week + G.id); setTimeout(function () { if (open && !box.contains(document.activeElement)) { open = false; paint(); } }, 9000); }
    paint(); check();
  }

  function go() {
    if (window.WL_GOTW) return boot();
    var s = document.createElement('script'); s.src = '/shared/lab-of-week.js?v=2'; s.onload = boot; document.head.appendChild(s);
  }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

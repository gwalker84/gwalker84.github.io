/* Mr. Walker's student work tracker.
   Loaded on every lab page. Students sign in once (name, grade, hour; saved on the device).
   - Lab pages: one row per visit in the "Science Test Results" Google Sheet, updated as they work
     (checks answered correctly / checked, minutes on the page).
   - Escape rooms: one row when the group escapes (time and hints).
   Results go to the same Apps Script web app as the Test Center (tests/shared/config.js). */
(function () {
  if (window.__mwTracker) return; window.__mwTracker = true;
  try { if (!window.MWSignIn && !document.querySelector('script[src="/shared/signin.js"]')) { var _si = document.createElement('script'); _si.src = '/shared/signin.js'; document.head.appendChild(_si); } } catch (e) {} /* PIN sign-in box */
  try { if (!window.MWACC && !/\/tests\/teacher\//.test(location.pathname)) { var _a = document.createElement('script'); _a.src = '/shared/accom.js'; document.head.appendChild(_a); } } catch (e) {}
  try { if (!window.__mwSub) { var _sm = document.createElement('script'); _sm.src = '/shared/submode.js'; document.head.appendChild(_sm); } } catch (e) {} /* sub mode: games closed on sub days */
  try { if (!window.__mwLabSafe && !window.MW_LAB_SAFETY_PAGE && /^\/virtual-labs\/[a-z0-9-]+\/(index\.html)?$/.test(location.pathname)) { var _ls = document.createElement('script'); _ls.src = '/shared/lab-safety-gate.js?v=1'; document.head.appendChild(_ls); } } catch (e) {} /* Lab Safety Certification lock (off unless the teacher turns it on) */
  var K = 'mwStudent';
  function getS() { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function setS(v) { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} try { dispatchEvent(new Event('mwstudent')); } catch (e) {} }
  window.mwStudent = { get: getS, set: setS, signIn: function () { dialog(); } };

  var path = location.pathname, parts = path.split('/').filter(Boolean);
  var SITES = { 'virtual-labs': 'Science Lab', 'geography': 'Social Studies Lab', 'ela': 'ELA Lab', 'math': 'Math Lab', 'tests': 'Test Center' };
  var site = SITES[parts[0]] || 'Science Lab';
  (function () { var s = document.createElement('script'); s.src = '/shared/live.js'; s.async = true; (document.head || document.documentElement).appendChild(s); })(); /* live class monitor */
  if (parts[0] === 'tests') return; /* the Test Center saves its own scores */
  var SKIP = ['units', 'class-tools', 'shared', 'teacher', 'test-center', 'admin', 'progress', 'choice-board', 'science-fair']; /* choice boards turn in their own row */
  var isHub = parts.length < 2 || SKIP.indexOf(parts[1]) >= 0 || (parts[1] === 'escape-rooms' && parts.length === 2) || (parts[1] === 'slides' && parts.length === 2);
  var isEscape = /escape/.test(path); /* escape rooms report escapes, not lab visits */
  var URL_ = '';
  function loadCfg(cb) { if (window.RESULTS_URL !== undefined) { URL_ = window.RESULTS_URL || ''; return cb && cb(); } var s = document.createElement('script'); s.src = '/tests/shared/config.js'; s.onload = function () { URL_ = window.RESULTS_URL || ''; cb && cb(); }; document.head.appendChild(s); }

  function send(d, beacon) {
    if (!URL_) return;
    d.area = parts[0] === 'geography' ? 'ss' : parts[0] === 'ela' ? 'ela' : parts[0] === 'math' ? 'math' : 'sci';
    var body = JSON.stringify(d);
    try { if (beacon && navigator.sendBeacon && navigator.sendBeacon(URL_, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return; } catch (e) {}
    try { fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, keepalive: true }).catch(function () {}); } catch (e) {}
  }
  function title() { var h = document.querySelector('header h1'); return ((h && h.textContent) || document.title || 'Lab').trim().slice(0, 80); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- sign-in bar ---------- */
  var css = '.mw-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;padding:8px 16px;font:14px/1.4 Lexend,system-ui,sans-serif;background:light-dark(#fff4d6,#3a2f12);color:light-dark(#3d2e00,#ffe9a8);border-bottom:1px solid light-dark(#f0d48a,#5a4a1a)}' +
    '.mw-bar button{font:600 14px Lexend,sans-serif;min-height:36px;padding:4px 14px;border-radius:10px;border:2px solid #f2b632;background:#f2b632;color:#231a00;cursor:pointer}.mw-bar button.mw-g{background:transparent;color:inherit}' +
    '.mw-ov{position:fixed;inset:0;background:rgba(0,0,0,.5);display:grid;place-items:center;padding:16px;z-index:99999}' +
    '.mw-box{background:light-dark(#fff,#15252a);color:light-dark(#122326,#e6f0ef);border-radius:16px;padding:22px;width:min(400px,100%);font:16px/1.5 Lexend,system-ui,sans-serif;display:grid;gap:10px}' +
    '.mw-box h2{font:600 24px Fredoka,Lexend,sans-serif;margin:0}.mw-box label{display:grid;gap:4px;font-weight:600;font-size:14px}' +
    '.mw-box input,.mw-box select{font:16px Lexend,sans-serif;min-height:44px;padding:6px 10px;border-radius:10px;border:2px solid light-dark(#d3dfdd,#2a3e43);background:inherit;color:inherit}' +
    '.mw-box .mw-r{display:flex;gap:8px;flex-wrap:wrap}.mw-box button{font:600 15px Lexend,sans-serif;min-height:44px;padding:8px 18px;border-radius:12px;border:2px solid #f2b632;background:#f2b632;color:#231a00;cursor:pointer}.mw-box button.mw-g{background:transparent;color:inherit;border-color:light-dark(#d3dfdd,#2a3e43)}.mw-err{color:#c92a2a;font-size:14px;min-height:1.2em;margin:0}' +
    '.mw-bar button:focus-visible,.mw-box :focus-visible{outline:3px solid #f2b632;outline-offset:2px}';
  function bar() {
    var b = document.getElementById('mw-bar'); if (!b) { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); b = document.createElement('div'); b.id = 'mw-bar'; b.className = 'mw-bar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Student sign in'); document.body.insertBefore(b, document.body.firstChild); }
    var s = getS(), needPin = !!(s && window.MWSignIn && !MWSignIn.pinned(s) && b.dataset.pin === 'on');
    if (s && window.MWSignIn && !MWSignIn.pinned(s) && !b.dataset.pin) { b.dataset.pin = 'checking'; MWSignIn.state(function (c) { b.dataset.pin = c.on ? 'on' : 'off'; if (c.on) bar(); }); }
    if (needPin) { b.innerHTML = (parts[0] === 'labs' ? '' : '<a href="/labs/" style="font-weight:700;color:inherit">🧪 Walker Labs</a>') + '<span>👤 <b>' + esc(s.name) + '</b>, sign in again with your PIN so Mr. Walker gets your work.</span><button id="mw-in">Sign in with PIN</button>'; document.getElementById('mw-in').onclick = dialog; return; }
    var home = parts[0] === 'labs' ? '' : '<a href="/labs/" style="font-weight:700;color:inherit">🧪 Walker Labs</a>';
    var tw = (s && s.tch) || (function () { try { return localStorage.getItem('mwTch') || ''; } catch (e) { return ''; } })() ? 'your teacher' : 'Mr. Walker';
    b.innerHTML = home + (s ? '<span>👤 <b>' + esc(s.name) + '</b> · ' + esc(s.grade) + 'th grade · ' + esc(s.hour) + ' hour. Your work is saved for ' + tw + '.</span>' + (parts[0] === 'assignments' ? '' : '<a href="/assignments/" style="font-weight:600;color:inherit">📋 My assignments</a>') + '<button class="mw-g" id="mw-chg">Not you?</button>'
      : '<span>Sign in so ' + tw + ' can see your work.</span><button id="mw-in">Sign in</button>');
    if (s) b.innerHTML += stkChip(s) + xpChip(s) + missChip(s);
    var x = document.getElementById('mw-chg') || document.getElementById('mw-in'); x.onclick = dialog;
    if (s) { stkPing(s); xpRefresh(s); missRefresh(s); }
  }
  /* ---------- XP chip (level and XP, links to My Progress) ---------- */
  function xpGet(s) { try { var x = JSON.parse(localStorage.getItem('mwXP') || 'null'); return x && x.n === s.name && x.h === s.hour ? x : null; } catch (e) { return null; } }
  function xpChip(s) { var x = xpGet(s); return '<a id="mw-xp" href="/labs/progress/" style="font-weight:700;color:inherit;text-decoration:none;background:#f2b632;color:#231a00;border-radius:999px;padding:2px 12px">⭐ ' + (x ? 'Level ' + x.lv + ' · ' + Number(x.xp).toLocaleString() + ' XP' : 'My Progress') + '</a>'; }
  var xpBusy = false;
  function xpRefresh(s) {
    var x = xpGet(s); if (xpBusy || (x && Date.now() - x.at < 20 * 60000) || parts[1] === 'progress') return; xpBusy = true;
    loadCfg(function () { if (!URL_) return;
      fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'xpBoard', name: s.name, hour: s.hour }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) return; var m = j.me || { xp: 0, lv: 1 };
          try { localStorage.setItem('mwXP', JSON.stringify({ n: s.name, h: s.hour, xp: m.xp, lv: m.lv, at: Date.now() })); } catch (e) {}
          var c = document.getElementById('mw-xp'); if (c) c.outerHTML = xpChip(s); }).catch(function () {});
    });
  }
  /* ---------- daily streak: one check-in per school day, bonus Lab Coins ---------- */
  function lday() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function stkGet(s) { try { var x = JSON.parse(localStorage.getItem('mwStreak') || 'null'); return x && x.n === s.name && x.h === s.hour ? x : null; } catch (e) { return null; } }
  function stkChip(s) { var x = stkGet(s); return x && x.streak > 0 ? '<a id="mw-stk" href="/labs/progress/?tab=bdg" title="Daily streak: ' + x.streak + ' school day' + (x.streak === 1 ? '' : 's') + ' in a row" style="font-weight:700;text-decoration:none;background:#ff7b00;color:#fff;border-radius:999px;padding:2px 12px">🔥 ' + x.streak + '</a>' : '<span id="mw-stk"></span>'; }
  var stkBusy = false;
  function stkPing(s) {
    var x = stkGet(s), t = lday(); if (stkBusy || (x && x.day === t)) return; stkBusy = true;
    loadCfg(function () { if (!URL_) return;
      fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'streakPing', name: s.name, hour: s.hour }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) return;
          try { localStorage.setItem('mwStreak', JSON.stringify({ n: s.name, h: s.hour, day: t, streak: j.streak, best: j.best })); } catch (e) {}
          var el = document.getElementById('mw-stk'); if (el) el.outerHTML = stkChip(s);
          if (j.gained) stkToast(j); try { window.dispatchEvent(new Event('mwstreak')); } catch (e) {} }).catch(function () {});
    });
  }
  function stkToast(j) {
    var el = document.createElement('div'); el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#ff7b00;color:#fff;padding:14px 24px;border-radius:18px;font:700 20px Fredoka,Lexend,system-ui,sans-serif;box-shadow:0 14px 40px #0005;z-index:99999;text-align:center;max-width:92vw';
    el.innerHTML = '🔥 ' + j.streak + '-day streak!' + (j.milestone ? ' 🎉 Milestone bonus!' : '') + '<br><span style="font-size:16px;font-weight:600">+' + j.gained + ' Lab Coins 🪙</span>';
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 4500);
  }
  window.mwStreakGet = function () { var s = getS(); return s ? stkGet(s) : null; };
  /* ---------- missing-work reminder (assignments past due and not turned in) ---------- */
  function missGet(s) { try { var x = JSON.parse(localStorage.getItem('mwMiss') || 'null'); return x && x.n === s.name && x.h === s.hour ? x : null; } catch (e) { return null; } }
  function missChip(s) { var x = missGet(s); return x && x.c > 0 ? '<a id="mw-miss" href="/assignments/" style="font-weight:700;text-decoration:none;background:#c92a2a;color:#fff;border-radius:999px;padding:2px 12px">📌 ' + x.c + ' missing</a>' : '<span id="mw-miss"></span>'; }
  var missBusy = false;
  function missRefresh(s) {
    var x = missGet(s); if (missBusy || (x && Date.now() - x.at < 30 * 60000)) return; missBusy = true;
    loadCfg(function () { if (!URL_) return;
      fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'my', name: s.name, hour: s.hour, grade: s.grade }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) return; var t = new Date(); t.setHours(0, 0, 0, 0);
          var c = j.items.filter(function (a) { if (!a.tracked || a.done || !a.due) return false; var p = a.due.split('-'); return new Date(+p[0], p[1] - 1, +p[2]) < t; }).length;
          try { localStorage.setItem('mwMiss', JSON.stringify({ n: s.name, h: s.hour, c: c, at: Date.now() })); } catch (e) {}
          var el = document.getElementById('mw-miss'); if (el) el.outerHTML = missChip(s); }).catch(function () {});
    });
  }
  window.mwMissRefresh = function () { try { localStorage.removeItem('mwMiss'); } catch (e) {} var s = getS(); if (s) missRefresh(s); };
  function dialog() {
    if (window.MWSignIn) return MWSignIn.open(function () { var b = document.getElementById('mw-bar'); if (b) delete b.dataset.pin; bar(); queue(); });
    var s = getS() || {}, ov = document.createElement('div'); ov.className = 'mw-ov';
    var hrs = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
    ov.innerHTML = '<form class="mw-box" role="dialog" aria-modal="true" aria-labelledby="mw-t"><h2 id="mw-t">Sign in</h2><p style="margin:0;font-size:14px">Use your first and last name so your work is saved for Mr. Walker.</p>' +
      '<label>Your name<input id="mw-n" autocomplete="name" value="' + esc(s.name || '') + '" required></label>' +
      '<label>Grade<select id="mw-gr">' + ['5', '6', '7', '8'].map(function (g) { return '<option' + (s.grade === g ? ' selected' : '') + ' value="' + g + '">' + g + 'th grade</option>'; }).join('') + '</select></label>' +
      '<label>Class hour<select id="mw-h"><option value="">Choose…</option>' + hrs.map(function (h) { return '<option' + (s.hour === h ? ' selected' : '') + '>' + h + '</option>'; }).join('') + '</select></label>' +
      '<p class="mw-err" id="mw-e"></p><div class="mw-r"><button type="submit">Save</button>' + (s.name ? '<button type="button" class="mw-g" id="mw-out">Sign out</button>' : '') + '<button type="button" class="mw-g" id="mw-x">Cancel</button></div></form>';
    document.body.appendChild(ov); var n = document.getElementById('mw-n'); n.focus();
    function close() { ov.remove(); }
    ov.querySelector('form').onsubmit = function (e) { e.preventDefault(); var nm = n.value.trim().replace(/\s+/g, ' '), h = document.getElementById('mw-h').value;
      if (nm.length < 2 || !h) { document.getElementById('mw-e').textContent = 'Type your name and choose your hour.'; return; }
      setS({ name: nm.slice(0, 60), grade: document.getElementById('mw-gr').value, hour: h }); close(); bar(); queue(); };
    document.getElementById('mw-x').onclick = close;
    var o = document.getElementById('mw-out'); if (o) o.onclick = function () { try { localStorage.removeItem(K); } catch (e) {} try { dispatchEvent(new Event('mwstudent')); } catch (e) {} close(); bar(); };
    ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------- lab activity ---------- */
  var sid = 'lab-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  var t0 = Date.now(), right = 0, wrong = 0, lastAct = 0, sentOnce = false, timer = null, escSent = false;
  var seen = new WeakMap();
  window.mwLabStats = function () { return { right: right, wrong: wrong, mins: mins() }; };
  function mins() { return Math.round((Date.now() - t0) / 60000); }
  function labRow() {
    var s = getS(); if (!s) return null; var tot = right + wrong;
    return { id: 'lab:' + path, sid: sid, name: s.name, hour: s.hour, grade: s.grade, test: title(), standards: site,
      mc: right, fib: tot, score: tot ? Math.round(100 * right / tot) : '', total: tot ? Math.round(100 * right / tot) : '', bonus: '',
      missed: (tot ? right + ' of ' + tot + ' checks correct · ' : 'No checks answered · ') + mins() + ' min on page' };
  }
  function flush(beacon) { if (isHub || isEscape || window.MW_NO_LAB_ROW) return; /* a page that sends its own row sets MW_NO_LAB_ROW */ var r = labRow(); if (!r) return; if (!(r.fib > 0 || mins() >= 1)) return; sentOnce = true; send(r, beacon); }
  function queue() { clearTimeout(timer); timer = setTimeout(function () { flush(false); }, 4000); }
  document.addEventListener('click', function () { lastAct = Date.now(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter') lastAct = Date.now(); }, true);
  document.addEventListener('change', function () { lastAct = Date.now(); }, true);
  function judge(el) {
    if (!el || Date.now() - lastAct > 3000) return;
    var ok = el.classList.contains('ok') || !!el.querySelector('.ok'), bad = el.classList.contains('bad') || !!el.querySelector('.bad');
    if (!ok && !bad) return;
    var key = (ok ? 'ok:' : 'bad:') + el.textContent.trim().slice(0, 120); if (seen.get(el) === key) return; seen.set(el, key);
    if (ok && !bad) right++; else wrong++;
    queue();
    try { dispatchEvent(new CustomEvent('mwlabcheck', { detail: { right: right, wrong: wrong } })); } catch (e) {}
  }
  function escapeCheck(node) {
    if (escSent) return; var h = node.querySelector ? node.querySelector('h2') : null; if (!h || h.textContent.trim() !== 'You escaped!') return;
    var s = getS(); var txt = node.textContent; var m = txt.match(/Final time:\s*(\d+:\d\d)/), hn = txt.match(/with (\d+) hint/);
    escSent = true; if (!s) return;
    send({ id: 'esc:' + path + location.search, sid: 'esc-' + sid, name: s.name, hour: s.hour, grade: s.grade, test: 'Escape room: ' + title(), standards: site,
      mc: '', fib: '', score: '', total: '', bonus: '', missed: 'Escaped in ' + (m ? m[1] : '?') + ' with ' + (hn ? hn[1] : '0') + ' hint' + (hn && hn[1] === '1' ? '' : 's') + ' · ' + mins() + ' min' }, false);
  }
  function watch() {
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var t = m.target.nodeType === 3 ? m.target.parentElement : m.target; if (!t || !t.closest) return;
        if (t.id === 'mw-bar' || t.closest('#mw-bar,.mw-ov')) return;
        var msg = t.closest('.msg') || (t.querySelector && t.classList && t.classList.contains('msg') ? t : null); if (msg) judge(msg);
        if (m.addedNodes) m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.classList && n.classList.contains('msg')) judge(n); else if (n.querySelectorAll) n.querySelectorAll('.msg').forEach(judge); } });
        var room = t.closest('#room'); if (room) escapeCheck(room);
      });
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  }
  addEventListener('pagehide', function () { flush(true); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(true); });
  setInterval(function () { if (document.visibilityState === 'visible' && Date.now() - lastAct < 120000) flush(false); }, 120000);
  /* Game of the Week bonuses (does nothing unless this page is this week's game) */
  function gotw() { if (document.querySelector('script[src^="/shared/gotw.js"]')) return; var g = document.createElement('script'); g.src = '/shared/gotw.js?v=1'; g.async = true; document.head.appendChild(g); }
  function start() { bar(); watch(); loadCfg(); gotw(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

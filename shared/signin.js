/* Walker Labs student sign-in with a PIN (results server version 24).
   With PINs off, the name is still checked against the hour's roster: the roster spelling is used, and a name
   that isn't on the list gets one "check your spelling" warning before it signs in anyway (Dec 2026).
   Loaded on student pages by tests/shared/config.js and shared/tracker.js.
   - MWSignIn.open(done): the sign-in box (name, grade, hour, PIN). The server checks the name and PIN against
     Mr. Walker's roster and answers with the name as the roster spells it plus a sign-in key ("stok").
     config.js adds that key to everything the page sends about this student.
   - When Mr. Walker has student PINs turned on and this device isn't PIN-signed-in, a sign-in strip shows at the top
     (pages with the Walker Labs bar show it in the bar instead).
   - With an older server (before version 24) it signs in the old way: name, grade and hour only. */
(function () {
  if (window.MWSignIn) return;
  var K = 'mwStudent', SK = 'mwPinState', HRS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
  function get() { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function set(v) { try { if (v) localStorage.setItem(K, JSON.stringify(v)); else localStorage.removeItem(K); } catch (e) {} try { dispatchEvent(new Event('mwstudent')); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nm(v) { return String(v || '').toLowerCase().replace(/[^a-z' -]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function same(a, b) { a = nm(a); b = nm(b); if (!a || !b) return false; if (a === b) return true; var A = a.split(' '), B = b.split(' '); return A.length > 1 && B.length > 1 && A[0] === B[0] && A[A.length - 1] === B[B.length - 1]; }
  /* who the sign-in key belongs to (read from the key itself; the server checks it for real) */
  function keyWho(t) { try { var b = String(t).split('.')[0].replace(/-/g, '+').replace(/_/g, '/'); var o = JSON.parse(decodeURIComponent(escape(atob(b)))); return o; } catch (e) { return null; } }
  function pinned(s) { s = s || get(); if (!s || !s.stok) return false; var o = keyWho(s.stok); return !!o && same(o.n, s.name) && String(o.h).replace(/@.*$/, '') === s.hour && o.exp > Date.now(); }
  /* other teachers (server version 33): the teacher groups students can pick from; [] when there are none */
  function tch() { return window.MWTch ? MWTch.tch() : ''; }
  function who() { return tch() ? 'your teacher' : 'Mr. Walker'; }
  function groups(cb) {
    try { var c = JSON.parse(sessionStorage.getItem('mwGroups') || 'null'); if (c && Date.now() - c.at < 600000) return cb(c.g); } catch (e) {}
    if (!url()) return cb([]);
    post({ action: 'v33Groups' }).then(function (j) { var g = j && j.ok && Array.isArray(j.groups) ? j.groups : []; try { sessionStorage.setItem('mwGroups', JSON.stringify({ g: g, at: Date.now() })); } catch (e) {} cb(g); }, function () { cb([]); });
  }
  function url() { return window.RESULTS_URL || ''; }
  function post(d) { return fetch(url(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(function (r) { return r.json(); }); }
  var waiting = null;
  /* is the server on version 24, and are PINs required? {v:24|0, on:true|false}; checked at most every 10 minutes */
  function state(cb) {
    try { var c = JSON.parse(sessionStorage.getItem(SK) || 'null'); if (c && Date.now() - c.at < 600000 && (c.tch || '') === tch()) return cb(c); } catch (e) {}
    if (!url()) return cb({ v: 0, on: false });
    if (waiting) return waiting.push(cb); waiting = [cb];
    post({ action: 'stState' }).then(function (j) {
      var c = { v: j && j.ok && j.v >= 24 ? 24 : 0, on: !!(j && j.ok && j.on), at: Date.now(), tch: tch() };
      try { sessionStorage.setItem(SK, JSON.stringify(c)); } catch (e) {}
      return c;
    }, function () { return { v: 0, on: false }; }).then(function (c) { var w = waiting; waiting = null; w.forEach(function (f) { f(c); }); });
  }
  var css = '.mws-ov{position:fixed;inset:0;background:rgba(0,0,0,.5);display:grid;place-items:center;padding:16px;z-index:2147482000}' +
    '.mws-box{background:light-dark(#fff,#15252a);color:light-dark(#122326,#e6f0ef);border-radius:16px;padding:22px;width:min(400px,100%);max-height:calc(100vh - 32px);overflow:auto;font:16px/1.5 Lexend,system-ui,sans-serif;display:grid;gap:10px;color-scheme:light dark;text-align:left}' +
    '.mws-box h2{font:600 24px Fredoka,Lexend,sans-serif;margin:0}.mws-box p{margin:0;font-size:14px}.mws-box label{display:grid;gap:4px;font-weight:600;font-size:14px}.mws-box [hidden]{display:none!important}' +
    '.mws-box input,.mws-box select{font:16px Lexend,sans-serif;min-height:44px;padding:6px 10px;border-radius:10px;border:2px solid light-dark(#d3dfdd,#2a3e43);background:inherit;color:inherit;width:100%;box-sizing:border-box}' +
    '.mws-box .mws-pin{font:700 26px Lexend,sans-serif;letter-spacing:.35em;text-align:center}' +
    '.mws-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mws-r{display:flex;gap:8px;flex-wrap:wrap}' +
    '.mws-box button{font:600 15px Lexend,sans-serif;min-height:44px;padding:8px 18px;border-radius:12px;border:2px solid #f2b632;background:#f2b632;color:#231a00;cursor:pointer}.mws-box button.mws-g{background:transparent;color:inherit}' +
    '.mws-box button:disabled{opacity:.6;cursor:wait}.mws-err{color:#c92a2a;font-weight:600;min-height:1.2em}' +
    '.mws-box :focus-visible{outline:3px solid #f2b632;outline-offset:2px}' +
    '.mws-strip{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;padding:8px 16px;font:600 14px/1.4 Lexend,system-ui,sans-serif;background:#fff4d6;color:#3d2e00;border-bottom:2px solid #f2b632;position:relative;z-index:1000}' +
    '.mws-strip button{font:600 14px Lexend,sans-serif;min-height:36px;padding:4px 14px;border-radius:10px;border:2px solid #f2b632;background:#f2b632;color:#231a00;cursor:pointer}';
  function style() { if (document.getElementById('mws-css')) return; var st = document.createElement('style'); st.id = 'mws-css'; st.textContent = css; document.head.appendChild(st); }
  function open(done) {
    style();
    var s = get() || {}, ov = document.createElement('div'); ov.className = 'mws-ov';
    ov.innerHTML = '<form class="mws-box" role="dialog" aria-modal="true" aria-labelledby="mws-t" novalidate><h2 id="mws-t">Sign in</h2>' +
      '<p>Use your first and last name so your work is saved for <span class="mws-who">' + who() + '</span>.</p>' +
      '<label id="mws-tl" hidden>Your teacher<select id="mws-t2"></select></label>' +
      '<label>Your name<input id="mws-n" autocomplete="name" value="' + esc(s.name || '') + '"></label>' +
      '<div class="mws-two"><label>Class hour<select id="mws-h"><option value="">Choose…</option>' + HRS.map(function (h) { return '<option' + (s.hour === h ? ' selected' : '') + '>' + h + '</option>'; }).join('') + '</select></label>' +
      '<label>Grade<select id="mws-gr"><option value="">Choose…</option>' + ['5', '6', '7', '8'].map(function (g) { return '<option' + (String(s.grade) === g ? ' selected' : '') + ' value="' + g + '">' + g + 'th</option>'; }).join('') + '</select></label></div>' +
      '<label id="mws-pl" hidden><span>Your PIN (4 numbers from <span class="mws-who">' + who() + '</span>)</span><input id="mws-p" class="mws-pin" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" spellcheck="false"></label>' +
      '<p class="mws-err" id="mws-e" role="alert"></p><div class="mws-r"><button type="submit" id="mws-go">Sign in</button>' + (s.name ? '<button type="button" class="mws-g" id="mws-out">Sign out</button>' : '') + '<button type="button" class="mws-g" id="mws-x">Cancel</button></div></form>';
    document.body.appendChild(ov);
    var $ = function (id) { return document.getElementById(id); }, st = { v: 0, on: false };
    $('mws-n').focus();
    var known = false; state(function (c) { st = c; known = true; $('mws-pl').hidden = !(c.v >= 24 && c.on); }); /* PIN box only when Mr. Walker has PINs turned on */
    var gl = [], pick = null;
    function whoNow() { var w = pick === null ? who() : pick ? 'your teacher' : 'Mr. Walker'; [].forEach.call(ov.querySelectorAll('.mws-who'), function (x) { x.textContent = w; }); return w; }
    groups(function (g) { gl = g; if (!g.length) return; var cur = null; try { cur = localStorage.getItem('mwTch'); } catch (e) {} if (cur === null && s.name) cur = '';
      if (cur && !g.some(function (x) { return x.code === cur; })) cur = null;
      $('mws-t2').innerHTML = (cur === null ? '<option value="?">Choose…</option>' : '') + '<option value="">Mr. Walker</option>' + g.map(function (x) { return '<option value="' + esc(x.code) + '">' + esc(x.label) + '</option>'; }).join('');
      $('mws-t2').value = cur === null ? '?' : cur; $('mws-tl').hidden = false; pick = cur;
      $('mws-t2').onchange = function () { var v = $('mws-t2').value; pick = v === '?' ? null : v; if (pick !== null && window.MWTch) MWTch.set(pick); try { sessionStorage.removeItem(SK); } catch (e) {} whoNow(); known = false; state(function (c) { st = c; known = true; $('mws-pl').hidden = !(c.v >= 24 && c.on); }); }; });
    function close() { ov.remove(); }
    function err(t) { $('mws-e').textContent = t; }
    ['mws-n', 'mws-h'].forEach(function (id) { $(id).addEventListener('input', function () { if (ov.dataset.unk) { delete ov.dataset.unk; $('mws-go').textContent = 'Sign in'; err(''); } }); });
    $('mws-p').addEventListener('input', function (e) { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
    ov.querySelector('form').onsubmit = function (e) {
      e.preventDefault();
      var name = $('mws-n').value.trim().replace(/\s+/g, ' ').slice(0, 60), hour = $('mws-h').value, grade = $('mws-gr').value, pin = $('mws-p').value;
      if (name.length < 2 || name.indexOf(' ') < 0) return err('Type your first and last name.');
      if (gl.length && pick === null) return err('Choose your teacher.');
      if (!hour) return err('Choose your class hour.');
      if (st.on && pin.length !== 4) return err('Type the 4-number PIN ' + whoNow() + ' gave you.');
      var finish = function (v) { if (gl.length && pick !== null) { if (window.MWTch) MWTch.set(pick); v.tch = pick; } set(v); try { sessionStorage.removeItem(SK); } catch (x) {} close(); if (done) done(v); };
      if (!url()) { if (!grade) return err('Choose your grade.'); return finish({ name: name, grade: grade, hour: hour }); }
      if (known && !st.on) { /* PINs off: still check the name against the class roster, so spelling matches and one student isn't saved as two */
        if (!grade) return err('Choose your grade.');
        var again = ov.dataset.unk === nm(name) + '|' + hour;
        $('mws-go').disabled = true; err('Checking…');
        return post({ action: 'stSignIn', name: name, hour: hour }).then(function (j) {
          $('mws-go').disabled = false;
          if (!j || j.v !== 24 || !j.ok) return finish({ name: name, grade: grade, hour: hour });
          var found = (j.name && j.name !== name) || !!j.grade;
          if (found) return finish({ name: j.name || name, grade: j.grade || grade, hour: j.hour || hour });
          if (again) return finish({ name: name, grade: grade, hour: hour });
          ov.dataset.unk = nm(name) + '|' + hour; $('mws-go').textContent = 'Sign in anyway';
          err('We couldn\'t find "' + name + '" on the ' + hour + ' hour list. Check your spelling and your hour, and use your name the way ' + whoNow() + ' has it. If it\'s right, press Sign in anyway.');
        }, function () { $('mws-go').disabled = false; finish({ name: name, grade: grade, hour: hour }); });
      }
      $('mws-go').disabled = true; err('Checking…');
      post({ action: 'stSignIn', name: name, hour: hour, pin: pin }).then(function (j) {
        $('mws-go').disabled = false;
        if (!j || j.v !== 24) { if (!grade) return err('Choose your grade.'); return finish({ name: name, grade: grade, hour: hour }); } /* older server */
        if (j.ok) {
          var g = j.grade || grade; if (!g) return err('Choose your grade.');
          var v = { name: j.name || name, grade: g, hour: j.hour || hour }; if (j.stok) v.stok = j.stok; return finish(v);
        }
        if (j.error === 'needpin') { st.on = true; $('mws-pl').hidden = false; $('mws-p').focus(); return err('Type the 4-number PIN ' + whoNow() + ' gave you.'); }
        if (j.error === 'locked') return err('Too many wrong tries. Wait 15 minutes, or ask ' + whoNow() + '.');
        if (j.error === 'nomatch') return err('That name and PIN don\'t match for ' + hour + ' hour. Check your hour and use your name the way ' + whoNow() + ' has it.' + (j.left <= 3 ? ' (' + j.left + ' tries left)' : ''));
        err('Type your first and last name and choose your hour.');
      }, function () { $('mws-go').disabled = false; err('Couldn\'t reach the Walker Labs sheet. Check the internet and try again.'); });
    };
    $('mws-x').onclick = close;
    var o = $('mws-out'); if (o) o.onclick = function () { set(null); close(); if (done) done(null); };
    ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  /* sign-in strip for pages without the Walker Labs bar, when PINs are required */
  function strip() {
    if (window.MW_PREVIEW || /\/teacher(\/|$)/.test(location.pathname) || pinned()) return;
    state(function (c) {
      if (!c.on || pinned() || document.getElementById('mw-bar') || document.getElementById('mws-strip')) return;
      style(); var s = get(), b = document.createElement('div'); b.id = 'mws-strip'; b.className = 'mws-strip'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Student sign in');
      b.innerHTML = '<span>' + (s && s.name ? 'Sign in again with your PIN so ' + who() + ' gets your work.' : 'Sign in with your PIN so ' + who() + ' gets your work.') + '</span><button type="button">Sign in</button>';
      b.querySelector('button').onclick = function () { open(function (v) { if (v && pinned(v)) b.remove(); }); };
      document.body.insertBefore(b, document.body.firstChild);
    });
  }
  window.MWSignIn = { get: get, open: open, state: state, pinned: pinned, same: same, groups: groups };
  if (document.body) strip(); else document.addEventListener('DOMContentLoaded', strip);
})();

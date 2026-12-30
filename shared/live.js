/* Mr. Walker's live class monitor (student side).
   On any assignment page, a signed-in student's page sends a small "live" update to the teacher's Google Sheet:
   which page they are on, their progress, and every time they leave the tab or window and come back.
   The teacher watches it on the teacher page (Live view). Nothing is sent until the student has signed in with a name. */
(function () {
  if (window.__mwLive) return; window.__mwLive = true;
  var parts = location.pathname.split('/').filter(Boolean);
  var SKIP = ['teacher', 'test-center', 'admin', 'units', 'class-tools', 'progress'];
  if (!parts.length || SKIP.indexOf(parts[1]) >= 0 || (parts.length < 2 && parts[0] !== 'tests')) return;
  var isTest = parts[0] === 'tests' && (parts[1] === 'take' || parts[1] === 'benchmark');
  if (parts[0] === 'tests' && !isTest) return;
  var q = new URLSearchParams(location.search), unit = q.get('u') || '', mode = q.get('m') || '';
  var area = parts[0] === 'geography' || (isTest && /^(v-)?(us5|us8|geo6|east7)/.test(unit)) ? 'ss' : parts[0] === 'ela' || (isTest && /^(v-)?ela/.test(unit)) ? 'ela' : parts[0] === 'math' || (isTest && /^(v-)?math/.test(unit)) ? 'math' : 'sci';
  if (parts[1] === 'benchmark') area = ['ss', 'ela', 'math'].indexOf(window.MW_AREA) >= 0 ? window.MW_AREA : 'sci';
  var sid = 'live-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  var t0 = Date.now(), leaves = 0, awayMs = 0, awayAt = 0, events = [], URL_ = '', lastSent = 0, sentDone = false;

  function who() {
    var s = null; try { s = JSON.parse(localStorage.getItem('mwStudent') || 'null'); } catch (e) {}
    s = s || {};
    if (isTest) { var n = document.getElementById('name'), h = document.getElementById('hour');
      if (n && n.value.trim()) s = { name: n.value.trim(), hour: h ? h.value : s.hour, grade: s.grade }; }
    return s.name ? s : null;
  }
  function title() {
    var h = document.querySelector('header h1') || document.querySelector('h1');
    var t = ((h && h.textContent) || document.title || 'Page').trim().replace(/\s+/g, ' ');
    if (/\/worksheets\/ws\//.test(location.pathname)) t = 'WORKSHEET: ' + t;
    if (isTest) t = (mode === 'test' ? 'TEST: ' : mode === 'review' ? 'Review: ' : mode === 'sheet' ? 'Vocab sheet: ' : '') + (document.title || t).replace(/\s*·.*$/, '');
    return t.slice(0, 90);
  }
  function progress() {
    if (window.mwLiveProgress) { try { return String(window.mwLiveProgress()); } catch (e) {} }
    if (isTest) {
      var names = {}, done = 0, tot = 0;
      document.querySelectorAll('input[type=radio]').forEach(function (r) { names[r.name] = names[r.name] || r.checked; });
      for (var k in names) { tot++; if (names[k]) done++; }
      document.querySelectorAll('input[id^=fb]').forEach(function (i) { tot++; if (i.value.trim()) done++; });
      return tot ? done + ' of ' + tot + ' answered' : '';
    }
    return Math.round((Date.now() - t0) / 60000) + ' min on page';
  }
  function finished() { if (window.mwLiveDone) { try { return !!window.mwLiveDone(); } catch (e) {} } var r = document.getElementById('results'); return !!(isTest && r && !r.hidden); }
  /* "I'm stuck": the student gets in line for help; the teacher's Live monitor lists them oldest first (status help@<time>) */
  var HELP_MS = 20 * 60000, helpAt = 0;
  try { var hk = JSON.parse(sessionStorage.getItem('mwHelp') || 'null'); if (hk && hk.p === location.pathname + location.search && Date.now() - hk.at < HELP_MS) helpAt = hk.at; } catch (e) {}
  function helpOn() { if (helpAt && Date.now() - helpAt > HELP_MS) { helpAt = 0; paintHelp(); } return !!helpAt; }
  function status() { return finished() ? 'done' : helpOn() ? 'help@' + helpAt : document.visibilityState === 'hidden' || awayAt ? 'away' : 'active'; }
  function setHelp(on) { helpAt = on ? Date.now() : 0; try { if (on) sessionStorage.setItem('mwHelp', JSON.stringify({ p: location.pathname + location.search, at: helpAt })); else sessionStorage.removeItem('mwHelp'); } catch (e) {}
    events.push(stamp() + (on ? ' asked for help' : ' got unstuck')); paintHelp(); send(false); }
  var hb = null, hn = null;
  function paintHelp() {
    if (!hb) return; var s = who(), show = !!s && !finished() && !window.MW_PREVIEW;
    hb.hidden = !show; hn.hidden = !show || !helpAt;
    var tw = (s && s.tch) ? 'Your teacher' : 'Mr. Walker';
    hb.textContent = helpAt ? '✓ I figured it out' : '🙋 I\'m stuck'; hb.setAttribute('aria-pressed', helpAt ? 'true' : 'false');
    hb.className = 'mw-help' + (helpAt ? ' on' : '');
    hn.textContent = tw + ' can see you\'re in line for help. Try the next question while you wait.';
  }
  function helpUI() {
    if (hb || !document.body) return;
    if (/\/(worksheets|escape-rooms|slides|explorers|games|real-life|new|hunt)\/$/.test(location.pathname) && !isTest) return; /* list pages: nothing to get stuck on */
    var st = document.createElement('style');
    st.textContent = '.mw-help{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:2147481000;font:700 15px Lexend,system-ui,sans-serif;min-height:44px;padding:8px 18px;border-radius:999px;border:2px solid #f2b632;background:light-dark(#fff8e1,#3a2f12);color:light-dark(#3d2e00,#ffe9a8);box-shadow:0 4px 14px #0003;cursor:pointer}' +
      '.mw-help.on{background:#2f9e44;border-color:#2f9e44;color:#fff}.mw-help:focus-visible{outline:3px solid #f2b632;outline-offset:3px}' +
      '.mw-helpn{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:2147481000;max-width:min(92vw,360px);font:600 13px/1.4 Lexend,system-ui,sans-serif;text-align:center;padding:6px 12px;border-radius:12px;background:light-dark(#1d2b3a,#e6ecf6);color:light-dark(#fff,#14203a)}' +
      '@media print{.mw-help,.mw-helpn{display:none}}';
    document.head.appendChild(st);
    hb = document.createElement('button'); hb.type = 'button'; hb.onclick = function () { setHelp(!helpAt); };
    hn = document.createElement('div'); hn.className = 'mw-helpn'; hn.setAttribute('role', 'status');
    document.body.appendChild(hn); document.body.appendChild(hb); paintHelp();
    addEventListener('mwstudent', paintHelp); setInterval(paintHelp, 15000);
  }

  function stamp() { var d = new Date(); return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }); }
  function cfg(cb) { if (window.RESULTS_URL !== undefined) { URL_ = window.RESULTS_URL || ''; return cb(); }
    var s = document.createElement('script'); s.src = '/tests/shared/config.js'; s.onload = function () { URL_ = window.RESULTS_URL || ''; cb(); }; document.head.appendChild(s); }
  function send(beacon) {
    var s = who(); if (!URL_ || !s) return;
    var away = awayMs + (awayAt ? Date.now() - awayAt : 0);
    if (parts[1] === 'benchmark') area = ['ss', 'ela', 'math'].indexOf(window.MW_AREA) >= 0 ? window.MW_AREA : 'sci';
    var d = { live: 1, sid: sid, area: area, name: s.name, hour: s.hour || '', grade: s.grade || '', page: title(), path: location.pathname + location.search,
      prog: progress(), status: status(), leaves: leaves, away: Math.round(away / 1000), events: events.slice(-8).join(' · ') };
    var body = JSON.stringify(d); lastSent = Date.now();
    try { if (beacon && navigator.sendBeacon && navigator.sendBeacon(URL_, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return; } catch (e) {}
    try { fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, keepalive: true }).catch(function () {}); } catch (e) {}
  }
  function left(why) { if (awayAt || finished()) return; awayAt = Date.now(); leaves++; events.push(stamp() + ' left (' + why + ')'); send(true); }
  function back() { if (!awayAt) return; var s = Math.round((Date.now() - awayAt) / 1000); awayMs += Date.now() - awayAt; awayAt = 0; events.push(stamp() + ' back after ' + s + 's'); send(false); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') left('switched tab'); else back(); });
  /* window blur = clicked into another app or window while this tab stays visible */
  window.addEventListener('blur', function () { setTimeout(function () { if (!document.hasFocus() && document.visibilityState === 'visible' && !(document.activeElement && document.activeElement.tagName === 'IFRAME')) left('other window'); }, 400); });
  window.addEventListener('focus', back);
  addEventListener('pagehide', function () { events.push(stamp() + ' closed page'); send(true); });
  var tick = 0;
  function loop() {
    tick++;
    if (finished() && !sentDone) { sentDone = true; if (helpAt) { helpAt = 0; paintHelp(); } events.push(stamp() + ' submitted'); send(false); }
    else if (Date.now() - lastSent > (document.visibilityState === 'visible' ? 25000 : 60000)) send(false);
  }
  document.addEventListener('input', function () { if (Date.now() - lastSent > 8000) send(false); }, true);
  cfg(function () { setTimeout(function () { events.push(stamp() + ' opened'); send(false); }, 1500); setInterval(loop, 5000); });
  if (document.body) helpUI(); else document.addEventListener('DOMContentLoaded', helpUI);
  window.mwLive = { send: send, note: function (t) { events.push(stamp() + ' ' + String(t || '').slice(0, 120)); send(false); } };
})();

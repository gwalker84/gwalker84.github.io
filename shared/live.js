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
  function status() { return finished() ? 'done' : document.visibilityState === 'hidden' || awayAt ? 'away' : 'active'; }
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
    if (finished() && !sentDone) { sentDone = true; events.push(stamp() + ' submitted'); send(false); }
    else if (Date.now() - lastSent > (document.visibilityState === 'visible' ? 25000 : 60000)) send(false);
  }
  document.addEventListener('input', function () { if (Date.now() - lastSent > 8000) send(false); }, true);
  cfg(function () { setTimeout(function () { events.push(stamp() + ' opened'); send(false); }, 1500); setInterval(loop, 5000); });
  window.mwLive = { send: send };
})();

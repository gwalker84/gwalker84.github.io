/* Walker Labs game results: one row per visit in Mr. Walker's results sheet (same sheet, XP and Lab Coins as Science Dash).
   Use on a game page:
     var GS = MWGame({ name: 'Map Mystery', area: 'ss', site: 'Social Studies Lab', where: function () { return 'Round 2'; } });
     GS.answer('6.2.1', true);        // one question or challenge, right or wrong
     GS.run('Americas: 31 points');   // a finished round or game
     GS.box(document.getElementById('save'));  // "saved as ..." or a Sign in button
   Optional: notes: function () { return 'text' } adds written answers (like a lab sheet) to the row's written column.
   Loads /shared/tracker.js (sign-in bar, live monitor, results address) if the page has not. */
(function () {
  window.MW_NO_LAB_ROW = true; /* this page sends its own row */
  if (!window.__mwTracker && !document.querySelector('script[src="/shared/tracker.js"]')) {
    var s = document.createElement('script'); s.src = '/shared/tracker.js'; document.head.appendChild(s);
  }
  window.MWGame = function (o) {
    o = o || {};
    var L = { sid: 'lab-' + (o.key || 'game') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), t0: Date.now(), n: 0, c: 0, std: {}, runs: [], dirty: false, boxes: [] };
    function stu() { try { var s = window.mwStudent && window.mwStudent.get(); return s && s.name ? s : null; } catch (e) { return null; } }
    function row() {
      var s = stu(); if (!s || (!L.n && !L.runs.length)) return null;
      var m = Math.max(1, Math.round((Date.now() - L.t0) / 60000)), pct = L.n ? Math.round(100 * L.c / L.n) : '';
      var weak = Object.keys(L.std).filter(function (c) { var v = L.std[c]; return v[1] >= 2 && v[0] / v[1] < 0.7; }).slice(0, 3).map(function (c) { return c + ' (' + L.std[c][0] + '/' + L.std[c][1] + ')'; });
      var runs = L.runs.length > 2 ? L.runs.length + ' rounds, last: ' + L.runs[L.runs.length - 1] : L.runs.join(', ');
      var missed = (L.n ? L.c + ' of ' + L.n + ' right' : 'Played') + (runs ? ' · ' + runs : '') + ' · ' + m + ' min' + (weak.length ? ' · Practice: ' + weak.join(', ') : '');
      var written = [o.name + ' · ' + m + ' min', 'Rounds: ' + (L.runs.join('; ') || 'none finished yet'), 'By standard:']
        .concat(Object.keys(L.std).sort().map(function (c) { return c + ': ' + L.std[c][0] + ' of ' + L.std[c][1] + ' right'; })).join('\n');
      if (o.notes) { try { var nt = String(o.notes() || ''); if (nt) written += '\n\n' + nt; } catch (e) {} }
      return { id: 'lab:' + location.pathname.replace(/index\.html$/, ''), sid: L.sid, name: s.name, hour: s.hour, grade: s.grade, test: o.name, standards: o.site || 'Science Lab',
        mc: L.c, fib: L.n, score: pct, total: pct, bonus: '', missed: missed.slice(0, 200), written: written.slice(0, 3900), area: o.area || 'sci' };
    }
    function send(beacon) {
      var u = window.RESULTS_URL, r = row(); if (!u || !r) return; L.dirty = false;
      var body = JSON.stringify(r);
      try { if (beacon && navigator.sendBeacon && navigator.sendBeacon(u, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return; } catch (e) {}
      try { fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, keepalive: true }).catch(function () {}); } catch (e) {}
    }
    function paint() {
      var s = stu();
      L.boxes.forEach(function (d) {
        d.innerHTML = ''; d.hidden = false;
        if (!s && (document.getElementById('mw-bar') || document.getElementById('mws-strip'))) { d.hidden = true; return; } /* the sign-in bar at the top already asks */
        if (s) {
          var av = window.MW_AV && MW_AV.mine();
          if (av) { var i = document.createElement('span'); i.setAttribute('aria-hidden', 'true'); i.style.cssText = 'display:inline-block;width:26px;height:26px;border-radius:50%;overflow:hidden;vertical-align:-8px;margin-right:6px'; i.innerHTML = MW_AV.svg(av, 26); d.appendChild(i); }
          d.appendChild(document.createTextNode((av ? '' : '✅ ') + 'Your ' + o.name + ' scores are saved for Mr. Walker as ' + s.name + '.')); return;
        }
        d.appendChild(document.createTextNode('⚠ Sign in so Mr. Walker can see your scores and you earn Lab Coins. '));
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Sign in'; b.className = 'mwg-sign';
        b.onclick = function () { if (window.mwStudent) window.mwStudent.signIn(); }; d.appendChild(b);
      });
    }
    addEventListener('pagehide', function () { if (L.dirty) send(true); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && L.dirty) send(true); });
    setInterval(function () { if (L.dirty) send(false); }, 120000);
    addEventListener('mwstudent', function () { paint(); if (L.n || L.runs.length) send(false); });
    addEventListener('wlavatar', paint);
    if (!window.MW_AV && !document.querySelector('script[src^="/shared/avatar.js"]')) { var av = document.createElement('script'); av.src = '/shared/avatar.js?v=1'; av.async = true; av.onload = paint; document.head.appendChild(av); }
    window.mwLiveProgress = function () { var w = ''; try { w = o.where ? o.where() : ''; } catch (e) {} return (w ? w + ' · ' : '') + L.c + ' of ' + L.n + ' right this visit'; };
    var t = null;
    return {
      answer: function (code, ok) { try { dispatchEvent(new CustomEvent('mwgameanswer', { detail: { ok: !!ok, code: code || '' } })); } catch (e) {} L.n++; if (ok) L.c++; if (code) { var v = L.std[code] || (L.std[code] = [0, 0]); v[1]++; if (ok) v[0]++; } L.dirty = true; clearTimeout(t); t = setTimeout(function () { if (L.dirty) send(false); }, 20000); },
      run: function (txt) { L.runs.push(String(txt).slice(0, 80)); L.dirty = true; send(false); },
      box: function (el) { if (el && L.boxes.indexOf(el) < 0) L.boxes.push(el); paint(); setTimeout(paint, 1500); setTimeout(paint, 4000); },
      student: stu
    };
  };
})();

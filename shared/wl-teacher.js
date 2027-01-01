/* Walker Labs teacher top bar: the same kind of menu students have, for every teacher page.
   - Logo (back to Teacher Home), "Find a tool" search over every Teacher Home tile (/shared/teacher-tools.js),
     theme button, who is signed in with Sign out, and tabs for the tools used most.
   - It is drawn inside the page's <header class="hd">, so projector, full-screen and print views that hide the
     header hide the bar too.
   - Styles are in /shared/wl-teacher.css. Nothing here talks to the server. */
(function () {
  if (window.WLT) return;
  var D = document, W = window;
  try { if (W.top !== W.self) return; } catch (e) { return; }

  var path = location.pathname.replace(/index\.html$/, '');
  if (!/\/$/.test(path) && !/\.[a-z0-9]+$/i.test(path)) path += '/';
  var TT = '/tests/teacher/';
  var TABS = [
    ['/teacher/', 'Teacher Home', 'house'],
    [TT + 'today/', 'Today', 'layout-dashboard'],
    [TT + 'gradebook/', 'Gradebook', 'notebook-pen'],
    [TT + 'review/', 'Turned-In Work', 'clipboard-list'],
    [TT + 'overview/', 'Class Overview', 'chart-no-axes-column'],
    [TT + 'missing/', 'Missing Work', 'circle-alert'],
    [TT + 'calendar/', 'Calendar', 'calendar'],
    [TT, 'Assign & Results', 'list-checks'],
    ['/labs/', 'Student site', 'graduation-cap']
  ];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(n, s) { return W.WLIcon ? W.WLIcon(n, s) : ''; }
  function load(src, ok) { var s = D.createElement('script'); s.src = src; s.onload = ok; s.onerror = ok; D.head.appendChild(s); }

  /* ---------- tool search ---------- */
  var toolsP = null;
  function tools() {
    if (W.WLT_TOOLS) return Promise.resolve(W.WLT_TOOLS);
    if (!toolsP) toolsP = new Promise(function (ok) { load('/shared/teacher-tools.js?v=1', function () { ok(W.WLT_TOOLS || []); }); });
    return toolsP;
  }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.&]+/g, ' ').trim(); }
  function find(q, list) {
    var words = norm(q).split(' ').filter(Boolean), out = [];
    if (!words.length) return out;
    list.forEach(function (t) {
      var name = norm(t[1]), hay = name + ' ' + norm(t[2]) + ' ' + norm(t[4]) + ' ' + norm(t[5]), sc = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i].replace(/s$/, '');
        if ((' ' + name).indexOf(' ' + w) >= 0) sc += 10; else if (name.indexOf(w) >= 0) sc += 6; else if (hay.indexOf(w) >= 0) sc += 2; else return;
      }
      if (name === norm(q)) sc += 20;
      out.push({ s: sc, t: t });
    });
    out.sort(function (a, b) { return b.s - a.s || a.t[1].localeCompare(b.t[1]); });
    return out.map(function (x) { return x.t; });
  }
  function searchBox() {
    var f = D.createElement('form'); f.className = 'wlt-find'; f.setAttribute('role', 'search'); f.action = '/teacher/';
    f.innerHTML = '<label class="wlt-sr" for="wltQ">Find a teacher tool</label><span class="wlt-si" aria-hidden="true">' + ic('search', 18) + '</span>' +
      '<input id="wltQ" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="Find a tool: gradebook, sub, print…" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="wltR">' +
      '<div class="wlt-res" id="wltR" role="listbox" aria-label="Teacher tools" hidden></div><p class="wlt-sr" aria-live="polite"></p>';
    var inp = f.querySelector('input'), box = f.querySelector('.wlt-res'), live = f.querySelector('p'), cur = -1, items = [];
    function close() { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); cur = -1; }
    function mark() { [].forEach.call(box.querySelectorAll('[role=option]'), function (o, i) { o.setAttribute('aria-selected', String(i === cur)); if (i === cur) { inp.setAttribute('aria-activedescendant', o.id); o.scrollIntoView({ block: 'nearest' }); } }); }
    function run() {
      var q = inp.value.trim(); if (!q) { close(); return; }
      tools().then(function (list) {
        if (inp.value.trim() !== q) return;
        items = find(q, list).slice(0, 8); cur = -1;
        box.innerHTML = (items.length ? items.map(function (t, i) {
          return '<a role="option" id="wltR' + i + '" aria-selected="false" href="' + esc(t[3]) + '"><span class="ri" aria-hidden="true">' + esc(t[0]) + '</span><span><b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small></span></a>';
        }).join('') : '<div class="note">No tool matches “' + esc(q) + '”.</div>') +
          '<a class="all" href="/teacher/?q=' + encodeURIComponent(q) + '">' + ic('search', 16) + ' Look on Teacher Home</a>';
        box.hidden = false; inp.setAttribute('aria-expanded', 'true');
        live.textContent = items.length ? items.length + ' tools. Use the up and down arrows to choose one.' : 'No matching tools.';
      });
    }
    inp.addEventListener('input', run);
    inp.addEventListener('focus', function () { tools(); if (inp.value.trim()) run(); });
    inp.addEventListener('keydown', function (e) {
      var opts = box.querySelectorAll('[role=option]');
      if (e.key === 'ArrowDown' && !box.hidden && opts.length) { e.preventDefault(); cur = (cur + 1) % opts.length; mark(); }
      else if (e.key === 'ArrowUp' && !box.hidden && opts.length) { e.preventDefault(); cur = cur <= 0 ? opts.length - 1 : cur - 1; mark(); }
      else if (e.key === 'Escape') { close(); }
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var o = box.querySelectorAll('[role=option]'), pick = o[cur >= 0 ? cur : 0];
      location.href = pick && inp.value.trim() ? pick.getAttribute('href') : '/teacher/?q=' + encodeURIComponent(inp.value.trim());
    });
    D.addEventListener('click', function (e) { if (!f.contains(e.target)) close(); });
    f.addEventListener('focusout', function () { setTimeout(function () { if (!f.contains(D.activeElement)) close(); }, 0); });
    return f;
  }

  /* ---------- theme button (uses the student site's theme setting, wlTheme) ---------- */
  function themeBtn() {
    var b = D.createElement('button'); b.type = 'button'; b.className = 'wlt-ib'; b.id = 'wltTheme';
    function draw() {
      var m = W.WLShell ? W.WLShell.theme.get() : 'auto', lab = { auto: 'Auto', light: 'Light', dark: 'Dark' }[m] || 'Auto';
      b.innerHTML = ic(m === 'light' ? 'sun' : m === 'dark' ? 'moon' : 'sun-moon', 19) + '<span class="wlt-tl">' + lab + '</span>';
      b.setAttribute('aria-label', 'Color theme: ' + (m === 'auto' ? 'match my device' : lab) + '. Press to change.'); b.title = 'Color theme: ' + lab;
    }
    b.onclick = function () { if (W.WLShell) { W.WLShell.theme.next(); draw(); } };
    W.addEventListener('wltheme', draw);
    var n = 0; (function wait() { if (W.WLShell || n++ > 40) draw(); else setTimeout(wait, 100); })();
    draw();
    return b;
  }

  /* reading comfort button (/shared/wl-read.js: bigger text, dyslexia-friendly font, more spacing) */
  function readBtn() {
    var b = D.createElement('button'); b.type = 'button'; b.className = 'wlt-ib wlr-aa'; b.id = 'wltRead';
    b.innerHTML = '<span aria-hidden="true" style="font:700 17px/1 Lexend,system-ui,sans-serif">Aa</span><span class="wlt-tl">Reading</span>';
    b.title = 'Reading comfort: bigger text, dyslexia-friendly font, more spacing'; b.setAttribute('aria-label', b.title);
    function need(cb) { if (W.WLRead) return cb(); var s = D.querySelector('script[src^="/shared/wl-read.js"]'); if (!s) { s = D.createElement('script'); s.src = '/shared/wl-read.js?v=1'; D.head.appendChild(s); } s.addEventListener('load', cb); }
    b.onclick = function () { need(function () { W.WLRead.open(b); }); };
    need(function () { b.setAttribute('aria-pressed', String(W.WLRead.on())); });
    return b;
  }

  function current(h) {
    if (h === TT) return path === TT;
    if (h === '/teacher/') return path === '/teacher/';
    return path.indexOf(h) === 0;
  }

  function build() {
    var hd = D.querySelector('header.hd');
    if (!hd || D.getElementById('wlt')) return;
    D.documentElement.classList.add('wlt-on');

    /* header content lines up with the page body */

    var bar = D.createElement('div'); bar.className = 'wlt'; bar.id = 'wlt';
    bar.innerHTML = '<div class="wlt-in"><a class="wlt-logo" href="/teacher/" aria-label="Walker Labs Teacher Home"><img src="/shared/wl-logo.svg" alt="" width="38" height="38">' +
      '<div><b>Walker Labs</b><small>Teacher</small></div></a></div>' +
      '<nav class="wlt-tabs" aria-label="Teacher tools">' + TABS.map(function (t) {
        return '<a href="' + t[0] + '"' + (current(t[0]) ? ' aria-current="page"' : '') + '>' + ic(t[2], 17) + '<span>' + esc(t[1]) + '</span></a>';
      }).join('') + '</nav>';
    var row = bar.firstChild;
    row.appendChild(searchBox());
    row.appendChild(themeBtn());
    row.appendChild(readBtn());

    /* "Signed in as … · Sign out" moves into the bar; it shows only while the page is signed in */
    var who = D.getElementById('tt-who'), app = D.getElementById('tt-app');
    if (who && app && app.contains(who)) {
      var me = D.createElement('div'); me.className = 'wlt-me'; me.appendChild(who); row.appendChild(me);
      var sync = function () { me.hidden = !!app.hidden; };
      sync(); try { new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ['hidden'] }); } catch (e) {}
    }
    hd.insertBefore(bar, hd.firstChild);
    var cur = bar.querySelector('.wlt-tabs [aria-current]'); if (cur && cur.scrollIntoView && bar.querySelector('.wlt-tabs').scrollWidth > bar.offsetWidth) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function go() { if (W.WLIcon) build(); else load('/shared/wl-icons.js?v=1', build); if (!W.MWCAL) load('/shared/school-cal.js?v=1', function () {}); }
  /* Hall Pass: every 90 minutes, a signed-in teacher page quietly saves the last day's hall pass trips (from the Live tab)
     into the week's log, so the history is kept even on days the Hall Pass page is never opened. */
  function hallPassSync() {
    var tok = ''; try { tok = sessionStorage.getItem('mwTeacherToken') || ''; } catch (e) {}
    if (!tok || !W.RESULTS_URL || /\/tests\/teacher\/hall-pass\//.test(path)) return;
    var last = 0; try { last = +localStorage.getItem('mwHPsync') || 0; } catch (e) {}
    if (Date.now() - last < 90 * 6e4) return;
    try { localStorage.setItem('mwHPsync', String(Date.now())); } catch (e) {}
    function api(d) { d.token = tok; return fetch(W.RESULTS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(function (r) { return r.json(); }); }
    load('/shared/hall-pass.js?v=1', function () {
      var H = W.MWHP; if (!H) return;
      api({ action: 'docGet', key: 'unit:hall-pass' }).then(function (j) {
        var S = H.settings(j && j.doc); return api({ action: 'live', area: S.area, hours: 24 });
      }).then(function (j) {
        if (!j || !j.ok) return;
        var T = H.trips(j.rows), by = {};
        Object.keys(T).forEach(function (k) { var t = T[k], wk = H.weekKey(t.o); (by[wk] = by[wk] || []).push(t); });
        Object.keys(by).forEach(function (wk) {
          api({ action: 'docGet', key: wk }).then(function (g) {
            var L = g && g.doc && g.doc.t ? g.doc : { t: {} };
            if (H.merge(L, by[wk])) api({ action: 'docSave', key: wk, title: 'Hall Pass week of ' + wk.slice(8), doc: H.trim(L) });
          });
        });
      }).catch(function () {});
    });
  }
  W.WLT = { tools: tools, find: find };
  setTimeout(hallPassSync, 8000);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', go); else go();
})();

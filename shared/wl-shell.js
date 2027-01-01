/* Walker Labs shell: the parts every student page shares.
   Loaded on every page by /shared/home-button.js.
   - Light / dark / auto theme (saved on the device as wlTheme). Only pages built with dark colors are switched to dark.
   - Permanent navigation: a top bar on the main hub pages, and a Menu button beside the Home button on every other student page.
   - Search for labs, games, worksheets, tests and topics (index: /shared/search-index.js, loaded the first time someone searches).
   - Remembers the last activities a student opened (wlRecent), for "Continue learning" on the dashboard.
   Teacher pages keep their own Teacher Home button and get only the theme. */
(function () {
  if (window.WLShell) return;
  var D = document, W = window, framed = false;
  try { framed = W.top !== W.self; } catch (e) { framed = true; }

  var path = location.pathname.replace(/index\.html$/, '');
  if (!/\/$/.test(path) && !/\.[a-z0-9]+$/i.test(path)) path += '/';
  var TEACHER = /^\/(teacher|tests\/teacher|careers\/teacher|ela\/teacher|math\/teacher|geography\/teacher|virtual-labs\/teacher|parent|sub)\//;
  var isTeacher = TEACHER.test(path);
  var HUBS = ['/labs/', '/assignments/', '/labs/progress/', '/virtual-labs/', '/geography/', '/math/', '/ela/', '/careers/', '/tests/',
    '/games/', '/worksheets/', '/search/', '/virtual-labs/worksheets/', '/geography/worksheets/', '/math/worksheets/', '/ela/worksheets/',
    '/labs/books/', '/absent/', '/labs/journal/', '/labs/portfolio/', '/encyclopedia/', '/challenges/', '/labs/new/'];
  var isHub = HUBS.indexOf(path) >= 0 && !W.WL_NO_TOPNAV;

  var NAV = [['/labs/', 'Home', 'house'], ['/assignments/', 'My Assignments', 'clipboard-list'], ['/labs/progress/', 'My Progress', 'chart-no-axes-column'],
    ['/virtual-labs/', 'Science', 'flask-conical'], ['/math/', 'Math', 'calculator'], ['/geography/', 'Social Studies', 'earth'], ['/ela/', 'ELA', 'book-open'],
    ['/games/', 'Games', 'gamepad-2'], ['/worksheets/', 'Worksheets', 'file-text']];
  var MORE = [['/tests/', 'Test Center', 'list-checks'], ['/careers/', 'Careers', 'briefcase'], ['/play/', 'Live Quiz', 'play'], ['/challenges/', 'Challenges', 'trophy'], ['/labs/new/', "What's new", 'sparkles'], ['/encyclopedia/', 'Science Encyclopedia', 'book-open'], ['/labs/journal/', 'My Learning Journal', 'notebook-pen'], ['/labs/portfolio/', 'My Portfolio', 'star'], ['/labs/books/', 'Class Books', 'library'], ['/absent/', 'I Was Absent', 'calendar'], ['/labs/hall-pass/', 'Hall Pass', 'timer']];
  var AREA = { sci: 'Science', ss: 'Social Studies', math: 'Math', ela: 'ELA', car: 'Careers', test: 'Test Center', typ: 'Typing' };
  var TYPEICON = { Page: 'layout-dashboard', Game: 'gamepad-2', Lab: 'flask-conical', Explorer: 'flask-conical', 'Escape room': 'target', Worksheet: 'file-text', Worksheets: 'file-text',
    'Unit test': 'circle-check', Review: 'rotate-ccw', 'Vocab sheet': 'notebook-pen', 'Vocab test': 'notebook-pen', Vocab: 'notebook-pen', Slides: 'monitor' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function ic(n, s) { return W.WLIcon ? W.WLIcon(n, s) : ''; }
  function student() { return ls('mwStudent'); }

  /* ---------- theme ---------- */
  var MODES = ['auto', 'light', 'dark'];
  function themeGet() { var t = ls('wlTheme'); return MODES.indexOf(t) >= 0 ? t : 'auto'; }
  function pageHasDark() {
    var h = D.documentElement, had = h.getAttribute('data-wl-theme'); if (had) h.removeAttribute('data-wl-theme');
    var cs = ''; try { cs = getComputedStyle(h).colorScheme || ''; if (!/dark/.test(cs) && D.body) cs += ' ' + (getComputedStyle(D.body).colorScheme || ''); } catch (e) {}
    if (had) h.setAttribute('data-wl-theme', had);
    return /dark/.test(cs);
  }
  function themeApply() {
    var m = themeGet(), h = D.documentElement;
    if (m === 'auto') h.removeAttribute('data-wl-theme');
    else if (m === 'light' || pageHasDark()) h.setAttribute('data-wl-theme', m);
    else h.removeAttribute('data-wl-theme'); /* this page only has light colors */
    var lab = { auto: 'Match my device', light: 'Light', dark: 'Dark' }[m];
    [].forEach.call(D.querySelectorAll('[data-wln-theme]'), function (b) {
      b.innerHTML = ic(m === 'auto' ? 'sun-moon' : m === 'light' ? 'sun' : 'moon', 20) + '<span class="wln-tl">' + (m === 'auto' ? 'Auto' : lab) + '</span>';
      b.setAttribute('aria-label', 'Color theme: ' + lab + '. Press to change.'); b.title = 'Color theme: ' + lab;
    });
    [].forEach.call(D.querySelectorAll('[data-wln-mode]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-wln-mode') === m)); });
  }
  function themeSet(m) { ls('wlTheme', m === 'auto' ? null : m); themeApply(); try { W.dispatchEvent(new Event('wltheme')); } catch (e) {} }
  function themeNext() { themeSet(MODES[(MODES.indexOf(themeGet()) + 1) % 3]); }
  var tcss = D.createElement('style'); tcss.id = 'wl-theme-css';
  tcss.textContent = 'html[data-wl-theme="light"]{color-scheme:light !important}html[data-wl-theme="dark"]{color-scheme:dark !important}';
  (D.head || D.documentElement).appendChild(tcss);
  themeApply();
  addEventListener('storage', function (e) { if (e.key === 'wlTheme') themeApply(); });

  /* ---------- recent activities ---------- */
  function cleanTitle(t) { return String(t || '').replace(/\s+/g, ' ').replace(/^Walker Labs:\s*/i, '').replace(/\s*[|·—–]\s*(Mr\.? Walker'?s?.*|Walker Labs.*)$/i, '').replace(/^[^\p{L}\p{N}]+/u, '').trim().slice(0, 70); }
  function recentGet() { var r = ls('wlRecent'); return Array.isArray(r) ? r : []; }
  function recordVisit(n) {
    if (framed || isTeacher || isHub || path === '/' || /^\/(search|hidden-treasure-demo)\//.test(path)) return;
    var h1 = D.querySelector('header h1, main h1, h1');
    var t = cleanTitle((h1 && h1.textContent.length > 3 && h1.textContent.length < 90 ? h1.textContent : '') || D.title);
    if (!t || /^loading/i.test(t)) { if ((n || 0) < 3) setTimeout(function () { recordVisit((n || 0) + 1); }, 2500); return; }
    var href = path + location.search, a = /^\/geography/.test(path) ? 'ss' : /^\/math/.test(path) ? 'math' : /^\/ela/.test(path) ? 'ela' : /^\/careers/.test(path) ? 'car' : /^\/typing/.test(path) ? 'typ' : /^\/tests/.test(path) ? 'test' : 'sci';
    var r = recentGet().filter(function (x) { return x && x.h !== href; });
    r.unshift({ h: href, t: t, a: a, at: Date.now() });
    ls('wlRecent', r.slice(0, 12));
  }

  /* ---------- search ---------- */
  var idxP = null;
  function loadIndex() {
    if (W.WL_SEARCH) return Promise.resolve(W.WL_SEARCH);
    if (idxP) return idxP;
    idxP = new Promise(function (ok, no) { var s = D.createElement('script'); s.src = '/shared/search-index.js?v=2'; s.onload = function () { ok(W.WL_SEARCH || []); }; s.onerror = function () { idxP = null; no(new Error('index')); }; D.head.appendChild(s); });
    return idxP;
  }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.]+/g, ' ').trim(); }
  var TYPEBOOST = { Page: 9, Game: 7, Lab: 5, Explorer: 4, 'Escape room': 3, 'Unit test': 2, Vocab: 2, Worksheets: 2, Review: 1, 'Vocab test': 1, 'Vocab sheet': 0, Worksheet: 0, Slides: -1 };
  var SYN = { fraction: 'fractions', ecosystem: 'ecosystems food web', weather: 'weather climate', map: 'maps geography', atom: 'atoms', cell: 'cells', wave: 'waves', planet: 'planets solar space', space: 'solar planets moon', energy: 'energy', force: 'forces motion' };
  function search(q, limit, opts) {
    return loadIndex().then(function (list) {
      var words = norm(q).split(' ').filter(Boolean); if (!words.length) return [];
      opts = opts || {}; var me = student(), g = me && me.grade ? String(me.grade) : '', out = [];
      for (var i = 0; i < list.length; i++) {
        var it = list[i], t = norm(it[0]), tw = t.split(' '), hay = t + ' ' + norm(it[2]) + ' ' + norm(AREA[it[3]] || '') + ' ' + (it[4] ? 'grade ' + it[4] + ' ' + it[4] + 'th' : '') + ' ' + norm(it[5] || '') + ' ' + norm(it[1].replace(/[\/?=&-]/g, ' '));
        if (opts.type && it[2] !== opts.type && !(opts.type === 'Worksheet' && it[2] === 'Worksheets')) continue;
        if (opts.area && it[3] !== opts.area) continue;
        if (opts.grade && String(it[4] || '') !== String(opts.grade)) continue;
        var sc = 0, okAll = true;
        for (var j = 0; j < words.length; j++) {
          var w = words[j], wS = w.replace(/s$/, ''), s = 0;
          if (tw.indexOf(w) >= 0) s = 14; else if (tw.some(function (x) { return x.indexOf(wS) === 0; })) s = 10;
          else if (t.indexOf(wS) >= 0) s = 6; else if ((' ' + hay).indexOf(' ' + wS) >= 0) s = 3; else if (hay.indexOf(wS) >= 0) s = 1;
          else if (SYN[wS] && SYN[wS].split(' ').some(function (y) { return hay.indexOf(y) >= 0; })) s = 2;
          if (!s) { okAll = false; break; } sc += s;
        }
        if (!okAll) continue;
        sc += TYPEBOOST[it[2]] || 0; if (t === norm(q)) sc += 20; if (g && String(it[4]) === g) sc += 3; sc -= Math.min(t.length, 80) / 40;
        out.push({ s: sc, t: it[0], h: it[1], y: it[2], a: it[3], g: it[4] || '', x: it[5] || '' });
      }
      out.sort(function (a, b) { return b.s - a.s || a.t.localeCompare(b.t, undefined, { numeric: true }); });
      return limit ? out.slice(0, limit) : out;
    });
  }
  function metaLine(r) { return [r.y === 'Page' ? 'Page' : r.y, AREA[r.a], r.g ? r.g + 'th grade' : ''].filter(Boolean).join(' · '); }
  var sid = 0;
  /* a search box with a results list; used in the top bar and the menu */
  function searchBox(place) {
    var id = 'wlnQ' + (++sid), lid = id + 'L';
    var f = D.createElement('form'); f.className = 'wln-search'; f.setAttribute('role', 'search'); f.action = '/search/';
    f.innerHTML = '<label class="wln-sr" for="' + id + '">Search Walker Labs</label><span class="wln-si">' + ic('search', 18) + '</span>' +
      '<input id="' + id + '" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="Search labs, games, worksheets, and topics…" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="' + lid + '">' +
      '<div class="wln-res" id="' + lid + '" role="listbox" aria-label="Search results" hidden></div><p class="wln-sr" aria-live="polite"></p>';
    var inp = f.querySelector('input'), box = f.querySelector('.wln-res'), live = f.querySelector('p'), cur = -1, items = [], tok = 0, timer = null;
    function close() { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); cur = -1; }
    function mark() { [].forEach.call(box.querySelectorAll('[role=option]'), function (o, i) { o.setAttribute('aria-selected', String(i === cur)); if (i === cur) { inp.setAttribute('aria-activedescendant', o.id); o.scrollIntoView({ block: 'nearest' }); } }); }
    function run() {
      var q = inp.value.trim(), my = ++tok; if (q.length < 2) { close(); return; }
      box.hidden = false; inp.setAttribute('aria-expanded', 'true'); box.innerHTML = '<div class="wln-note">Searching…</div>';
      search(q, 8).then(function (rs) {
        if (my !== tok) return; items = rs; cur = -1;
        box.innerHTML = (rs.length ? rs.map(function (r, i) {
          return '<a role="option" id="' + lid + i + '" aria-selected="false" href="' + esc(r.h) + '"><span class="wln-ri">' + ic(TYPEICON[r.y] || 'sparkles', 18) + '</span><span><b>' + esc(r.t) + '</b><small>' + esc(metaLine(r)) + '</small></span></a>';
        }).join('') : '<div class="wln-note">No matches for “' + esc(q) + '”. Try a topic like ecosystems, fractions, weather, or maps.</div>') +
          '<a class="wln-all" href="/search/?q=' + encodeURIComponent(q) + '">' + ic('search', 16) + ' See all results for “' + esc(q) + '”</a>';
        live.textContent = rs.length ? rs.length + ' results. Use the up and down arrows to choose one.' : 'No matches.';
      }, function () { if (my === tok) box.innerHTML = '<div class="wln-note">Search couldn\'t load. Check the internet and try again.</div>'; });
    }
    inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
    inp.addEventListener('focus', function () { loadIndex().catch(function () {}); if (inp.value.trim().length >= 2) run(); });
    inp.addEventListener('keydown', function (e) {
      var n = box.querySelectorAll('[role=option]').length;
      if (e.key === 'ArrowDown' && n) { e.preventDefault(); cur = (cur + 1) % n; mark(); }
      else if (e.key === 'ArrowUp' && n) { e.preventDefault(); cur = (cur - 1 + n) % n; mark(); }
      else if (e.key === 'Enter' && cur >= 0 && items[cur]) { e.preventDefault(); location.href = items[cur].h; }
      else if (e.key === 'Escape') { if (!box.hidden) { e.stopPropagation(); close(); } }
    });
    f.addEventListener('focusout', function () { setTimeout(function () { if (!f.contains(D.activeElement)) close(); }, 120); });
    f.addEventListener('submit', function (e) { if (inp.value.trim().length < 1) e.preventDefault(); });
    return f;
  }

  /* ---------- styles for the bar, menu and dock ---------- */
  var CSS =
    '.wln,.wln *,.wln-ov,.wln-ov *{box-sizing:border-box}' +
    '.wln{--n-bg:light-dark(#ffffff,#111b31);--n-ink:light-dark(#14203a,#e8eefc);--n-mut:light-dark(#526078,#a6b3cf);--n-line:light-dark(#dbe2ee,#2b3a5c);--n-hov:light-dark(#eef3fd,#1d2b4b);--n-pri:light-dark(#2f6fde,#7aa5f5);' +
    'margin:0;padding:0;text-align:left;width:auto;max-width:none;position:sticky;top:0;z-index:2147470000;background:var(--n-bg);color:var(--n-ink);border-bottom:1px solid var(--n-line);font:15px/1.4 Lexend,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 2px 10px rgba(16,24,48,.06)}' +
    '.wln-in{max-width:1180px;margin:0 auto;display:flex;align-items:center;gap:14px;padding:10px max(3vw,14px) 6px}' +
    '.wln a{color:inherit;text-decoration:none}' +
    '.wln-logo{display:flex;align-items:center;gap:10px;flex:none;border-radius:12px}.wln-logo img{width:38px;height:38px;display:block}' +
    '.wln-logo b{display:block;font:700 20px/1.05 Fredoka,Lexend,sans-serif;letter-spacing:.01em}.wln-logo small{display:block;color:var(--n-mut);font-size:11.5px;letter-spacing:.04em}' +
    '.wln-search{position:relative;flex:1;max-width:560px;margin-left:auto}' +
    '.wln-search input{width:100%;min-height:44px;padding:8px 14px 8px 40px;border-radius:999px;border:2px solid var(--n-line);background:light-dark(#f3f5fa,#0c1426);color:var(--n-ink);font:15px Lexend,system-ui,sans-serif;-webkit-appearance:none;appearance:none}' +
    '.wln-search input:focus{border-color:var(--n-pri);outline:none;box-shadow:0 0 0 3px light-dark(#cfe0ff,#24427a)}' +
    '.wln-si{position:absolute;left:14px;top:12px;color:var(--n-mut);display:flex;pointer-events:none}' +
    '.wln-res{position:absolute;left:0;right:0;top:calc(100% + 6px);background:var(--n-bg);border:1px solid var(--n-line);border-radius:16px;box-shadow:0 16px 40px rgba(10,20,40,.22);padding:6px;max-height:min(70vh,520px);overflow:auto;z-index:5}' +
    '.wln-res a{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:12px}.wln-res a:hover,.wln-res a[aria-selected=true]{background:var(--n-hov)}' +
    '.wln-res b{display:block;font-weight:600;font-size:15px}.wln-res small{display:block;color:var(--n-mut);font-size:13px}' +
    '.wln-ri{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:light-dark(#e6efff,#1c2f57);color:var(--n-pri)}' +
    '.wln-res .wln-all{justify-content:center;color:var(--n-pri);font-weight:600;font-size:14px;border-top:1px solid var(--n-line);border-radius:0 0 12px 12px;margin-top:4px}' +
    '.wln-note{padding:12px;color:var(--n-mut);font-size:14px}' +
    '.wln-ib{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:44px;min-width:44px;justify-content:center;padding:6px 12px;border-radius:999px;border:2px solid var(--n-line);background:transparent;color:var(--n-ink);font:600 14px Lexend,system-ui,sans-serif;cursor:pointer}' +
    '.wln-ib:hover{background:var(--n-hov)}' +
    '.wln-menu{display:none}' +
    '.wln-tabs{max-width:1180px;margin:0 auto;display:flex;gap:2px;padding:0 max(3vw,14px);overflow-x:auto;scrollbar-width:none}.wln-tabs::-webkit-scrollbar{display:none}' +
    '.wln-tabs a{flex:none;display:flex;align-items:center;gap:7px;padding:9px 12px 11px;border-bottom:3px solid transparent;color:var(--n-mut);font-weight:600;white-space:nowrap}' +
    '.wln-tabs a:hover{color:var(--n-ink);background:var(--n-hov);border-radius:10px 10px 0 0}' +
    '.wln-tabs a[aria-current=page]{color:var(--n-pri);border-bottom-color:var(--n-pri)}' +
    '.wln :focus-visible,.wln-ov :focus-visible,#wlDock :focus-visible{outline:3px solid #f2b632;outline-offset:2px}' +
    '.wln-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}' +
    '.wl-ic{display:block;flex:none}' +
    '@media (max-width:900px){.wln-logo small{display:none}.wln-tl{display:none}}' +
    '@media (max-width:760px){.wln{position:relative}.wln-in{flex-wrap:wrap;gap:10px;padding:10px 14px}.wln-search{order:3;flex-basis:100%;max-width:none;margin:0}.wln-menu{display:inline-flex;margin-left:auto}.wln-tabs{display:none}}' +
    /* menu drawer */
    '.wln-ov{--n-bg:light-dark(#ffffff,#111b31);--n-ink:light-dark(#14203a,#e8eefc);--n-mut:light-dark(#526078,#a6b3cf);--n-line:light-dark(#dbe2ee,#2b3a5c);--n-hov:light-dark(#eef3fd,#1d2b4b);--n-pri:light-dark(#2f6fde,#7aa5f5);' +
    'position:fixed;inset:0;z-index:2147481000;background:rgba(8,14,30,.45);display:flex;font:15px/1.4 Lexend,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.wln-ov[hidden]{display:none}' +
    '.wln-dr{width:min(380px,100%);height:100%;background:var(--n-bg);color:var(--n-ink);display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;box-shadow:8px 0 40px rgba(0,0,0,.3);animation:wlnIn .2s ease}' +
    '@keyframes wlnIn{from{transform:translateX(-24px);opacity:.4}to{transform:none;opacity:1}}' +
    '.wln-dr>*{flex:none}.wln-dr nav{display:block;margin:0;overflow:visible}.wln-dr a{color:inherit;text-decoration:none}' +
    '.wln-dh{display:flex;align-items:center;justify-content:space-between;gap:10px}' +
    '.wln-dr .wln-search{max-width:none;margin:0;flex:none}' +
    '.wln-dl{display:grid;gap:2px;margin:0;padding:0;list-style:none}' +
    '.wln-dl a{display:flex;align-items:center;gap:12px;min-height:46px;padding:8px 12px;border-radius:12px;font-weight:600}.wln-dl a:hover{background:var(--n-hov)}' +
    '.wln-dl a[aria-current=page]{background:light-dark(#e6efff,#1c2f57);color:var(--n-pri)}' +
    '.wln-dl span.ic{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:light-dark(#eef1f6,#222e48);color:var(--n-pri)}' +
    '.wln-dt{margin:6px 12px 0;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--n-mut)}' +
    '.wln-modes{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}' +
    '.wln-modes button{min-height:44px;border-radius:12px;border:2px solid var(--n-line);background:transparent;color:var(--n-ink);font:600 14px Lexend,system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}' +
    '.wln-modes button[aria-pressed=true]{border-color:var(--n-pri);background:light-dark(#e6efff,#1c2f57);color:var(--n-pri)}' +
    '.wln-who{font-size:14px;color:var(--n-mut);padding:0 4px;margin:0}' +
    '.wln-me{display:flex;align-items:center;gap:8px}.wln-me [data-wln-av]:empty{display:none}' +
    '.wln-link{border:0;background:none;padding:2px 0;color:var(--n-pri);font:600 14px Lexend,system-ui,sans-serif;cursor:pointer;text-decoration:underline;min-height:32px}' +
    '#wlDock .wl-ic{width:17px;height:17px}' +
    'body:has(#wlNav) #wlDock{display:none}' +
    '@media print{.wln,.wln-ov,#wlDock{display:none !important}}' +
    '@media (prefers-reduced-motion:reduce){.wln-dr{animation:none}}';
  function addCSS() { if (D.getElementById('wln-css')) return; var s = D.createElement('style'); s.id = 'wln-css'; s.textContent = CSS; D.head.appendChild(s); }

  function active(h) {
    if (/\/worksheets\//.test(path) && h === '/worksheets/') return true;
    if (/\/worksheets\//.test(path)) return false;
    if (h === '/labs/') return path === '/labs/';
    if (h === '/labs/progress/') return path.indexOf('/labs/progress/') === 0;
    if (h === '/games/') return path === '/games/';
    return path.indexOf(h) === 0;
  }
  function linkList(arr) { return arr.map(function (n) { return '<li><a href="' + n[0] + '"' + (active(n[0]) ? ' aria-current="page"' : '') + '><span class="ic">' + ic(n[2], 18) + '</span>' + n[1] + '</a></li>'; }).join(''); }

  /* ---------- avatar (/shared/avatar.js) and reading comfort (/shared/wl-read.js) in the menu ---------- */
  function needScript(glob, src, cb) {
    if (W[glob]) return cb();
    var sc = D.querySelector('script[src^="' + src.split('?')[0] + '"]');
    if (!sc) { sc = D.createElement('script'); sc.src = src; D.head.appendChild(sc); }
    var n = 0; (function wait() { if (W[glob]) return cb(); if (n++ < 60) setTimeout(wait, 100); })();
  }
  function needAv(cb) { needScript('MW_AV', '/shared/avatar.js?v=1', cb); }
  function menuExtras() {
    if (!ov) return;
    var r = ov.querySelector('[data-wln-read]');
    if (r && !r.firstChild) needScript('WLRead', '/shared/wl-read.js?v=1', function () { if (!r.firstChild) r.appendChild(W.WLRead.controls()); });
    var a = ov.querySelector('[data-wln-av]');
    if (a) needAv(function () {
      if (!a.firstChild) a.appendChild(W.MW_AV.chip(48));
      var ed = ov.querySelector('[data-wln-avedit]'); if (ed) ed.textContent = W.MW_AV.mine() ? 'Change my avatar' : 'Make my avatar';
    });
  }

  /* ---------- menu drawer ---------- */
  var ov = null, opener = null;
  function openMenu(btn) {
    addCSS(); opener = btn || D.activeElement;
    if (!ov) {
      ov = D.createElement('div'); ov.className = 'wln-ov'; ov.hidden = true;
      var s = student();
      ov.innerHTML = '<aside class="wln-dr" role="dialog" aria-modal="true" aria-label="Walker Labs menu">' +
        '<div class="wln-dh"><a class="wln-logo" href="/labs/"><img src="/shared/wl-logo.svg" alt="" width="38" height="38" style="width:38px;height:38px"><span><b>Walker Labs</b><small>Explore. Experiment. Discover.</small></span></a>' +
        '<button type="button" class="wln-ib" data-wln-close aria-label="Close menu">' + ic('x', 20) + '</button></div>' +
        '<div data-wln-sbox></div>' +
        (s && s.name ? '<div class="wln-me"><span data-wln-av></span><p class="wln-who">Signed in as <b>' + esc(s.name) + '</b> · ' + esc(s.hour) + ' hour<br><button type="button" class="wln-link" data-wln-avedit>Make my avatar</button></p></div>' : '') +
        '<nav aria-label="Walker Labs"><ul class="wln-dl">' + linkList(NAV) + '</ul><p class="wln-dt">More</p><ul class="wln-dl">' + linkList(MORE) + '</ul></nav>' +
        '<div data-wln-app></div>' +
        '<div><p class="wln-dt" id="wlnTm">Color theme</p><div class="wln-modes" role="group" aria-labelledby="wlnTm">' +
        '<button type="button" data-wln-mode="auto">' + ic('sun-moon', 16) + 'Auto</button><button type="button" data-wln-mode="light">' + ic('sun', 16) + 'Light</button><button type="button" data-wln-mode="dark">' + ic('moon', 16) + 'Dark</button></div></div>' +
        '<div><p class="wln-dt">Reading comfort</p><div data-wln-read></div></div>' +
        '</aside>';
      ov.querySelector('[data-wln-sbox]').appendChild(searchBox());
      try { if (W.WLApp && !W.WLApp.installed()) ov.querySelector('[data-wln-app]').appendChild(W.WLApp.menuButton()); } catch (e) {}
      D.body.appendChild(ov);
      ov.addEventListener('click', function (e) {
        if (e.target === ov || e.target.closest('[data-wln-close]')) return closeMenu();
        if (e.target.closest('[data-wln-avedit]')) { needAv(function () { closeMenu(); W.MW_AV.open(); }); return; }
        var m = e.target.closest('[data-wln-mode]'); if (m) themeSet(m.getAttribute('data-wln-mode'));
      });
      ov.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
        if (e.key !== 'Tab') return;
        var f = [].filter.call(ov.querySelectorAll('a[href],button,input'), function (x) { return x.offsetParent !== null; }); if (!f.length) return;
        if (e.shiftKey && D.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && D.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      });
    }
    themeApply(); menuExtras(); ov.hidden = false; D.documentElement.style.overflow = 'hidden';
    [].forEach.call(D.querySelectorAll('[data-wln-open]'), function (b) { b.setAttribute('aria-expanded', 'true'); });
    setTimeout(function () { var i = ov.querySelector('input'); if (i && matchMedia('(min-width:600px)').matches) i.focus(); else ov.querySelector('[data-wln-close]').focus(); }, 30);
  }
  function closeMenu() {
    if (!ov || ov.hidden) return; ov.hidden = true; D.documentElement.style.overflow = '';
    [].forEach.call(D.querySelectorAll('[data-wln-open]'), function (b) { b.setAttribute('aria-expanded', 'false'); });
    try { if (opener && opener.focus) opener.focus(); } catch (e) {}
  }

  /* ---------- top bar on hub pages ---------- */
  function topBar() {
    if (D.getElementById('wlNav')) return;
    addCSS();
    var h = D.createElement('div'); h.id = 'wlNav'; h.className = 'wln';
    h.innerHTML = '<a class="wln-sr" href="#wlMain" data-wln-skip>Skip to main content</a><div class="wln-in"><a class="wln-logo" href="/labs/" aria-label="Walker Labs home"><img src="/shared/wl-logo.svg" alt="" width="38" height="38"><span><b>Walker Labs</b><small>Explore. Experiment. Discover.</small></span></a>' +
      '<span data-wln-sbox style="display:contents"></span>' +
      '<button type="button" class="wln-ib" data-wln-theme></button><span data-wln-aa style="display:contents"></span>' +
      '<button type="button" class="wln-ib wln-menu" data-wln-open aria-expanded="false" aria-haspopup="dialog">' + ic('menu', 20) + '<span>Menu</span></button></div>' +
      '<nav class="wln-tabs" aria-label="Walker Labs">' + NAV.map(function (n) { return '<a href="' + n[0] + '"' + (active(n[0]) ? ' aria-current="page"' : '') + '>' + ic(n[2], 17) + n[1] + '</a>'; }).join('') + '</nav>';
    h.querySelector('[data-wln-sbox]').replaceWith(searchBox());
    needScript('WLRead', '/shared/wl-read.js?v=1', function () { var sp = h.querySelector('[data-wln-aa]'); if (sp) sp.replaceWith(W.WLRead.button('wln-ib')); });
    D.body.insertBefore(h, D.body.firstChild);
    /* skip link target: the page's <main>, or the first thing after the bars */
    var m = D.querySelector('main'), sk = h.querySelector('[data-wln-skip]');
    if (m) { if (!m.id) m.id = 'wlMain'; sk.href = '#' + m.id; if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1'); } else sk.remove();
    var sk2 = h.querySelector('[data-wln-skip]'); if (sk2) { sk2.addEventListener('focus', function () { sk2.className = ''; sk2.style.cssText = 'position:absolute;left:12px;top:8px;z-index:9;background:#f2b632;color:#231a00;padding:8px 14px;border-radius:10px;font-weight:700'; }); sk2.addEventListener('blur', function () { sk2.className = 'wln-sr'; sk2.style.cssText = ''; }); }
    h.addEventListener('click', function (e) { if (e.target.closest('[data-wln-theme]')) themeNext(); var o = e.target.closest('[data-wln-open]'); if (o) openMenu(o); });
    themeApply();
    /* keep the bar on top when a sign-in strip is added later */
    try { new MutationObserver(function () { if (D.body.firstChild !== h && D.body.firstElementChild !== h) D.body.insertBefore(h, D.body.firstChild); }).observe(D.body, { childList: true }); } catch (e) {}
    /* "/" jumps to search */
    D.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return; var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      var i = h.querySelector('input'); if (i && i.offsetParent) { e.preventDefault(); i.focus(); }
    });
  }

  /* ---------- Menu button next to Home on activity pages ---------- */
  function dockMenu() {
    var dock = D.getElementById('wlDock'); if (!W.WLIcon || !dock || dock.querySelector('[data-wln-open]')) return;
    addCSS();
    var b = D.createElement('button'); b.type = 'button'; b.setAttribute('data-wln-open', ''); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
    b.title = 'Menu: search and go anywhere in Walker Labs'; b.setAttribute('aria-label', 'Menu: search and go anywhere in Walker Labs');
    b.innerHTML = ic('menu', 17) + '<b>Menu</b>';
    b.addEventListener('click', function () { openMenu(b); });
    dock.appendChild(b);
  }

  function favicon() {
    if (D.querySelector('link[rel~="icon"]')) return;
    var l = D.createElement('link'); l.rel = 'icon'; l.type = 'image/svg+xml'; l.href = '/shared/wl-logo.svg'; D.head.appendChild(l);
  }

  function start() {
    themeApply(); recordVisit();
    if (framed) return;
    favicon();
    if (isTeacher) return;
    if (isHub) topBar(); else dockMenu();
  }

  W.WLShell = { search: search, loadIndex: loadIndex, recent: recentGet, theme: { get: themeGet, set: themeSet, next: themeNext }, openMenu: openMenu, nav: NAV, more: MORE, area: AREA, typeIcon: TYPEICON, isHub: isHub, dock: dockMenu };

  function needIcons(cb) {
    if (W.WLIcon) return cb();
    var s = D.createElement('script'); s.src = '/shared/wl-icons.js?v=1'; s.onload = cb; s.onerror = cb; D.head.appendChild(s);
  }
  needIcons(function () { if (D.body) start(); else D.addEventListener('DOMContentLoaded', start); });
})();

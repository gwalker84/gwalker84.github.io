/* Walker Labs home button.
   Adds a small dock to the bottom-left corner of every page: a "Home" button (and, on student pages, a "Menu" button
   added by /shared/wl-shell.js for search and navigation).
   Student pages go back to the dashboard (/labs/). Teacher pages go back to Teacher Home (/teacher/).
   The dock is skipped on the home pages themselves, inside frames, and when printing.
   Also loads /shared/wl-shell.js (theme, top bar on hub pages, menu, search) on every page. */
(function () {
  if (window.__wlHomeButton) return;
  window.__wlHomeButton = true;

  /* reading comfort (bigger text, dyslexia-friendly font, more spacing; saved on the device): set it right away, then load /shared/wl-read.js */
  try {
    var rv = JSON.parse(localStorage.getItem('wlRead') || 'null'), hc = document.documentElement.classList;
    if (rv) { if (rv.size === 1) hc.add('wlr-s1'); if (rv.size === 2) hc.add('wlr-s2'); if (rv.font === 1) hc.add('wlr-dys'); if (rv.space) hc.add('wlr-sp'); }
    if (!window.WLRead && !document.querySelector('script[src^="/shared/wl-read.js"]')) {
      var rd = document.createElement('script'); rd.src = '/shared/wl-read.js?v=1'; rd.async = true; (document.head || document.documentElement).appendChild(rd);
    }
  } catch (e) {}

  /* the shared shell: theme, navigation and search */
  try {
    if (!window.WLShell && !document.querySelector('script[src^="/shared/wl-shell.js"]')) {
      var sh = document.createElement('script'); sh.src = '/shared/wl-shell.js?v=10'; sh.async = true;
      (document.head || document.documentElement).appendChild(sh);
    }
  } catch (e) {}

  try { if (window.top !== window.self) return; } catch (e) { return; }

  /* Walker Labs as an app: manifest, offline page and the Install button */
  try {
    if (!window.WLApp && !document.querySelector('script[src^="/shared/wl-app.js"]')) {
      var ap = document.createElement('script'); ap.src = '/shared/wl-app.js?v=1'; ap.async = true; (document.head || document.documentElement).appendChild(ap);
    }
  } catch (e) {}

  var path = location.pathname.replace(/index\.html$/, '');
  if (!/\/$/.test(path) && !/\.[a-z0-9]+$/i.test(path)) path += '/';

  /* lab guide on labs and explorers (the kit checks /shared/lab-info.js and shows only on listed labs) */
  try {
    if (/^\/(virtual-labs|explorers|geography|math|ela|cells-to-traits|body-systems-genetics|sun-and-stars|sun-moon-earth)\/([^/]+\/)?$/.test(path) && !/\/teacher\//.test(path) && !document.querySelector('script[src^="/shared/wl-lab-kit.js"]')) {
      var lk = document.createElement('script'); lk.src = '/shared/wl-lab-kit.js?v=5'; lk.async = true; (document.head || document.documentElement).appendChild(lk);
    }
  } catch (e) {}

  /* worksheet helpers: progress and saved bar, review before turning in, read each question aloud */
  try {
    if (/^\/((virtual-labs|geography|math|ela)\/worksheets|careers\/lessons)\/ws\/$/.test(path) && !document.querySelector('script[src^="/shared/wl-sheet-kit.js"]')) {
      var wk = document.createElement('script'); wk.src = '/shared/wl-sheet-kit.js?v=2'; wk.async = true; (document.head || document.documentElement).appendChild(wk);
    }
  } catch (e) {}

  var isTeacher = /^\/(teacher|tests\/teacher|careers\/teacher|ela\/teacher|math\/teacher|geography\/teacher|virtual-labs\/teacher)\//.test(path);
  var href = isTeacher ? '/teacher/' : '/labs/';
  var label = isTeacher ? 'Teacher Home' : 'Home';
  var title = isTeacher ? 'Back to Teacher Home' : 'Back to your Walker Labs dashboard';

  if (path === href || path === '/') return;
  /* teacher pages with the teacher top bar (/shared/wl-teacher.js) already have Teacher Home at the top */
  if (isTeacher && (window.WLT || document.querySelector('script[src^="/shared/wl-teacher.js"]'))) return;

  function add() {
    if (document.getElementById('wlDock')) return;
    var css = document.createElement('style');
    css.textContent =
      '#wlDock{position:fixed;left:12px;bottom:12px;z-index:2147480000;display:flex;gap:6px;font:700 14px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
      '#wlDock>a,#wlDock>button{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;min-height:36px;border-radius:999px;border:0;background:#2f6fde;color:#fff !important;' +
      'text-decoration:none !important;font:inherit;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.25);opacity:.9;transition:opacity .15s,transform .15s}' +
      '#wlDock>a:hover,#wlDock>a:focus,#wlDock>button:hover,#wlDock>button:focus{opacity:1;transform:translateY(-1px);outline:none}' +
      '#wlDock>a:focus-visible,#wlDock>button:focus-visible{box-shadow:0 0 0 3px #fff,0 0 0 5px #2f6fde}' +
      '#wlDock span{font-size:16px}' +
      'body:has(.accNote) #wlDock{bottom:58px}' +
      'body:has(#mw-preview) #wlDock{bottom:60px}' +
      'body:has(.accNote):has(#mw-preview) #wlDock{bottom:106px}' +
      'body:has(#bar.bar:not([hidden])) #wlDock{bottom:74px}' +
      '@media (max-width:520px){#wlDock>a,#wlDock>button{padding:8px 10px}#wlDock b{display:none}}' +
      '@media print{#wlDock{display:none !important}}' +
      ':fullscreen #wlDock{display:none}' +
      '@media (prefers-reduced-motion:reduce){#wlDock>a,#wlDock>button{transition:none}}';
    document.head.appendChild(css);

    var dock = document.createElement('div');
    dock.id = 'wlDock';
    var a = document.createElement('a');
    a.id = 'wlHomeBtn';
    a.href = href;
    a.title = title;
    a.setAttribute('aria-label', title);
    a.innerHTML = '<span aria-hidden="true">🏠</span><b>' + label + '</b>';
    dock.appendChild(a);
    document.body.appendChild(dock);
    if (window.WLShell && window.WLShell.dock) window.WLShell.dock();
    roomBelow(dock);
  }

  /* room at the bottom of long pages, so the last links and buttons can scroll up past the dock */
  function roomBelow(dock) {
    var sp = null;
    function fit() {
      var lifted = parseFloat(getComputedStyle(dock).bottom) > 20; /* a page bar already sits under the dock */
      var se = document.scrollingElement || document.documentElement;
      var long = se.scrollHeight - (sp ? sp.offsetHeight : 0) > innerHeight + 4;
      var want = !lifted && long && getComputedStyle(document.body).display === 'block';
      if (want && !sp) { sp = document.createElement('div'); sp.id = 'wlDockRoom'; sp.setAttribute('aria-hidden', 'true'); sp.style.cssText = 'height:60px;clear:both;pointer-events:none'; }
      if (sp) { if (want && sp.parentNode !== document.body) document.body.appendChild(sp); else if (want && document.body.lastElementChild !== sp) document.body.appendChild(sp); else if (!want && sp.parentNode) sp.parentNode.removeChild(sp); }
    }
    var queued = false;
    function soon() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; fit(); }); }
    fit(); setTimeout(fit, 1200);
    addEventListener('resize', soon);
    try { new ResizeObserver(soon).observe(document.body); } catch (e) { setTimeout(fit, 4000); }
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();

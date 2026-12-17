/* Walker Labs home button.
   Adds one small "Home" button to the bottom-left corner of every page.
   Student pages go back to the class picker (/labs/).
   Teacher pages go back to Teacher Home (/teacher/).
   Skipped on the picker pages themselves, inside frames, and when printing. */
(function () {
  if (window.__wlHomeButton) return;
  window.__wlHomeButton = true;
  try { if (window.top !== window.self) return; } catch (e) { return; }

  var path = location.pathname.replace(/index\.html$/, '');
  if (!/\/$/.test(path) && !/\.[a-z0-9]+$/i.test(path)) path += '/';

  var isTeacher = /^\/(teacher|tests\/teacher|careers\/teacher|ela\/teacher|math\/teacher|geography\/teacher|virtual-labs\/teacher)\//.test(path);
  var href = isTeacher ? '/teacher/' : '/labs/';
  var label = isTeacher ? 'Teacher Home' : 'Home';
  var title = isTeacher ? 'Back to Teacher Home' : 'Back to Walker Labs: pick a class or topic';

  if (path === href || path === '/') return;

  function add() {
    if (document.getElementById('wlHomeBtn')) return;
    var css = document.createElement('style');
    css.textContent =
      '#wlHomeBtn{position:fixed;left:12px;bottom:12px;z-index:2147480000;display:inline-flex;align-items:center;gap:6px;' +
      'padding:8px 13px;border-radius:999px;background:#2f6fde;color:#fff !important;text-decoration:none !important;' +
      'font:700 14px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.25);' +
      'opacity:.88;transition:opacity .15s,transform .15s}' +
      '#wlHomeBtn:hover,#wlHomeBtn:focus{opacity:1;transform:translateY(-1px);outline:none}' +
      '#wlHomeBtn:focus-visible{box-shadow:0 0 0 3px #fff,0 0 0 5px #2f6fde}' +
      '#wlHomeBtn span{font-size:16px}' +
      'body:has(.accNote) #wlHomeBtn{bottom:58px}' +
      'body:has(#mw-preview) #wlHomeBtn{bottom:60px}' +
      'body:has(.accNote):has(#mw-preview) #wlHomeBtn{bottom:106px}' +
      '@media (max-width:520px){#wlHomeBtn{padding:8px 10px}#wlHomeBtn b{display:none}}' +
      '@media print{#wlHomeBtn{display:none !important}}' +
      ':fullscreen #wlHomeBtn{display:none}';
    document.head.appendChild(css);

    var a = document.createElement('a');
    a.id = 'wlHomeBtn';
    a.href = href;
    a.title = title;
    a.setAttribute('aria-label', title);
    a.innerHTML = '<span aria-hidden="true">🏠</span><b>' + label + '</b>';
    document.body.appendChild(a);
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();

/* Walker Labs as an app: lets students and teachers install the site, so it opens from a home screen or
   Chromebook shelf icon in its own window with no address bar. Loaded on every page by /shared/home-button.js.
   - adds the app manifest (student app opens /labs/, teacher pages get the teacher app that opens /teacher/)
   - registers /sw.js, which only shows a friendly page when there's no internet (it keeps no copies of pages)
   - shows an Install card on the Walker Labs home page and Teacher Home, and an Install button in the menu
   On iPhone and iPad (Safari has no install button for websites) it shows the Share → Add to Home Screen steps. */
(function () {
  'use strict';
  if (window.WLApp) return;
  var D = document, W = window;
  try { if (W.top !== W.self) return; } catch (e) { return; }
  var path = location.pathname;
  var isTeacher = /^\/(teacher|tests\/teacher|careers\/teacher|ela\/teacher|math\/teacher|geography\/teacher|virtual-labs\/teacher)\//.test(path);
  var standalone = (function () { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true; } catch (e) { return false; } })();
  var ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var deferred = null, installed = standalone, cards = [];
  var LS = 'wlAppCard';

  function head(tag, attrs) { var el = D.createElement(tag); for (var k in attrs) el.setAttribute(k, attrs[k]); (D.head || D.documentElement).appendChild(el); return el; }
  if (!D.querySelector('link[rel="manifest"]')) head('link', { rel: 'manifest', href: isTeacher ? '/teacher/manifest.webmanifest' : '/manifest.webmanifest' });
  if (!D.querySelector('link[rel="apple-touch-icon"]')) head('link', { rel: 'apple-touch-icon', href: '/shared/apple-touch-icon.png' });
  if (!D.querySelector('meta[name="theme-color"]')) head('meta', { name: 'theme-color', content: '#2f6fde' });
  if (!D.querySelector('meta[name="apple-mobile-web-app-title"]')) head('meta', { name: 'apple-mobile-web-app-title', content: isTeacher ? 'WL Teacher' : 'Walker Labs' });
  if (!D.querySelector('meta[name="mobile-web-app-capable"]')) head('meta', { name: 'mobile-web-app-capable', content: 'yes' });
  if (!D.querySelector('meta[name="apple-mobile-web-app-capable"]')) head('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });

  try {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
      var reg = function () { navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {}); };
      if (D.readyState === 'complete') reg(); else W.addEventListener('load', reg);
    }
  } catch (e) {}

  W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; refresh(); });
  W.addEventListener('appinstalled', function () { deferred = null; installed = true; try { localStorage.setItem(LS, 'installed'); } catch (e) {} refresh(); toast(isTeacher ? '✅ Walker Labs Teacher is installed. Open it from your home screen or shelf.' : '✅ Walker Labs is installed. Open it from your home screen or shelf.'); });

  function canInstall() { return !installed && (!!deferred || ios); }
  function appName() { return isTeacher ? 'Walker Labs Teacher' : 'Walker Labs'; }
  function install() {
    if (installed) { toast('You are already using the app.'); return Promise.resolve('installed'); }
    if (deferred) {
      var d = deferred; deferred = null;
      try { d.prompt(); } catch (e) { help(); return Promise.resolve('help'); }
      return (d.userChoice || Promise.resolve({ outcome: '' })).then(function (r) { if (r && r.outcome !== 'accepted') { deferred = d; } refresh(); return r && r.outcome; }, function () { refresh(); return ''; });
    }
    help(); return Promise.resolve('help');
  }

  /* ---- styles ---- */
  var css = false;
  function addCSS() {
    if (css) return; css = true;
    var s = D.createElement('style');
    s.textContent = '.wlapp-card{display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:var(--wl-card,#fff);color:var(--wl-ink,#14203a);border:2px solid var(--wl-primary,#2f6fde);border-radius:18px;padding:12px 16px;margin:0 0 16px;box-shadow:0 4px 14px #0000001a}' +
      '.wlapp-card img{width:52px;height:52px;border-radius:12px;flex:none}.wlapp-card .t{flex:1 1 220px;min-width:0}.wlapp-card b{display:block;font-size:17px}.wlapp-card span{font-size:14px;color:var(--wl-mut,#526078)}' +
      '.wlapp-card .b{display:flex;gap:8px;flex-wrap:wrap}.wlapp-card button,.wlapp-btn{font:600 15px inherit;font-family:inherit;min-height:44px;padding:6px 16px;border-radius:12px;border:2px solid var(--wl-primary,#2f6fde);background:var(--wl-primary,#2f6fde);color:#fff;cursor:pointer}' +
      '.wlapp-card button.g{background:transparent;color:var(--wl-ink,#14203a);border-color:var(--wl-line,#dbe2ee)}' +
      '.wlapp-btn{display:flex;align-items:center;gap:8px;width:100%;justify-content:center;margin:4px 0 0}' +
      '.wlapp-dlg{border:0;border-radius:18px;padding:0;max-width:min(92vw,460px);background:var(--wl-card,#fff);color:var(--wl-ink,#14203a);box-shadow:0 20px 60px #0006}.wlapp-dlg::backdrop{background:#0008}' +
      '.wlapp-dlg>div{padding:18px 20px}.wlapp-dlg h2{margin:0 0 8px;font-size:21px}.wlapp-dlg ol{margin:8px 0;padding-left:22px}.wlapp-dlg li{margin:6px 0}.wlapp-dlg button{font:600 15px inherit;font-family:inherit;min-height:44px;padding:6px 18px;border-radius:12px;border:0;background:var(--wl-primary,#2f6fde);color:#fff;cursor:pointer}' +
      '.wlapp-toast{position:fixed;left:50%;bottom:76px;transform:translateX(-50%);background:#0d1a33ee;color:#fff;border-radius:12px;padding:10px 16px;font-size:15px;z-index:99999;max-width:92vw;text-align:center}' +
      '@media print{.wlapp-card{display:none}}';
    D.head.appendChild(s);
  }
  function toast(t) { addCSS(); var el = D.createElement('div'); el.className = 'wlapp-toast'; el.setAttribute('role', 'status'); el.textContent = t; D.body.appendChild(el); setTimeout(function () { el.remove(); }, 5000); }

  /* steps for browsers that don't offer the install prompt (iPhone/iPad Safari, or Chrome before it's ready) */
  function help() {
    addCSS();
    var d = D.getElementById('wlAppHelp'); if (d) d.remove();
    d = D.createElement('dialog'); d.id = 'wlAppHelp'; d.className = 'wlapp-dlg'; d.setAttribute('aria-labelledby', 'wlAppHelpH');
    var steps = ios
      ? '<ol><li>Tap the <b>Share</b> button (the square with an arrow pointing up) at the bottom or top of Safari.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. ' + appName() + ' shows up on your home screen.</li></ol><p style="font-size:14px;margin:0">Use Safari for this. Other browsers on iPhone and iPad may not have Add to Home Screen.</p>'
      : '<ol><li>Open the browser menu (<b>⋮</b> at the top right in Chrome).</li><li>Choose <b>Cast, save and share</b>, then <b>Install page as app</b>. On a phone, choose <b>Add to Home screen</b> or <b>Install app</b>.</li><li>Press <b>Install</b>.</li></ol><p style="font-size:14px;margin:0">If you don\'t see it, your school may have turned off installing apps on this device.</p>';
    d.innerHTML = '<div><h2 id="wlAppHelpH">📲 Put ' + appName() + ' on your ' + (ios ? 'home screen' : 'device') + '</h2>' + steps + '<p style="margin:14px 0 0;text-align:right"><button type="button" data-close>Got it</button></p></div>';
    D.body.appendChild(d);
    d.querySelector('[data-close]').onclick = function () { d.close(); d.remove(); };
    d.addEventListener('close', function () { d.remove(); });
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }

  /* ---- the Install card on the home pages ---- */
  function dismissed() { try { var v = localStorage.getItem(LS); if (v === 'installed') return true; return v && +v > Date.now(); } catch (e) { return false; } }
  function card(where) {
    addCSS();
    var c = D.createElement('section'); c.className = 'wlapp-card'; c.setAttribute('aria-label', 'Install ' + appName());
    c.innerHTML = '<img src="/shared/app-icon-192.png" alt=""><div class="t"><b>📲 Get ' + appName() + ' as an app</b><span>' + (isTeacher ? 'Open Teacher Home from your shelf or home screen, in its own window.' : 'Open Walker Labs from your Chromebook shelf or phone home screen, in its own window with no address bar.') + '</span></div>' +
      '<div class="b"><button type="button" data-i>Install</button><button type="button" class="g" data-n>Not now</button></div>';
    c.querySelector('[data-i]').onclick = function () { install(); };
    c.querySelector('[data-n]').onclick = function () { try { localStorage.setItem(LS, String(Date.now() + 30 * 864e5)); } catch (e) {} c.remove(); cards = cards.filter(function (x) { return x !== c; }); };
    where.parentNode.insertBefore(c, where); cards.push(c); refresh();
    return c;
  }
  function refresh() {
    cards.forEach(function (c) { c.hidden = !canInstall() || dismissed(); });
    [].forEach.call(D.querySelectorAll('[data-wlapp-menu]'), function (b) { b.hidden = !canInstall(); });
  }
  /* the menu (wl-shell.js) asks for a button */
  function menuButton() {
    addCSS();
    var b = D.createElement('button'); b.type = 'button'; b.className = 'wlapp-btn'; b.setAttribute('data-wlapp-menu', '');
    b.innerHTML = '📲 Install ' + appName() + ' as an app'; b.onclick = function () { install(); };
    b.hidden = !canInstall(); return b;
  }
  function autoCard() {
    if (installed) return;
    var p = path.replace(/index\.html$/, '');
    var dash = p === '/labs/' ? D.querySelector('main.wl-main .dash') : null;
    if (dash && dash.firstElementChild) { var c = card(dash.firstElementChild); c.style.gridColumn = '1/-1'; c.style.margin = '0'; return; }
    var spot = p === '/labs/' ? D.querySelector('main.wl-main') : p === '/teacher/' ? D.querySelector('main.wrap') : null;
    if (spot && spot.firstElementChild) card(spot.firstElementChild);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', autoCard); else autoCard();

  W.WLApp = { canInstall: canInstall, install: install, help: help, card: card, menuButton: menuButton, installed: function () { return installed; }, isIOS: ios, ready: function () { return !!deferred; } };
})();

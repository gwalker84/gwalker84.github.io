/* Walker Labs reading comfort: bigger text, a dyslexia-friendly font (OpenDyslexic, SIL Open Font License,
   files in /shared/fonts) and more space between lines, letters and words.
   Saved on this device (localStorage wlRead), for every page and every student who uses this device.
   Loaded on every page by /shared/home-button.js, which also sets the saved classes on <html> right away.
   - html.wlr-s1 / wlr-s2: bigger / biggest text (the page is zoomed, so pages built with fixed sizes grow too).
     Full-screen games (a canvas that fills most of the screen, or most of its width on a phone) keep their own size: they get html.wlr-nozoom.
   - html.wlr-dys: OpenDyslexic for all text.   - html.wlr-sp: more spacing.
   WLRead.open(btn) shows the settings box. WLRead.controls() returns the settings for the Walker Labs menu.
   WLRead.button(cls) returns an "Aa" button that opens the box. Event: "wlread" when a setting changes. */
(function () {
  if (window.WLRead) return;
  var D = document, W = window, H = D.documentElement, K = 'wlRead';
  var SIZES = [['Normal', 1], ['Bigger', 1.15], ['Biggest', 1.3]];
  function get() { var v = null; try { v = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {} v = v && typeof v === 'object' ? v : {}; return { size: v.size === 1 || v.size === 2 ? v.size : 0, font: v.font === 1 ? 1 : 0, space: v.space ? 1 : 0 }; }
  function save(v) { try { if (!v.size && !v.font && !v.space) localStorage.removeItem(K); else localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} }
  function on() { var v = get(); return !!(v.size || v.font || v.space); }

  var CSS =
    '@font-face{font-family:"OpenDyslexic";src:url(/shared/fonts/OpenDyslexic-Regular.woff2) format("woff2");font-weight:400 500;font-style:normal;font-display:swap}' +
    '@font-face{font-family:"OpenDyslexic";src:url(/shared/fonts/OpenDyslexic-Bold.woff2) format("woff2");font-weight:600 900;font-style:normal;font-display:swap}' +
    'html.wlr-s1:not(.wlr-nozoom)>body{zoom:1.15}html.wlr-s2:not(.wlr-nozoom)>body{zoom:1.3}' +
    'html.wlr-dys body,html.wlr-dys body :not(svg):not(svg *):not(code):not(pre):not(kbd):not(samp):not(.wl-ic):not(canvas){font-family:"OpenDyslexic",Lexend,system-ui,sans-serif !important;letter-spacing:-.045em !important}' +
    'html.wlr-sp body :is(p,li,label,dd,dt,td,th,blockquote,figcaption,legend,summary,textarea,.qt,.q,.prompt,.passage,.read,.note,.mut,.sub,small){line-height:1.9 !important;letter-spacing:.035em !important;word-spacing:.14em !important}' +
    'html.wlr-sp body :is(h1,h2,h3,h4){letter-spacing:.03em !important;word-spacing:.1em !important;line-height:1.3 !important}' +
    /* OpenDyslexic is already wide: with both on, add less space between letters */
    'html.wlr-dys.wlr-sp body :is(p,li,label,dd,dt,td,th,blockquote,figcaption,legend,summary,textarea,.qt,.q,.prompt,.passage,.read,.note,.mut,.sub,small,h1,h2,h3,h4){letter-spacing:0 !important;word-spacing:.08em !important}' +
    'html.wlr-sp body p{margin-block-end:max(1em,.8em)}' +
    /* the settings box */
    '.wlr-ov{position:fixed;inset:0;z-index:2147482600;background:rgba(8,14,30,.45);display:grid;place-items:center;padding:12px;color-scheme:light dark}' +
    '.wlr-box{background:light-dark(#fff,#15213a);color:light-dark(#14203a,#e8eefc);border-radius:18px;width:min(420px,100%);max-height:calc(100vh - 24px);overflow:auto;padding:18px;box-shadow:0 18px 50px #0006;font:15px/1.45 Lexend,system-ui,sans-serif;display:grid;gap:12px;text-align:left}' +
    '.wlr-box *{box-sizing:border-box}.wlr-box h2{margin:0;font:600 22px Fredoka,Lexend,sans-serif}.wlr-box p{margin:0;font-size:13.5px;color:light-dark(#526078,#a6b3cf)}' +
    '.wlr-set{display:grid;gap:12px}.wlr-t{margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:light-dark(#526078,#a6b3cf)}' +
    '.wlr-g{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}' +
    '.wlr-g button{min-height:48px;border-radius:12px;border:2px solid light-dark(#dbe2ee,#2b3a5c);background:transparent;color:inherit;font:600 14px Lexend,system-ui,sans-serif;cursor:pointer;padding:4px 6px;line-height:1.15}' +
    '.wlr-g button[aria-pressed=true]{border-color:#2f6fde;background:light-dark(#e6efff,#1c2f57);color:light-dark(#1f56b8,#8db4ff)}' +
    '.wlr-g button .a{display:block;font-weight:700}.wlr-g .od{font-family:"OpenDyslexic",sans-serif !important}' +
    '.wlr-row{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}' +
    '.wlr-b{min-height:44px;padding:8px 16px;border-radius:12px;border:2px solid light-dark(#cfd8e6,#2b3a5c);background:transparent;color:inherit;font:600 14px Lexend,system-ui,sans-serif;cursor:pointer}.wlr-b.pri{background:#2f6fde;border-color:#2f6fde;color:#fff}' +
    '.wlr-box :focus-visible,.wlr-aa:focus-visible{outline:3px solid #f2b632;outline-offset:2px}' +
    '@media print{.wlr-ov{display:none}}';
  function addCss() { if (D.getElementById('wlr-css')) return; var s = D.createElement('style'); s.id = 'wlr-css'; s.textContent = CSS; (D.head || H).appendChild(s); }

  function apply() {
    var v = get();
    H.classList.toggle('wlr-s1', v.size === 1); H.classList.toggle('wlr-s2', v.size === 2);
    H.classList.toggle('wlr-dys', v.font === 1); H.classList.toggle('wlr-sp', !!v.space);
    if (on()) addCss();
    [].forEach.call(D.querySelectorAll('[data-wlr]'), function (b) { var p = b.getAttribute('data-wlr').split(':'); b.setAttribute('aria-pressed', String(String(v[p[0]]) === p[1])); });
    [].forEach.call(D.querySelectorAll('.wlr-aa'), function (b) { b.setAttribute('aria-pressed', String(on())); });
    noZoomCheck();
  }
  function set(k, val) { var v = get(); v[k] = val; save(v); apply(); try { W.dispatchEvent(new CustomEvent('wlread', { detail: get() })); } catch (e) {} }

  /* full-screen games keep their size: a canvas that covers most of the screen means a game */
  function noZoomCheck() {
    if (W.WL_READ_NOZOOM) { H.classList.add('wlr-nozoom'); return; }
    if (!get().size || !D.body) return;
    var vw = innerWidth, vh = innerHeight, big = false;
    [].forEach.call(D.querySelectorAll('canvas'), function (c) { var r = c.getBoundingClientRect(), a = r.width * r.height; if (a > vw * vh * .3 || (r.width >= vw * .75 && a > vw * vh * .18)) big = true; });
    if (big) H.classList.add('wlr-nozoom');
  }

  /* ---------- the settings ---------- */
  function group(label, key, opts) {
    return '<div><p class="wlr-t" id="wlrT' + key + '">' + label + '</p><div class="wlr-g" role="group" aria-labelledby="wlrT' + key + '">' +
      opts.map(function (o) { return '<button type="button" data-wlr="' + key + ':' + o[0] + '" aria-pressed="false"' + (o[2] ? ' class="' + o[2] + '"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>';
  }
  function controls() {
    addCss();
    var d = D.createElement('div'); d.className = 'wlr-set';
    d.innerHTML = group('Text size', 'size', [['0', '<span class="a" style="font-size:14px">Aa</span>Normal'], ['1', '<span class="a" style="font-size:18px">Aa</span>Bigger'], ['2', '<span class="a" style="font-size:22px">Aa</span>Biggest']]) +
      group('Font', 'font', [['0', 'Normal'], ['1', 'Dyslexia-friendly', 'od']]) +
      group('Spacing', 'space', [['0', 'Normal'], ['1', 'More space']]);
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-wlr]'); if (!b) return; var p = b.getAttribute('data-wlr').split(':'); set(p[0], +p[1]); });
    setTimeout(apply, 0);
    return d;
  }
  var ov = null;
  function open(btn) {
    addCss(); if (ov) ov.remove();
    var was = btn || D.activeElement;
    ov = D.createElement('div'); ov.className = 'wlr-ov';
    ov.innerHTML = '<div class="wlr-box" role="dialog" aria-modal="true" aria-labelledby="wlrH"><h2 id="wlrH">Aa Reading comfort</h2>' +
      '<p>Make Walker Labs easier to read. It\'s saved on this device, on every page.</p><div data-c></div>' +
      (H.classList.contains('wlr-nozoom') ? '<p>This page is a game, so it keeps its own size. Bigger text works on other pages.</p>' : '') +
      '<div class="wlr-row"><button type="button" class="wlr-b" data-reset>Back to normal</button><button type="button" class="wlr-b pri" data-done>Done</button></div></div>';
    ov.querySelector('[data-c]').replaceWith(controls());
    D.body.appendChild(ov);
    function close() { if (!ov) return; ov.remove(); ov = null; try { if (was && was.focus) was.focus(); } catch (e) {} }
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.closest('[data-done]')) return close();
      if (e.target.closest('[data-reset]')) { save({}); apply(); try { W.dispatchEvent(new CustomEvent('wlread', { detail: get() })); } catch (x) {} }
    });
    ov.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = [].filter.call(ov.querySelectorAll('button'), function (x) { return x.offsetParent !== null; }); if (!f.length) return;
      if (e.shiftKey && D.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && D.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    apply();
    setTimeout(function () { var b = ov && ov.querySelector('[aria-pressed=true]') || (ov && ov.querySelector('button')); if (b) b.focus(); }, 30);
  }
  function button(cls) {
    var b = D.createElement('button'); b.type = 'button'; b.className = (cls || '') + ' wlr-aa';
    b.innerHTML = '<span aria-hidden="true" style="font:700 17px/1 Lexend,system-ui,sans-serif;letter-spacing:-.02em">Aa</span><span class="wln-tl wlt-tl">Reading</span>';
    b.title = 'Reading comfort: bigger text, dyslexia-friendly font, more spacing'; b.setAttribute('aria-label', b.title);
    b.setAttribute('aria-pressed', String(on()));
    b.onclick = function () { open(b); };
    return b;
  }

  W.WLRead = { get: get, set: set, apply: apply, open: open, controls: controls, button: button, on: on };
  apply();
  addEventListener('storage', function (e) { if (e.key === K) apply(); });
  function later() { noZoomCheck(); setTimeout(noZoomCheck, 1200); setTimeout(noZoomCheck, 3500); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', later); else later();
  addEventListener('load', noZoomCheck);
})();

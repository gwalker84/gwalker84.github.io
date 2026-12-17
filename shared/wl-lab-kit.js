/* Walker Labs lab guide: the same structure on every lab and explorer.
   Loaded by /shared/home-button.js on lab paths. Shows only on pages listed in /shared/lab-info.js.
   Adds a "Lab guide" button with: what you'll learn (unit and standards), the lab steps, hints,
   how you're doing on the checks this visit, an "Explain it" challenge question (saved on this device for the
   learning journal), a printable certificate, start over, and "pick up where you left off".
   Nothing here talks to the server. A page can opt out with window.WL_NO_KIT = true. */
(function () {
  if (window.__wlLabKit) return; window.__wlLabKit = true;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var path = location.pathname.replace(/index\.html$/, ''); if (!/\/$/.test(path)) path += '/';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function me() { return get('mwStudent', null); }

  function start() {
    if (window.WL_NO_KIT) return;
    if (window.WL_LABS) return go(window.WL_LABS[path]);
    var s = document.createElement('script'); s.src = '/shared/lab-info.js?v=2'; s.async = true;
    s.onload = function () { go((window.WL_LABS || {})[path]); }; document.head.appendChild(s);
  }

  var T0 = Date.now(), L = null, KEY = 'wlLabSpot', JKEY = 'wlJournal';
  var PROMPTS = [
    'What did you change in this lab, and what happened when you changed it?',
    'What surprised you? Why do you think it happened?',
    'Explain the big idea of this lab to a friend who missed class.'
  ];

  function css() {
    var s = document.createElement('style'); s.id = 'wlkCss';
    s.textContent =
      '.wlk-fab{position:fixed;right:14px;bottom:14px;z-index:9990;display:flex;align-items:center;gap:8px;min-height:48px;padding:10px 18px;border-radius:99px;border:0;background:#6d4ad6;color:#fff;font:700 16px/1 Lexend,system-ui,sans-serif;box-shadow:0 6px 20px #0004;cursor:pointer}' +
      'body:has(#accRead) .wlk-fab{bottom:76px}body:has(#accRead) .wlk-toast{bottom:136px}.wlk-fab:hover{background:#5b39c4}.wlk-fab:focus-visible,.wlk button:focus-visible,.wlk textarea:focus-visible,.wlk select:focus-visible{outline:3px solid #f2b632;outline-offset:2px}' +
      '.wlk-fab .n{background:#fff;color:#4a2fa8;border-radius:99px;padding:2px 8px;font-size:13px}' +
      '.wlk-sh{position:fixed;inset:0;background:#0007;z-index:9991}' +
      'body:has(aside.wlk) #wlDock,body:has(aside.wlk) #accRead{display:none}' +
      '.wlk{position:fixed;top:0;right:0;bottom:0;width:min(430px,100vw);z-index:9992;overflow:auto;background:light-dark(#fff,#141b2e);color:light-dark(#14213d,#e7ecf7);font:16px/1.5 Lexend,system-ui,sans-serif;box-shadow:-8px 0 30px #0005;padding:18px 20px 90px;box-sizing:border-box;animation:wlkIn .2s ease-out}' +
      '@keyframes wlkIn{from{transform:translateX(30px);opacity:0}}@media (prefers-reduced-motion:reduce){.wlk{animation:none}}' +
      '.wlk *{box-sizing:border-box}.wlk h2{font:700 24px/1.15 Fredoka,Lexend,sans-serif;margin:0 40px 4px 0}.wlk h3{font:700 17px/1.2 Fredoka,Lexend,sans-serif;margin:18px 0 6px}' +
      '.wlk .mut{color:light-dark(#55627a,#a7b3c9);font-size:14px}.wlk ol,.wlk ul{margin:0;padding-left:22px}.wlk li{margin:3px 0}' +
      '.wlk .x{position:absolute;top:12px;right:12px;width:44px;height:44px;border-radius:50%;border:0;background:light-dark(#eef1f8,#222c45);color:inherit;font-size:22px;cursor:pointer}' +
      '.wlk .chip{display:inline-block;margin:2px 4px 2px 0;padding:3px 10px;border-radius:99px;background:light-dark(#ece6ff,#2b2350);color:light-dark(#3f2a96,#cfc2ff);font-size:13px;font-weight:600}' +
      '.wlk .bar{height:12px;border-radius:8px;background:light-dark(#e3e8f2,#26304a);overflow:hidden;margin:6px 0}.wlk .bar i{display:block;height:100%;background:#1a9850;transition:width .5s}' +
      '.wlk textarea{width:100%;min-height:110px;border-radius:12px;border:2px solid light-dark(#cfd6e6,#34405e);background:light-dark(#fbfcff,#0f1526);color:inherit;font:inherit;padding:10px}' +
      '.wlk select{width:100%;min-height:44px;border-radius:12px;border:2px solid light-dark(#cfd6e6,#34405e);background:light-dark(#fff,#0f1526);color:inherit;font:inherit;padding:6px 10px;margin-bottom:8px}' +
      '.wlk .btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.wlk .btns button{min-height:44px;padding:8px 16px;border-radius:12px;border:2px solid light-dark(#cfd6e6,#34405e);background:light-dark(#fff,#1b2440);color:inherit;font:600 15px Lexend,sans-serif;cursor:pointer}' +
      '.wlk .btns .pri{background:#2563eb;border-color:#2563eb;color:#fff}.wlk .btns button:disabled{opacity:.55;cursor:not-allowed}' +
      '.wlk .ok{color:light-dark(#11743a,#7fdc9c);font-weight:700}.wlk .hint{background:light-dark(#fff7e0,#2e2812);border-radius:12px;padding:10px 12px;font-size:15px}' +
      '.wlk-toast{position:fixed;right:14px;bottom:74px;z-index:9990;max-width:min(360px,calc(100vw - 28px));background:light-dark(#fff,#141b2e);color:light-dark(#14213d,#e7ecf7);border:2px solid #6d4ad6;border-radius:16px;padding:12px 14px;font:15px/1.4 Lexend,system-ui,sans-serif;box-shadow:0 8px 24px #0004}' +
      '.wlk-toast button{min-height:40px;margin:8px 8px 0 0;padding:6px 14px;border-radius:10px;border:2px solid #6d4ad6;background:transparent;color:inherit;font:600 14px Lexend,sans-serif;cursor:pointer}.wlk-toast .pri{background:#6d4ad6;color:#fff}' +
      '#wlkCert{display:none}' +
      '@media print{body>*:not(#wlkCert){display:none !important}#wlkCert{display:flex !important}}' +
      '#wlkCert{position:fixed;inset:0;z-index:9999;background:#fff;color:#14213d;align-items:center;justify-content:center;font-family:Lexend,system-ui,sans-serif}' +
      '#wlkCert .c{width:min(900px,94vw);border:10px double #6d4ad6;border-radius:18px;padding:40px 36px;text-align:center}' +
      '#wlkCert h1{font:700 42px/1.1 Fredoka,Lexend,sans-serif;margin:6px 0 4px;color:#4a2fa8}#wlkCert .nm{font:700 34px Fredoka,Lexend,sans-serif;border-bottom:2px solid #14213d;display:inline-block;padding:0 30px 4px;margin:10px 0}' +
      '#wlkCert p{margin:8px 0;font-size:18px}#wlkCert .sm{font-size:14px;color:#55627a}' +
      '#wlkCert.show{display:flex}#wlkCert .noprint{margin-top:18px}@media print{#wlkCert .noprint{display:none}}' +
      '#wlkCert .noprint button{min-height:44px;margin:0 6px;padding:8px 18px;border-radius:12px;border:2px solid #6d4ad6;background:#fff;color:#14213d;font:600 15px Lexend,sans-serif;cursor:pointer}#wlkCert .noprint .pri{background:#6d4ad6;color:#fff}';
    document.head.appendChild(s);
  }

  /* ---------- checks this visit (counted by /shared/tracker.js) ---------- */
  function stats() { var s = window.mwLabStats ? window.mwLabStats() : { right: 0, wrong: 0, mins: Math.round((Date.now() - T0) / 60000) }; s.n = s.right + s.wrong; s.pct = s.n ? Math.round(100 * s.right / s.n) : 0; return s; }
  function words(t) { return (String(t || '').trim().match(/\S+/g) || []).length; }
  function journal() { return get(JKEY, {}); }
  function entry() { return journal()[path] || null; }
  /* what's still needed for the certificate */
  function certNeeds() {
    var s = stats(), e = entry(), need = [];
    if (!e || words(e.a) < 10) need.push('write at least 10 words in Explain it');
    if (s.n) { if (s.n < 3) need.push('answer at least 3 checks'); else if (s.pct < 70) need.push('get 70% of the checks right (try again: your best counts)'); }
    else if (s.mins < 5) need.push('spend at least 5 minutes exploring the lab');
    return need;
  }

  /* ---------- panel ---------- */
  var fab, panel, shade;
  function fabCount() { if (!fab) return; var s = stats(); fab.querySelector('.n').textContent = s.n ? s.right + '/' + s.n : ''; fab.querySelector('.n').style.display = s.n ? '' : 'none'; }
  function open() {
    if (panel) return; shade = document.createElement('div'); shade.className = 'wlk-sh'; shade.onclick = close;
    panel = document.createElement('aside'); panel.className = 'wlk'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'wlkT');
    document.body.appendChild(shade); document.body.appendChild(panel); draw();
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); if (e.key === 'Tab') trap(e); });
    var x = panel.querySelector('.x'); if (x) x.focus();
  }
  function trap(e) { var f = panel.querySelectorAll('button,textarea,select,a[href]'); if (!f.length) return; var a = f[0], b = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } }
  function close() { if (panel) { panel.remove(); shade.remove(); panel = shade = null; if (fab) fab.focus(); } }
  function draw() {
    if (!panel) return;
    var s = stats(), e = entry() || {}, need = certNeeds(), q = e.q != null ? e.q : 0;
    panel.innerHTML = '<button class="x" aria-label="Close the lab guide">✕</button>' +
      '<h2 id="wlkT">🧭 Lab guide</h2><p class="mut" style="margin:0">' + esc(L.t) + (L.g ? ' · Grade ' + esc(L.g) : '') + '</p>' +
      '<h3>🎯 What you\'ll learn</h3>' +
      (L.u.length ? '<p style="margin:0 0 6px">' + L.u.map(function (u) { return '<span class="chip">' + esc(u) + '</span>'; }).join('') + '</p>' : '') +
      (L.s.length ? '<ul>' + L.s.map(function (x) { return '<li><b>' + esc(x[0]) + '</b>' + (x[1] ? ': ' + esc(x[1]) : '') + '</li>'; }).join('') + '</ul>' : '<p class="mut" style="margin:0">Explore the lab and look for patterns.</p>') +
      '<h3>🪜 Lab steps</h3><ol><li>Read what each part asks you to do.</li><li>Change one thing at a time and watch what happens.</li><li>Answer the checks. Read the message under each one.</li><li>Answer the Explain it question below.</li><li>Print your certificate.</li></ol>' +
      '<h3>💡 Hints</h3><div class="hint">Stuck? Go back to the part right before the check and try it again slowly. The message under a check explains the answer, so read it even when you get it right. You can try a check again after you reload the lab.</div>' +
      '<h3>📊 This visit</h3>' + (s.n ? '<p style="margin:0">' + s.right + ' of ' + s.n + ' checks right (' + s.pct + '%)</p><div class="bar" role="progressbar" aria-valuenow="' + s.pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Checks right"><i style="width:' + s.pct + '%"></i></div>' : '<p class="mut" style="margin:0">No checks answered yet. ' + (s.mins ? 'You have been exploring for ' + s.mins + ' min.' : '') + '</p>') +
      '<h3>✍️ Explain it (challenge question)</h3><label class="mut" for="wlkQ">Pick a question</label><select id="wlkQ">' + PROMPTS.map(function (p, i) { return '<option value="' + i + '"' + (i === q ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select>' +
      '<label class="mut" for="wlkA" style="display:block">Your answer</label><textarea id="wlkA" placeholder="Use what you saw in this lab.">' + esc(e.a || '') + '</textarea><p class="mut" id="wlkS" aria-live="polite" style="margin:4px 0 0">' + (e.a ? 'Saved on this device. It shows in your <a href="/labs/journal/">learning journal</a>.' : 'Your answer saves on this device as you type.') + '</p>' +
      '<h3>🏅 Certificate</h3>' + (need.length ? '<p style="margin:0">To unlock it, ' + esc(need.join(', and ')) + '.</p>' : '<p class="ok" style="margin:0">✓ Unlocked! Nice work.</p>') +
      '<div class="btns"><button class="pri" id="wlkC"' + (need.length ? ' disabled' : '') + '>🖨️ Print my certificate</button><button id="wlkR">↺ Start this lab over</button></div>';
    panel.querySelector('.x').onclick = close;
    var ta = panel.querySelector('#wlkA'), sel = panel.querySelector('#wlkQ'), saved = panel.querySelector('#wlkS'), t;
    function save() { var j = journal(), v = ta.value; if (!v.trim()) { delete j[path]; } else j[path] = { t: L.t, q: +sel.value, p: PROMPTS[+sel.value], a: v.slice(0, 4000), s: L.s.map(function (x) { return x[0]; }), at: Date.now() }; put(JKEY, j); saved.innerHTML = v.trim() ? '✓ Saved on this device. It shows in your <a href="/labs/journal/">learning journal</a>.' : 'Your answer saves on this device as you type.'; refreshCert(); }
    ta.oninput = function () { saved.textContent = 'Saving…'; clearTimeout(t); t = setTimeout(save, 600); };
    sel.onchange = save;
    panel.querySelector('#wlkC').onclick = cert;
    var r = panel.querySelector('#wlkR');
    r.onclick = function () { if (!r.dataset.sure) { r.dataset.sure = 1; r.textContent = 'Tap again to start over'; return; } var m = get(KEY, {}); delete m[path]; put(KEY, m); NOSAVE = true; location.href = path; };
  }
  function refreshCert() {
    if (!panel) return; var need = certNeeds(), b = panel.querySelector('#wlkC'); if (!b) return;
    b.disabled = !!need.length; var p = b.parentNode.previousElementSibling;
    p.className = need.length ? '' : 'ok'; p.style.margin = '0'; p.textContent = need.length ? 'To unlock it, ' + need.join(', and ') + '.' : '✓ Unlocked! Nice work.';
  }

  /* ---------- certificate ---------- */
  function cert() {
    if (certNeeds().length) return;
    var s = stats(), who = me(), d = new Date(), c = document.getElementById('wlkCert');
    if (!c) { c = document.createElement('div'); c.id = 'wlkCert'; document.body.appendChild(c); }
    c.innerHTML = '<div class="c"><p class="sm">Walker Labs · Explore. Experiment. Discover.</p><h1>Certificate of Completion</h1><p>This certifies that</p>' +
      '<div class="nm">' + esc(who && who.name ? who.name : '\u00a0') + '</div><p>completed the lab</p><p style="font:700 26px Fredoka,Lexend,sans-serif;margin:4px 0">' + esc(L.t) + '</p>' +
      (L.s.length ? '<p class="sm">' + L.s.map(function (x) { return esc(x[0] + (x[1] ? ' ' + x[1] : '')); }).join(' · ') + '</p>' : '') +
      '<p>' + (s.n ? s.right + ' of ' + s.n + ' checks right · ' : '') + 'Explained what they learned</p>' +
      '<p class="sm">' + d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) + ' · Mr. Walker\'s Class</p>' +
      '<div class="noprint"><button class="pri" id="wlkP">🖨️ Print</button><button id="wlkX">Close</button></div></div>';
    c.classList.add('show'); close();
    document.getElementById('wlkP').onclick = function () { window.print(); };
    var x = document.getElementById('wlkX'); x.onclick = function () { c.classList.remove('show'); }; x.focus();
    c.onkeydown = function (e) { if (e.key === 'Escape') c.classList.remove('show'); };
  }

  /* ---------- pick up where you left off ---------- */
  var NOSAVE = false;
  function spot() { if (NOSAVE) return; var m = get(KEY, {}); m[path] = { y: Math.round(scrollY), h: location.hash, at: Date.now() }; var ks = Object.keys(m); if (ks.length > 60) { ks.sort(function (a, b) { return m[a].at - m[b].at; }); ks.slice(0, ks.length - 60).forEach(function (k) { delete m[k]; }); } put(KEY, m); }
  function resume() {
    var m = get(KEY, {}), p = m[path]; if (!p || Date.now() - p.at > 14 * 864e5) return;
    if (location.hash || (p.y < 400 && !p.h)) return;
    var t = document.createElement('div'); t.className = 'wlk-toast'; t.setAttribute('role', 'status');
    t.innerHTML = '<b>Welcome back!</b> Go back to where you were in this lab?<br><button class="pri">Go back</button><button>Start at the top</button>';
    document.body.appendChild(t);
    var bs = t.querySelectorAll('button');
    bs[0].onclick = function () { t.remove(); if (p.h) location.hash = p.h; setTimeout(function () { scrollTo({ top: p.y, behavior: 'smooth' }); }, 250); };
    bs[1].onclick = function () { t.remove(); };
    setTimeout(function () { if (t.parentNode) t.remove(); }, 15000);
  }

  function go(info) {
    if (!info) return; L = info; css();
    fab = document.createElement('button'); fab.className = 'wlk-fab'; fab.type = 'button';
    fab.setAttribute('aria-label', 'Open the lab guide: goals, hints, explain it and certificate');
    fab.innerHTML = '<span aria-hidden="true">🧭</span> Lab guide <span class="n" style="display:none"></span>';
    fab.onclick = open; document.body.appendChild(fab);
    addEventListener('mwlabcheck', function () { fabCount(); if (panel) draw(); });
    addEventListener('pagehide', spot); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') spot(); });
    setInterval(function () { if (document.visibilityState === 'visible') spot(); if (panel && certNeeds().length) refreshCert(); }, 20000);
    setTimeout(resume, 700);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

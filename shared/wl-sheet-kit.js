/* Walker Labs worksheet helpers, added by /shared/home-button.js to every worksheet page (…/worksheets/ws/ and /careers/lessons/ws/).
   - A progress bar that shows how many questions are answered and that answers are saved on this device.
   - A review page before turning in that lists blank questions, with buttons that jump to them.
   - A "read aloud" button on every question (reads the question and its choices).
   - Bigger answer controls.
   - After turning in, the Print button prints your report (answers marked right and wrong).
   It works with the page's own parts (#main, #turn, #print, .q, .qt, mwLiveProgress) and does not change how answers are saved or sent. */
(function () {
  if (window.__wlSheetKit) return; window.__wlSheetKit = true;
  function $(id) { return document.getElementById(id); }
  var tries = 0;
  function wait() { if ($('turn') && window.mwLiveProgress) return go(); if (++tries < 60) setTimeout(wait, 250); }

  function css() {
    var s = document.createElement('style');
    s.textContent =
      '.wls-bar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 16px;padding:10px 14px;border-radius:14px;background:var(--card,#fff);border:1px solid var(--line,#ccd);box-shadow:0 4px 14px #0002;font:600 15px Lexend,system-ui,sans-serif}' +
      '.wls-bar .m{flex:1 1 140px;height:12px;border-radius:8px;background:var(--line,#dde);overflow:hidden}.wls-bar .m i{display:block;height:100%;width:0;background:#1a9850;border-radius:8px;transition:width .4s}' +
      '.wls-bar .sv{font-weight:500;font-size:14px;color:var(--mut,#567)}.wls-bar button{min-height:40px;padding:6px 14px}' +
      '.opt{min-height:48px;align-items:center !important}.opt input{width:22px !important;height:22px !important;margin-top:0 !important}.fib select{min-height:44px !important}' +
      '.wls-say{flex:none;min-height:36px !important;padding:2px 10px !important;margin-left:auto;font-size:14px !important}' +
      '.wls-ov{position:fixed;inset:0;z-index:9995;background:#0008;display:grid;place-items:center;padding:16px}' +
      '.wls-box{width:min(560px,100%);max-height:90vh;overflow:auto;background:var(--card,#fff);color:var(--ink,#123);border-radius:18px;padding:20px 22px;font:16px/1.5 Lexend,system-ui,sans-serif;box-shadow:0 20px 50px #0006}' +
      '.wls-box h2{font:700 26px Fredoka,Lexend,sans-serif;margin:0 0 6px}.wls-box .gs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}.wls-box .gs button{min-width:52px}' +
      '.wls-box .rw{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.wls-box ul{margin:6px 0;padding-left:20px}' +
      '@media print{.wls-bar,.wls-say,.wls-ov{display:none !important}}';
    document.head.appendChild(s);
  }

  function parts() {
    /* every question block in page order, with a label and whether it has an answer */
    var out = [];
    document.querySelectorAll('#main .card').forEach(function (card) {
      var h = card.querySelector('h2'), part = h ? h.textContent.replace(/^Part \d+ · /, '') : '';
      card.querySelectorAll('.q, .vm > div').forEach(function (q, i) {
        var f = q.querySelectorAll('input[type=radio],select,textarea'); if (!f.length) return;
        var has = false;
        f.forEach(function (x) { if (x.type === 'radio') { if (x.checked) has = true; } else if (String(x.value || '').trim().length > (x.tagName === 'TEXTAREA' ? 2 : 0)) has = true; });
        var b = q.querySelector('.qt b, .fib b'), n = b ? b.textContent.replace(/\.$/, '') : String(i + 1);
        out.push({ el: q, part: part, n: n, has: has });
      });
    });
    return out;
  }

  var bar, fill, cnt, sv, savedT;
  function update(saved) {
    var p = parts(), n = p.filter(function (x) { return x.has; }).length, t = p.length || 1;
    fill.style.width = Math.round(100 * n / t) + '%';
    cnt.textContent = n + ' of ' + p.length + ' answered';
    bar.querySelector('.m').setAttribute('aria-valuenow', n); bar.querySelector('.m').setAttribute('aria-valuemax', p.length);
    if (saved) { sv.textContent = 'Saving…'; clearTimeout(savedT); savedT = setTimeout(function () { sv.textContent = '✓ Saved on this device'; }, 500); }
    var pr = $('print'); if (pr && window.mwLiveDone && window.mwLiveDone()) pr.textContent = '🖨 Print my report';
  }

  /* review before turning in */
  var reviewed = false;
  function review(e) {
    if (reviewed) return; if (window.mwLiveDone && window.mwLiveDone()) return;
    var nm = $('nm'), hr = $('hr'); if (nm && hr && (!nm.value.trim() || !hr.value)) return; /* the page asks for the name itself */
    e.preventDefault(); e.stopImmediatePropagation();
    var p = parts(), blank = p.filter(function (x) { return !x.has; }), byPart = {};
    blank.forEach(function (x) { (byPart[x.part] = byPart[x.part] || []).push(x); });
    var ov = document.createElement('div'); ov.className = 'wls-ov';
    ov.innerHTML = '<div class="wls-box" role="dialog" aria-modal="true" aria-labelledby="wlsT"><h2 id="wlsT">Review before you turn in</h2>' +
      '<p style="margin:0">You answered <b>' + (p.length - blank.length) + ' of ' + p.length + '</b> questions.</p>' +
      (blank.length ? '<p style="margin:10px 0 0">These are still blank. Tap one to go to it:</p>' + Object.keys(byPart).map(function (k) { return '<p style="margin:10px 0 0;font-weight:700">' + k + '</p><div class="gs">' + byPart[k].map(function (x) { return '<button type="button" data-i="' + p.indexOf(x) + '">' + x.n + '</button>'; }).join('') + '</div>'; }).join('') : '<p class="ok" style="margin:10px 0 0;font-weight:700">✓ Every question has an answer.</p>') +
      '<p style="margin:12px 0 0" class="sv">After you turn in, you\'ll see which answers are right. You can fix them and turn in again.</p>' +
      '<div class="rw"><button type="button" class="pri" id="wlsGo">📤 Turn in now</button><button type="button" id="wlsNo">Keep working</button></div></div>';
    document.body.appendChild(ov);
    function shut() { ov.remove(); }
    ov.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-i]'); if (b) { shut(); var q = p[+b.dataset.i].el; q.scrollIntoView({ block: 'center', behavior: 'smooth' }); var f = q.querySelector('input,select,textarea'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 350); return; }
      if (ev.target === ov) shut();
    });
    ov.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') shut(); });
    $('wlsNo').onclick = shut;
    $('wlsGo').onclick = function () {
      shut(); reviewed = true; var oc = window.confirm; window.confirm = function () { return true; };
      try { $('turn').click(); } finally { window.confirm = oc; reviewed = false; }
    };
    $('wlsGo').focus();
  }

  /* read a question aloud */
  function say(q, btn) {
    var sy = window.speechSynthesis; if (!sy) return;
    if (btn.dataset.on) { sy.cancel(); return; }
    sy.cancel();
    var src = (q.querySelector('.qt span, .fib') || q).cloneNode(true);
    src.querySelectorAll('select').forEach(function (x) { x.replaceWith(' blank '); }); src.querySelectorAll('button,b').forEach(function (x) { if (x.tagName === 'BUTTON' || /^\d+\.$/.test(x.textContent.trim())) x.remove(); });
    var txt = src.textContent.replace(/_{2,}/g, ' blank ').replace(/\s+/g, ' ').trim();
    var opts = [].map.call(q.querySelectorAll('.opt span'), function (s, i) { return String.fromCharCode(65 + i) + '. ' + s.textContent; });
    var u = new SpeechSynthesisUtterance(txt + (opts.length ? '. ' + opts.join('. ') : ''));
    var r = $('rate'); u.rate = r ? +r.value || 0.9 : 0.9; u.lang = 'en-US';
    btn.dataset.on = 1; btn.textContent = '⏹'; btn.setAttribute('aria-label', 'Stop reading');
    u.onend = u.onerror = function () { delete btn.dataset.on; btn.textContent = '🔊'; btn.setAttribute('aria-label', 'Read this question aloud'); };
    sy.speak(u);
  }

  function go() {
    css();
    var main = $('main');
    bar = document.createElement('div'); bar.className = 'wls-bar';
    bar.innerHTML = '<span class="c"></span><div class="m" role="progressbar" aria-label="Questions answered" aria-valuemin="0"><i></i></div><span class="sv" aria-live="polite">Answers save on this device</span><button type="button">Review and turn in</button>';
    main.insertBefore(bar, main.firstChild);
    fill = bar.querySelector('i'); cnt = bar.querySelector('.c'); sv = bar.querySelector('.sv');
    bar.querySelector('button').onclick = function () { $('turn').scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(function () { $('turn').click(); }, 400); };
    main.addEventListener('input', function () { update(true); });
    main.addEventListener('change', function () { update(true); });
    $('turn').addEventListener('click', review, true);
    $('turn').addEventListener('click', function () { setTimeout(function () { update(false); }, 1500); });
    if (window.speechSynthesis) document.querySelectorAll('#main .q .qt, #main .q .fib').forEach(function (qt) {
      var q = qt.closest('.q'), b = document.createElement('button'); b.type = 'button'; b.className = 'wls-say'; b.textContent = '🔊'; b.setAttribute('aria-label', 'Read this question aloud');
      b.onclick = function () { say(q, b); }; qt.appendChild(b);
    });
    update(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wait); else wait();
})();

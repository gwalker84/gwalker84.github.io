/* Walker Labs work signals (student side). Loaded by /tests/shared/results.js on every page that turns in graded work,
   and by the Writing Sample and Check-in pages.
   While a student works, it keeps two things for the teacher's "AI Use Signals" page:
   1. COUNTS: time on the page (while it is showing) and time away from it, how many times they left it,
      letters typed into answer boxes, pastes and how many letters were pasted, text that showed up in a box without
      typing (dictation, autofill or a browser extension), copies from the page, and deletes while writing.
   2. A WRITING REPLAY of the answer boxes only: what was added or deleted and when, so the teacher can play back how an
      answer was written and see snapshots of it over time. Nothing outside the answer boxes is recorded (no other
      keys, no other tabs or sites, no clipboard), and name, hour and PIN boxes are skipped.
   Both are kept on this device for this page (so reloading doesn't lose them) and go with the work when it is turned in
   (MW_SIG.take() and MW_SIG.replay()). After turning in they start over for the next try.
   The teacher sees them only once server file v36 is installed. Students never see a flag or a score from this. */
(function () {
  if (window.MW_SIG) return;
  var KEY = 'mwSig:' + location.pathname + location.search;
  var pv = false; try { pv = !!localStorage.getItem('mwPreview'); } catch (e) {} /* "See it as a student" saves nothing */
  var RP_MAX = 30000, OP_MAX = 4000;
  function blank() { return { v: 2, s: Date.now(), act: 0, away: 0, lv: 0, ks: 0, pc: 0, pch: 0, ins: 0, big: 0, cp: 0, dl: 0, rs: 0, n: 0, fi: 0, rp: {}, rsz: 0, rops: 0, rcut: 0 }; }
  function load() { try { var x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (x && x.v === 2 && Date.now() - x.s < 14 * 864e5) return x; } catch (e) {} return null; }
  var S = load(); var had = !!S; S = S || blank(); S.n++;
  function save() { if (pv) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { S.rcut = 1; S.rp = {}; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (x) {} } }
  function now10() { return Math.round((Date.now() - S.s) / 100) / 10; } /* seconds since this try started, to 0.1 s */

  /* ---------- time showing vs. away ---------- */
  var on = document.visibilityState === 'visible', since = Date.now(), awayAt = 0;
  function tick() { var t = Date.now(); if (on && !awayAt) S.act += t - since; since = t; }
  function leave() { if (awayAt) return; tick(); awayAt = Date.now(); S.lv++; }
  function back() { if (!awayAt) return; S.away += Date.now() - awayAt; awayAt = 0; since = Date.now(); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { leave(); on = false; save(); } else { on = true; back(); } });
  window.addEventListener('blur', function () { setTimeout(function () { if (!document.hasFocus() && document.visibilityState === 'visible' && !(document.activeElement && document.activeElement.tagName === 'IFRAME')) leave(); }, 400); });
  window.addEventListener('focus', back);
  addEventListener('pagehide', function () { tick(); if (awayAt) { S.away += Date.now() - awayAt; awayAt = Date.now(); } save(); });

  /* ---------- which boxes are answer boxes ---------- */
  function box(el) {
    if (!el || el.disabled || el.readOnly) return false;
    if (el.tagName === 'TEXTAREA') return !el.closest('.mw-box,.mw-bar');
    if (el.tagName !== 'INPUT') return false;
    var t = (el.getAttribute('type') || 'text').toLowerCase(); if (t !== 'text') return false;
    var id = (el.id || '') + ' ' + (el.name || '') + ' ' + (el.getAttribute('autocomplete') || '');
    return !/(^|\s)(name|nm|hr|hour|pin|search|q|fS)(\s|$)|username|email/i.test(id) && !el.closest('.mw-box,.mw-bar,[role=search]');
  }
  function boxes() { return [].filter.call(document.querySelectorAll('textarea,input'), box); }
  function label(el, k) {
    var qq = el.closest('.q'), qt = qq && qq.querySelector('.qt'), t = qt ? qt.textContent : el.getAttribute('aria-label') || '';
    if (!t && el.id) { var l = document.querySelector('label[for="' + el.id + '"]'); if (l) t = l.textContent; }
    if (!t) { var l2 = el.closest('label'); if (l2) t = l2.textContent; }
    if (!t) { var q = el.closest('.q,.fib,li,fieldset,.card'); if (q) { var h = q.querySelector('.qt,legend,h2,h3,p,b'); t = (h || q).textContent; } }
    t = String(t || '').replace(/\s+/g, ' ').trim();
    return (t || 'Answer box ' + (k + 1)).slice(0, 80);
  }
  var prev = new WeakMap(), keyOf = new WeakMap();
  function kOf(el) { if (keyOf.has(el)) return keyOf.get(el); var k = boxes().indexOf(el); if (k < 0) k = 99; keyOf.set(el, k); return k; }

  /* ---------- the replay log: [start s, position, letters deleted, text added, kind, end s]; kind '' typed, p pasted, x appeared, r already there ---------- */
  function rec(el, was, val, f) {
    if (S.rcut || pv) return;
    var a = 0, pl = was.length, nl = val.length; while (a < pl && a < nl && was[a] === val[a]) a++;
    var b = 0; while (b < pl - a && b < nl - a && was[pl - 1 - b] === val[nl - 1 - b]) b++;
    var del = pl - a - b, ins = val.slice(a, nl - b); if (!del && !ins) return;
    var k = String(kOf(el)), B = S.rp[k] || (S.rp[k] = { q: label(el, +k), o: [] }), o = B.o, L = o[o.length - 1], t = now10();
    if (L && !f && !L[4] && !del && !L[2] && a === L[1] + L[3].length && t - L[5] < 3) { L[3] += ins; L[5] = t; }
    else if (L && !f && !L[4] && del && !ins && !L[3] && a + del === L[1] && t - L[5] < 3) { L[1] = a; L[2] += del; L[5] = t; }
    else { o.push([t, a, del, ins, f || '', t]); S.rops++; }
    S.rsz += ins.length + 12;
    if (S.rsz > RP_MAX || S.rops > OP_MAX) S.rcut = 1;
  }

  /* ---------- answer boxes: typed, pasted, or appeared ---------- */
  var pasting = new WeakMap();
  function len(el) { return String(el.value || '').length; }
  function meet(el) { if (prev.has(el)) return; var v = String(el.value || ''); prev.set(el, v); if (v.length) { S.rs += v.length; rec(el, '', v, 'r'); } } /* text already there: restored from an earlier visit */
  document.addEventListener('focusin', function (e) { if (box(e.target)) meet(e.target); }, true);
  document.addEventListener('beforeinput', function (e) { if (box(e.target)) meet(e.target); }, true);
  document.addEventListener('paste', function (e) { if (box(e.target)) { meet(e.target); pasting.set(e.target, Date.now()); } }, true);
  document.addEventListener('input', function (e) {
    var el = e.target; if (!box(el)) return; meet(el);
    var wasV = prev.get(el), val = String(el.value || ''), d = val.length - wasV.length, it = e.inputType || '';
    var pasted = it === 'insertFromPaste' || it === 'insertFromPasteAsQuotation' || (Date.now() - (pasting.get(el) || 0) < 300 && d > 1);
    pasting.delete(el); prev.set(el, val);
    if (!S.fi) S.fi = Math.max(1, Math.round((Date.now() - S.s) / 1000));
    if (d <= 0) { if (d < 0 || /^delete/.test(it)) S.dl++; rec(el, wasV, val, ''); return; }
    if (pasted) { S.pc++; S.pch += d; rec(el, wasV, val, 'p'); return; }
    if (d > 20 || it === 'insertFromDrop' || it === 'insertFromYank') { S.ins += d; if (d > S.big) S.big = d; rec(el, wasV, val, 'x'); return; } /* a big chunk at once: dictation, autofill, an extension */
    S.ks += d; rec(el, wasV, val, ''); /* typing (phone keyboards type a word at a time, so up to 20 letters counts as typing) */
  }, true);
  document.addEventListener('copy', function () { S.cp++; }, true);
  document.addEventListener('cut', function (e) { if (!box(e.target)) S.cp++; }, true);
  /* text that a script put in a box without any input event */
  function sweep() {
    boxes().forEach(function (el) {
      if (!prev.has(el)) return; var was = prev.get(el), v = String(el.value || ''); if (v === was) return;
      var g = v.length - was.length; if (g > 20) { S.ins += g; if (g > S.big) S.big = g; rec(el, was, v, 'x'); } else rec(el, was, v, '');
      prev.set(el, v);
    });
  }
  setInterval(function () { tick(); sweep(); save(); }, 5000);

  /* ---------- what goes with the work ---------- */
  function written() { var n = 0; boxes().forEach(function (el) { n += String(el.value || '').trim().length; }); return n; }
  window.MW_SIG = {
    /* a short summary of this try (seconds and counts only) */
    take: function () {
      tick(); sweep();
      var r = function (ms) { return Math.round(ms / 1000); };
      return { v: 1, wall: r(Date.now() - S.s), act: r(S.act), away: r(S.away + (awayAt ? Date.now() - awayAt : 0)), lv: S.lv, ks: S.ks, pc: S.pc, pch: S.pch,
        ins: S.ins, big: S.big, cp: S.cp, dl: S.dl, rs: S.rs, wc: written(), vis: S.n, fi: S.fi, re: had ? 1 : 0 };
    },
    /* the writing replay of this try as a short text, or "" when nothing was written */
    replay: function () {
      sweep(); var b = [];
      Object.keys(S.rp).sort(function (x, y) { return x - y; }).forEach(function (k) { var B = S.rp[k]; if (B.o.some(function (op) { return op[3] || op[2]; })) b.push({ q: B.q, o: B.o }); });
      return b.length ? JSON.stringify({ v: 1, t0: S.s, cut: S.rcut ? 1 : 0, b: b }) : '';
    },
    /* start over after the work is turned in */
    reset: function () {
      S = blank(); S.n = 1; had = false; since = Date.now(); awayAt = 0; prev = new WeakMap(); keyOf = new WeakMap();
      boxes().forEach(function (el) { prev.set(el, String(el.value || '')); });
      try { localStorage.removeItem(KEY); } catch (e) {}
    },
    _key: KEY
  };
})();

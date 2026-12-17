/* Walker Labs virtual dissections engine.
   A dissection page loads /shared/game-save.js, this file, then calls DISSECT({ key, name, std, steps:[...] }).
   Step types:
     info  { html, check }                               read a short intro (optionally answer checks)
     label { view, art, parts:[{n,x,y,f,s}], check }     tap a label, then its numbered spot
     cut   { view, art, after, cuts:[{n,pts}], tool, toolQ, toolWhy, done, check }   pick the tool, then trace each cut
     sort  { bins:[{n,d}], items:[[name,bin,why]], check }   put each part in its body system
     lens  { text, check }                                 (eye) drag the lens over the page
     quiz  { qs:[{q,a:[right,...wrong],why}] }             one try per question, can retake
     sheet { prompts:[...] }                               written lab sheet, turn in (saves to Mr. Walker's results)
   Every step can have check:[questions] that appear once its main activity is done.
   Progress saves on this device (localStorage wlDissect:<key>). Scores go to the results sheet through MWGame (lab rows). */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function words(t) { return (String(t || '').trim().match(/\S+/g) || []).length; }

  /* small tool icons (line art, currentColor) */
  var ICON = {
    Scalpel: '<path d="M4 27 L22 18" stroke-width="5"/><path d="M22 18 L36 9 Q38 12 34 16 L24 21Z" fill="currentColor" stroke-width="1.5"/>',
    Scissors: '<circle cx="8" cy="11" r="5"/><circle cx="8" cy="29" r="5"/><path d="M12 14 L36 24 M12 26 L36 16"/>',
    Forceps: '<path d="M4 20 L36 13 M4 20 L36 27"/><path d="M4 20 L10 20"/>',
    Probe: '<path d="M4 20 L16 20" stroke-width="6"/><path d="M16 20 L32 20 Q37 20 36 15"/>'
  };
  function icon(n, px) { return '<svg aria-hidden="true" width="' + (px || 30) + '" height="' + (px || 30) + '" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;flex:none">' + (ICON[n] || '') + '</svg>'; }
  var TOOLS = ['Scalpel', 'Scissors', 'Forceps', 'Probe'];

  /* the dissecting tray behind every picture */
  function tray(w, h, x, y) {
    x = x || 0; y = y || 0;
    return '<defs><linearGradient id="dxWax" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5560"/><stop offset="1" stop-color="#343c46"/></linearGradient>' +
      '<radialGradient id="dxGlow" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#ffffff" stop-opacity=".10"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="16" fill="#262c33"/><rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + (w - 16) + '" height="' + (h - 16) + '" rx="12" fill="url(#dxWax)"/><rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + (w - 16) + '" height="' + (h - 16) + '" rx="12" fill="url(#dxGlow)"/>';
  }

  window.DISSECT = function (D) {
    var app = document.getElementById('app'), KEY = 'wlDissect:' + D.key, N = D.steps.length;
    var S = (function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } })() || {};
    ['p', 'm', 'c', 't', 'q', 's', 'sm', 'l', 'v', 'sh'].forEach(function (k) { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
    if (typeof S.cur !== 'number') S.cur = 0;
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

    var GS = window.MWGame ? window.MWGame({ name: D.name, key: 'dissect-' + D.key, area: 'sci', site: 'Science Lab',
      where: function () { return 'Step ' + (cur + 1) + ' of ' + N + ': ' + D.steps[cur].t; }, notes: notes }) : { answer: function () {}, run: function () {}, box: function () {} };
    var cur = Math.max(0, Math.min(N - 1, S.cur));
    var m = /^#step-(\d+)$/.exec(location.hash); if (m && +m[1] >= 1 && +m[1] <= N) cur = +m[1] - 1;

    /* ---------- scoring ---------- */
    function qKey(i, j, pre) { return i + (pre || 'q') + j; }
    function checksDone(i) { var st = D.steps[i]; return !(st.check || []).some(function (q, j) { return !S.q[qKey(i, j, 'c')]; }); }
    function done(i) {
      var st = D.steps[i], ty = st.type;
      if (ty === 'info') return !!S.v[i] && checksDone(i);
      if (ty === 'label') return (S.p[i] || []).length === st.parts.length && checksDone(i);
      if (ty === 'cut') return (!st.tool || !!S.t[i]) && (S.c[i] || {}).c >= st.cuts.length && checksDone(i);
      if (ty === 'sort') return Object.keys(S.s[i] || {}).length === st.items.length && checksDone(i);
      if (ty === 'lens') return !!S.l[i] && checksDone(i);
      if (ty === 'quiz') return !st.qs.some(function (q, j) { return !S.q[qKey(i, j)]; });
      if (ty === 'sheet') return !!S.turn;
      return false;
    }
    function score() {
      var r = 0, t = 0;
      D.steps.forEach(function (st, i) {
        if (st.type === 'label') { t += st.parts.length; (S.p[i] || []).forEach(function (k) { if ((S.m[i] || []).indexOf(k) < 0) r++; }); }
        if (st.type === 'sort') { t += st.items.length; Object.keys(S.s[i] || {}).forEach(function (k) { if ((S.sm[i] || []).indexOf(+k) < 0) r++; }); }
        if (st.type === 'cut' && st.tool) { t++; if (S.t[i] === 'right') r++; }
        (st.check || []).forEach(function (q, j) { t++; var a = S.q[qKey(i, j, 'c')]; if (a && a.ok) r++; });
        if (st.type === 'quiz') st.qs.forEach(function (q, j) { t++; var a = S.q[qKey(i, j)]; if (a && a.ok) r++; });
      });
      return { r: r, t: t };
    }
    function quizScore() { var r = 0, t = 0; D.steps.forEach(function (st, i) { if (st.type === 'quiz') st.qs.forEach(function (q, j) { t++; var a = S.q[qKey(i, j)]; if (a && a.ok) r++; }); }); return { r: r, t: t }; }
    function labelScore() { var r = 0, t = 0; D.steps.forEach(function (st, i) { if (st.type === 'label') { t += st.parts.length; (S.p[i] || []).forEach(function (k) { if ((S.m[i] || []).indexOf(k) < 0) r++; }); } }); return { r: r, t: t }; }
    function notes() {
      var sc = score(), qs = quizScore(), ls = labelScore(), nd = D.steps.filter(function (s, i) { return done(i); }).length;
      var out = ['Virtual dissection: ' + D.name, 'Steps finished: ' + nd + ' of ' + N, 'Labels right on the first try: ' + ls.r + ' of ' + ls.t, 'Quiz: ' + qs.r + ' of ' + qs.t, 'All checks: ' + sc.r + ' of ' + sc.t];
      D.steps.forEach(function (st, i) { if (st.type === 'sheet') st.prompts.forEach(function (p, j) { var a = String(S.sh[i + '-' + j] || '').trim(); out.push('', 'Lab sheet ' + (j + 1) + ': ' + p, a ? a.slice(0, 600) : '(blank)'); }); });
      return out.join('\n');
    }

    /* ---------- layout ---------- */
    app.innerHTML = '<div class="dx-top"><div class="dx-save" id="dxSave"></div><span class="dx-score" id="dxScore"></span></div>' +
      '<ol class="dx-steps" id="dxSteps" aria-label="Dissection steps"></ol><div id="dxStage"></div>' +
      '<div class="dx-nav"><button id="dxPrev">← Back</button><span id="dxWhere"></span><button class="pri" id="dxNext">Next step →</button></div>';
    GS.box(document.getElementById('dxSave'));
    var stage = document.getElementById('dxStage');
    document.getElementById('dxPrev').onclick = function () { go(cur - 1, true); };
    document.getElementById('dxNext').onclick = function () { go(cur + 1, true); };

    function bar() {
      var sc = score();
      document.getElementById('dxScore').textContent = '✔ ' + sc.r + ' of ' + sc.t + ' right';
      document.getElementById('dxSteps').innerHTML = D.steps.map(function (st, i) {
        var d = done(i);
        return '<li><button class="dx-st' + (d ? ' done' : '') + '" data-i="' + i + '"' + (i === cur ? ' aria-current="step"' : '') + ' aria-label="Step ' + (i + 1) + ': ' + esc(st.t) + (d ? ', done' : '') + '"><i aria-hidden="true">' + (d ? '✓' : i + 1) + '</i>' + esc(st.short || st.t) + '</button></li>';
      }).join('');
      document.getElementById('dxSteps').querySelectorAll('button').forEach(function (b) { b.onclick = function () { go(+b.dataset.i, true); }; });
      document.getElementById('dxPrev').disabled = cur === 0;
      var nx = document.getElementById('dxNext'); nx.hidden = cur === N - 1;
      document.getElementById('dxWhere').textContent = 'Step ' + (cur + 1) + ' of ' + N + (done(cur) ? ' · done ✓' : '');
      var on = document.querySelector('.dx-st[aria-current]'); if (on && on.scrollIntoView) { var p = on.parentNode.parentNode; p.scrollLeft = Math.max(0, on.offsetLeft - p.clientWidth / 2 + on.clientWidth / 2); }
    }
    function go(i, user) {
      if (i < 0 || i >= N) return; cur = i; S.cur = i; save();
      try { history.replaceState(null, '', '#step-' + (i + 1)); } catch (e) {}
      render(); if (user) { var h = stage.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } var top = document.getElementById('dxSteps'); if (top) top.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    }
    function head(st) { return '<div class="dx-head"><span class="dx-kick">Step ' + (cur + 1) + ' of ' + N + (st.kind ? ' · ' + esc(st.kind) : '') + '</span><h2>' + esc(st.t) + '</h2>' + (st.p ? '<p>' + st.p + '</p>' : '') + '</div>'; }
    function changed() { save(); bar(); }

    /* ---------- questions (checks and quiz) ---------- */
    function questions(box, i, qs, pre, after) {
      box.innerHTML = qs.map(function (q, j) {
        var a = S.q[qKey(i, j, pre)], order = a && a.o ? a.o : shuf(q.a.map(function (x, k) { return k; }));
        return '<div class="dx-q" data-j="' + j + '" data-o="' + order.join(',') + '"><p>' + (j + 1) + '. ' + q.q + '</p><div class="dx-opts" role="group" aria-label="Answers for question ' + (j + 1) + '">' +
          order.map(function (k) { var cls = a ? (k === 0 ? 'right' : (k === a.k ? 'wrong' : '')) : ''; return '<button data-k="' + k + '" class="' + cls + '"' + (a ? ' aria-disabled="true"' : '') + '>' + q.a[k] + '</button>'; }).join('') +
          '</div><div class="dx-msg" aria-live="polite">' + (a ? fb(q, a.ok) : '') + '</div></div>';
      }).join('');
      box.onclick = function (e) {
        var b = e.target.closest('button[data-k]'); if (!b) return; var qd = b.closest('.dx-q'), j = +qd.dataset.j, key = qKey(i, j, pre);
        if (S.q[key]) return; var k = +b.dataset.k, ok = k === 0, q = qs[j];
        S.q[key] = { k: k, ok: ok, o: qd.dataset.o.split(',').map(Number) };
        qd.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-disabled', 'true'); if (+x.dataset.k === 0) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        var msg = qd.querySelector('.dx-msg'); msg.className = 'msg dx-msg'; msg.innerHTML = fb(q, ok);
        GS.answer(q.std || D.steps[i].std || D.std, ok); changed(); if (after) after();
      };
    }
    function fb(q, ok) { return '<span class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + q.a[0] + '.') + '</span> ' + (q.why || ''); }
    function checkCard(i) {
      var st = D.steps[i]; if (!st.check || !st.check.length) return '';
      return '<div class="card dx-check" id="dxCheck" hidden><h3>✅ Quick check</h3><div class="dx-qs"></div></div>';
    }
    function showCheck(i, ready) {
      var c = document.getElementById('dxCheck'); if (!c) return; if (!ready) { c.hidden = true; return; }
      if (c.hidden) { c.hidden = false; questions(c.querySelector('.dx-qs'), i, D.steps[i].check, 'c', function () { if (done(i)) finished(i); }); }
    }
    function finished(i) { var w = document.getElementById('dxWhere'); if (w) w.textContent = 'Step ' + (i + 1) + ' of ' + N + ' · done ✓'; }

    /* ---------- svg helpers ---------- */
    function vb(st) { var v = (st.view || '0 0 600 420').split(/\s+/).map(Number); return { x: v[0], y: v[1], w: v[2], h: v[3], s: v.join(' ') }; }
    function unit(svg, V) { var cw = svg.clientWidth || svg.getBoundingClientRect().width || V.w; return V.w / Math.max(200, cw); }
    function svgPt(svg, e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var mtx = svg.getScreenCTM(); return mtx ? p.matrixTransform(mtx.inverse()) : p; }
    function watchSize(svg, fn) { if (window.ResizeObserver) { var w0 = 0, ro = new ResizeObserver(function () { if (!svg.isConnected) { ro.disconnect(); return; } var w = svg.clientWidth; if (Math.abs(w - w0) > 4) { w0 = w; fn(); } }); ro.observe(svg); } }

    /* ---------- render ---------- */
    function render() {
      var st = D.steps[cur]; bar(); stage.innerHTML = '';
      ({ info: rInfo, label: rLabel, cut: rCut, sort: rSort, lens: rLens, quiz: rQuiz, sheet: rSheet })[st.type](st, cur);
    }

    function rInfo(st, i) {
      stage.innerHTML = head(st) + '<div class="dx-grid"><div class="card">' + st.html + '</div><div class="dx-side">' + checkCard(i) + '</div></div>';
      S.v[i] = 1; changed(); showCheck(i, true);
    }

    function rLabel(st, i) {
      var V = vb(st), P = S.p[i] = S.p[i] || [], M = S.m[i] = S.m[i] || [], selL = null, selM = null, flash = null;
      var order = shuf(st.parts.map(function (x, k) { return k; }));
      stage.innerHTML = head(st) + '<div class="dx-grid"><div class="card dx-fig' + (V.w / V.h > 2 ? ' dx-wide' : '') + '"><svg class="dx-svg" viewBox="' + V.s + '" role="group" aria-label="' + esc(st.alt || st.t) + '. Numbered spots to label."></svg></div>' +
        '<div class="dx-side"><div class="card"><h3>🏷️ Labels</h3><p class="dx-note" style="margin:0 0 10px">Tap a label, then tap its numbered spot. You can also tap a spot first.</p><div class="dx-bank"></div>' +
        '<div class="dx-info" aria-live="polite"></div><div class="row" style="margin-top:10px"><button class="dx-hint">💡 Show me where</button><span class="dx-prog dx-note" style="margin:0"></span></div></div>' +
        '<div class="card"><h3>📖 What each part does</h3><ul class="dx-learn"></ul></div>' + checkCard(i) + '</div></div>';
      var svg = stage.querySelector('svg'), bank = stage.querySelector('.dx-bank'), info = stage.querySelector('.dx-info'), learn = stage.querySelector('.dx-learn');
      function say(h) { info.innerHTML = h; }
      function draw() {
        var u = unit(svg, V), r = Math.max(13, Math.min(22, 13 * u)), fs = Math.max(15, Math.min(30, 13.5 * u));
        var R0 = r;
        svg.innerHTML = tray(V.w, V.h, V.x, V.y) + st.art + st.parts.map(function (p, k) {
          /* keep close spots apart on small screens so every spot can still be tapped */
          var nd = Infinity; st.parts.forEach(function (o, j) { if (j !== k) nd = Math.min(nd, Math.hypot(o.x - p.x, o.y - p.y)); });
          var r = Math.min(R0, Math.max(nd / 2 - 1, R0 * 0.6)), hit = Math.max(r, Math.min(R0 + 9, nd / 2));
          var ok = P.indexOf(k) >= 0, sel = selM === k || flash === k, side = p.s || (p.x > V.w * 0.62 ? 'l' : 'r'), dx = side === 'l' ? -(r + 6) : r + 6;
          var lx = p.x + dx, ly = p.y + fs * 0.36, anchor = side === 'l' ? 'end' : 'start';
          if (side === 'u') { lx = p.x; ly = p.y - r - 8; anchor = 'middle'; } if (side === 'd') { lx = p.x; ly = p.y + r + fs; anchor = 'middle'; }
          return '<g class="mk" data-k="' + k + '" tabindex="0" role="button" aria-label="Spot ' + (k + 1) + (ok ? ', labeled ' + esc(p.n) : ', not labeled yet') + '">' +
            '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + hit + '" fill="#000" fill-opacity="0"/>' +
            (sel ? '<circle class="pulse" cx="' + p.x + '" cy="' + p.y + '" r="' + (r + 7) + '" fill="none" stroke="#f2b632" stroke-width="5"/>' : '') +
            '<circle class="ring" cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" fill="' + (ok ? '#18794e' : '#ffffff') + '" stroke="#13202b" stroke-width="2.5"/>' +
            '<text x="' + p.x + '" y="' + (p.y + r * 0.38) + '" text-anchor="middle" font-family="Lexend,sans-serif" font-weight="700" font-size="' + (r * 1.05) + '" fill="' + (ok ? '#fff' : '#13202b') + '" style="pointer-events:none">' + (ok ? '✓' : k + 1) + '</text>' +
            (ok ? '<text class="lbl" x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '" font-size="' + fs + '">' + esc(p.n) + '</text>' : '') + '</g>';
        }).join('');
        bank.innerHTML = order.map(function (k) { var used = P.indexOf(k) >= 0; return '<button data-k="' + k + '" class="' + (used ? 'used' : '') + '"' + (used ? ' aria-disabled="true"' : '') + ' aria-pressed="' + (selL === k) + '">' + esc(st.parts[k].n) + '</button>'; }).join('');
        learn.innerHTML = st.parts.map(function (p, k) { var ok = P.indexOf(k) >= 0; return '<li class="' + (ok ? '' : 'wait') + '"><i>' + (k + 1) + '</i><span>' + (ok ? '<b>' + esc(p.n) + ':</b> ' + p.f : 'Spot ' + (k + 1) + ' is not labeled yet.') + '</span></li>'; }).join('');
        stage.querySelector('.dx-prog').textContent = P.length + ' of ' + st.parts.length + ' labeled';
      }
      function attempt(k, spot) {
        if (k === spot) {
          P.push(k); var first = M.indexOf(k) < 0; GS.answer(st.parts[k].std || st.std || D.std, first);
          say('<b class="ok">✓ ' + esc(st.parts[k].n) + '.</b> ' + st.parts[k].f);
          selL = selM = flash = null; changed(); draw();
          if (P.length === st.parts.length) { var n1 = st.parts.length - M.length; say(info.innerHTML + '<br><b class="ok">All ' + st.parts.length + ' parts labeled, ' + n1 + ' on the first try!</b>' + (st.check ? ' Now answer the quick check.' : ' Go on to the next step.')); showCheck(i, true); if (done(i)) finished(i); }
        } else {
          if (M.indexOf(k) < 0) M.push(k); selM = null; changed();
          say('<b class="bad">Not that spot.</b> Look again for the <b>' + esc(st.parts[k].n) + '</b>. ' + (st.parts[k].h || 'Read what it does, then think about where it would be.'));
          selL = k; draw();
        }
      }
      bank.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return; var k = +b.dataset.k; if (P.indexOf(k) >= 0) return;
        if (selM !== null) return attempt(k, selM);
        selL = selL === k ? null : k; flash = null; draw(); if (selL !== null) say('Now tap the numbered spot for <b>' + esc(st.parts[k].n) + '</b>.');
        var nb = bank.querySelector('[data-k="' + k + '"]'); if (nb) nb.focus();
      };
      function spot(k) {
        if (P.indexOf(k) >= 0) { say('<b>' + esc(st.parts[k].n) + ':</b> ' + st.parts[k].f); return; }
        if (selL !== null) return attempt(selL, k);
        selM = selM === k ? null : k; flash = null; draw(); if (selM !== null) say('Spot ' + (k + 1) + ' picked. Now tap its label.');
      }
      svg.onclick = function (e) { var g = e.target.closest('.mk'); if (g) spot(+g.dataset.k); };
      svg.onkeydown = function (e) { var g = e.target.closest && e.target.closest('.mk'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); var k = +g.dataset.k; spot(k); var ng = svg.querySelector('.mk[data-k="' + k + '"]'); if (ng) ng.focus(); } };
      stage.querySelector('.dx-hint').onclick = function () {
        if (selL === null) { say('Pick a label first, then press <b>Show me where</b>.'); return; }
        if (M.indexOf(selL) < 0) M.push(selL); flash = selL; changed(); draw();
        say('The <b>' + esc(st.parts[selL].n) + '</b> is the flashing spot. Tap it to place the label. (Using a hint means this one does not count as first try.)');
      };
      watchSize(svg, draw); draw();
      if (P.length === st.parts.length) { say('<b class="ok">All parts labeled.</b> Tap any spot to read about it again.'); showCheck(i, true); }
      else say('Pick a label to start.');
    }

    function rCut(st, i) {
      var V = vb(st), C = S.c[i] = S.c[i] || { c: 0, k: 0 }, cutting = false, justDone = false;
      stage.innerHTML = head(st) + '<div class="dx-grid"><div class="card dx-fig' + (V.w / V.h > 2 ? ' dx-wide' : '') + '"><svg class="dx-svg" viewBox="' + V.s + '" role="img" aria-label="' + esc(st.alt || st.t) + '"></svg></div><div class="dx-side">' +
        (st.tool ? '<div class="card"><h3>1. Pick your tool</h3><p style="margin:0 0 10px">' + esc(st.toolQ || 'Which tool should you use for this cut?') + '</p><div class="dx-tools" role="group" aria-label="Tools">' +
          TOOLS.map(function (t) { return '<button data-t="' + t + '">' + icon(t, 28) + ' ' + t + '</button>'; }).join('') + '</div><div class="dx-msg dx-tmsg" aria-live="polite"></div></div>' : '') +
        '<div class="card"><h3>' + (st.tool ? '2. ' : '') + 'Make the cut</h3><p class="dx-clbl" style="margin:0"></p><div class="dx-meter" role="progressbar" aria-label="Cut progress" aria-valuemin="0" aria-valuemax="100"><i></i></div>' +
        '<p class="dx-note">Drag along the dashed line with your finger or mouse, starting at the flashing dot. Or press the Cut button.</p><div class="row" style="margin-top:8px"><button class="pri dx-cutbtn">✂️ Cut</button></div><div class="dx-info" aria-live="polite"></div></div>' +
        checkCard(i) + '</div></div>';
      var svg = stage.querySelector('svg'), info = stage.querySelector('.dx-info'), btn = stage.querySelector('.dx-cutbtn');
      function ready() { return !st.tool || !!S.t[i]; }
      function all() { return C.c >= st.cuts.length; }
      function toolBtns() {
        if (!st.tool) return; var a = S.t[i];
        stage.querySelectorAll('.dx-tools button').forEach(function (b) { b.classList.toggle('right', !!a && b.dataset.t === st.tool); b.classList.toggle('wrong', a === 'wrong' && b.dataset.t === S.tp); if (a) b.setAttribute('aria-disabled', 'true'); });
        if (a) stage.querySelector('.dx-tmsg').innerHTML = toolFb(a === 'right');
      }
      function toolFb(ok) { return '<span class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'Correct: the ' + st.tool.toLowerCase() + '.' : 'Use the ' + st.tool.toLowerCase() + ' here.') + '</span> ' + (st.toolWhy || ''); }
      if (st.tool) stage.querySelector('.dx-tools').onclick = function (e) {
        var b = e.target.closest('button'); if (!b || S.t[i]) return; var ok = b.dataset.t === st.tool;
        S.t[i] = ok ? 'right' : 'wrong'; S.tp = b.dataset.t; GS.answer(st.std || D.std, ok);
        toolBtns(); var mm = stage.querySelector('.dx-tmsg'); mm.className = 'msg dx-msg dx-tmsg'; mm.innerHTML = toolFb(ok); changed(); draw();
        say('Now make the cut: ' + esc(st.cuts[Math.min(C.c, st.cuts.length - 1)].n) + '.');
      };
      function say(h) { info.innerHTML = h; }
      function draw() {
        var u = unit(svg, V), dot = Math.max(6, Math.min(12, 6 * u)), out = tray(V.w, V.h, V.x, V.y);
        if (all()) { out += '<g class="' + (justDone ? 'fadein' : '') + '">' + (st.after || st.art) + '</g>'; svg.innerHTML = out; justDone = false; return; }
        out += st.art;
        st.cuts.forEach(function (cut, ci) {
          var pts = cut.pts, k = ci < C.c ? pts.length : ci === C.c ? C.k : 0;
          if (ci <= C.c && k > 1) out += '<polyline points="' + pts.slice(0, k).join(' ') + '" fill="none" stroke="#5a1c1c" stroke-width="' + (dot * 0.9) + '" stroke-linecap="round" stroke-linejoin="round"/><polyline points="' + pts.slice(0, k).join(' ') + '" fill="none" stroke="#f3c7bd" stroke-width="' + (dot * 0.3) + '" stroke-linecap="round" stroke-linejoin="round"/>';
          if (ci === C.c) {
            out += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#fff" stroke-width="' + (dot * 0.45) + '" stroke-dasharray="' + dot * 1.4 + ' ' + dot * 1.1 + '" stroke-linecap="round" opacity=".9"/>';
            pts.forEach(function (p, pk) { if (pk >= k) out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (pk === k ? dot * 1.25 : dot * 0.55) + '" fill="' + (pk === k ? '#f2b632' : '#ffffff') + '" stroke="#13202b" stroke-width="1.5"' + (pk === k ? ' class="pulse"' : '') + '/>'; });
            var tip = pts[Math.max(0, k - 1)], tsz = dot * 4.2;
            if (k > 0) out += '<g transform="translate(' + (tip[0] + dot) + ' ' + (tip[1] - tsz - dot * 0.5) + ') scale(' + (tsz / 40) + ')" color="#ffffff" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none"><g stroke="#13202b" stroke-width="7" opacity=".6">' + (ICON[st.cutIcon || st.tool || 'Scissors'] || '') + '</g>' + (ICON[st.cutIcon || st.tool || 'Scissors'] || '') + '</g>';
          }
        });
        svg.innerHTML = out;
      }
      function meter() {
        var tot = 0, got = 0; st.cuts.forEach(function (c, ci) { tot += c.pts.length; got += ci < C.c ? c.pts.length : ci === C.c ? C.k : 0; });
        var pc = all() ? 100 : Math.round(100 * got / tot), mt = stage.querySelector('.dx-meter'); mt.querySelector('i').style.width = pc + '%'; mt.setAttribute('aria-valuenow', pc);
        stage.querySelector('.dx-clbl').innerHTML = all() ? '<b class="ok">All cuts done.</b>' : '<b>Cut ' + (C.c + 1) + ' of ' + st.cuts.length + ':</b> ' + esc(st.cuts[C.c].n);
        btn.disabled = all();
      }
      function advance(n) {
        if (all()) return; var pts = st.cuts[C.c].pts; C.k = Math.min(pts.length, C.k + n);
        if (C.k >= pts.length) {
          C.c++; C.k = 0;
          if (all()) { justDone = true; say('<b class="ok">✓ Cut finished.</b> ' + (st.done || '')); showCheck(i, true); if (done(i)) finished(i); cutting = false; }
          else say('<b class="ok">✓ Nice cut.</b> Next: ' + esc(st.cuts[C.c].n) + '.');
        }
        changed(); draw(); meter();
      }
      function track(e) {
        var p = svgPt(svg, e), u = unit(svg, V), R = Math.max(22, 22 * u), pts = st.cuts[C.c].pts, moved = 0;
        for (var guard = 0; guard < 4 && !all(); guard++) {
          var a = pts[C.k], b = pts[C.k + 1];
          if (a && Math.hypot(p.x - a[0], p.y - a[1]) < R) { moved = 1; } else if (C.k > 0 && b && Math.hypot(p.x - b[0], p.y - b[1]) < R) { moved = 2; } else break;
          advance(moved); if (all() || C.k === 0) break; pts = st.cuts[C.c].pts;
        }
      }
      svg.addEventListener('pointerdown', function (e) {
        if (all()) return; if (!ready()) { say('Pick your tool first.'); return; }
        cutting = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); track(e);
      });
      svg.addEventListener('pointermove', function (e) { if (cutting && !all()) track(e); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { svg.addEventListener(t, function () { cutting = false; }); });
      btn.onclick = function () { if (!ready()) { say('Pick your tool first.'); return; } advance(2); };
      watchSize(svg, draw); draw(); meter(); toolBtns();
      if (all()) { say('<b class="ok">✓ Cut finished.</b> ' + (st.done || '')); showCheck(i, true); }
      else if (!ready()) say('Pick your tool first.');
      else say('Start at the flashing dot.');
    }

    function rSort(st, i) {
      var A = S.s[i] = S.s[i] || {}, MS = S.sm[i] = S.sm[i] || [], sel = null, order = shuf(st.items.map(function (x, k) { return k; }));
      stage.innerHTML = head(st) + '<div class="card"><h3>🧩 Parts to sort</h3><p class="dx-note" style="margin:0 0 10px">Tap a part, then tap the body system it belongs to.</p><div class="dx-bank"></div><div class="dx-msg dx-sinfo" aria-live="polite" style="margin-top:10px"></div></div>' +
        '<div class="dx-bins" style="margin-top:14px"></div><div class="dx-side" style="margin-top:14px">' + checkCard(i) + '</div>';
      var bank = stage.querySelector('.dx-bank'), bins = stage.querySelector('.dx-bins'), msg = stage.querySelector('.dx-sinfo');
      function draw() {
        bank.innerHTML = order.map(function (k) { var used = A[k] != null; return used ? '' : '<button data-k="' + k + '" aria-pressed="' + (sel === k) + '">' + esc(st.items[k][0]) + '</button>'; }).join('') || '<p class="ok" style="margin:0;font-weight:700">✓ Every part is sorted.</p>';
        bins.innerHTML = st.bins.map(function (b, bi) {
          var got = st.items.map(function (it, k) { return A[k] === bi ? '<span>' + esc(it[0]) + '</span>' : ''; }).join('');
          return '<button class="dx-bin' + (sel !== null ? ' ready' : '') + '" data-b="' + bi + '"><b>' + esc(b.n) + '</b><small>' + esc(b.d) + '</small><span class="got">' + got + '</span></button>';
        }).join('');
      }
      bank.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var k = +b.dataset.k; sel = sel === k ? null : k; draw(); var nb = bank.querySelector('[data-k="' + k + '"]'); if (nb) nb.focus(); if (sel !== null) { msg.className = 'dx-msg dx-sinfo'; msg.innerHTML = 'Where does the <b>' + esc(st.items[k][0]) + '</b> go? Tap a system.'; } };
      bins.onclick = function (e) {
        var b = e.target.closest('.dx-bin'); if (!b) return; if (sel === null) { msg.className = 'dx-msg dx-sinfo'; msg.innerHTML = 'Tap a part first.'; return; }
        var bi = +b.dataset.b, it = st.items[sel], right = st.bins.findIndex(function (x) { return x.n === it[1]; }), ok = bi === right;
        msg.className = 'msg dx-msg dx-sinfo';
        if (ok) { A[sel] = bi; GS.answer(st.std || D.std, MS.indexOf(sel) < 0); msg.innerHTML = '<span class="ok">✓ ' + esc(it[0]) + ': ' + esc(it[1]) + ' system.</span> ' + (it[2] || ''); sel = null; }
        else { if (MS.indexOf(sel) < 0) MS.push(sel); msg.innerHTML = '<span class="bad">Not the ' + esc(st.bins[bi].n) + ' system.</span> Think about the job the <b>' + esc(it[0]) + '</b> does, then try again.'; }
        changed(); draw();
        if (Object.keys(A).length === st.items.length) { showCheck(i, true); if (done(i)) finished(i); }
      };
      draw(); if (Object.keys(A).length === st.items.length) showCheck(i, true);
    }

    function rLens(st, i) {
      stage.innerHTML = head(st) + '<div class="dx-grid"><div class="card"><div class="dx-lensbox" id="dxLB"><div class="tx">' + st.text + '</div><div class="dx-lens" id="dxLens" tabindex="0" role="slider" aria-label="Cow eye lens. Drag it, or use the arrow keys to move it over the words." aria-valuetext="lens over the page"><div class="in" aria-hidden="true">' + st.text + '</div></div></div>' +
        '<p class="dx-note">Drag the lens over the words. Keyboard: tab to the lens and use the arrow keys.</p></div><div class="dx-side"><div class="card"><h3>👀 What do you see?</h3><div class="dx-info" aria-live="polite">Move the lens across at least three lines of words.</div></div>' + checkCard(i) + '</div></div>';
      var box = document.getElementById('dxLB'), lens = document.getElementById('dxLens'), inner = lens.querySelector('.in'), Z = st.zoom || 1.8, x = 30, y = 40, seen = {}, dragging = false, ox = 0, oy = 0;
      function place() {
        var bw = box.clientWidth, bh = box.clientHeight, lw = lens.offsetWidth; x = Math.max(-lw / 3, Math.min(bw - lw * 2 / 3, x)); y = Math.max(-lw / 3, Math.min(bh - lw * 2 / 3, y));
        lens.style.left = x + 'px'; lens.style.top = y + 'px'; inner.style.width = bw + 'px';
        var cx = x + lw / 2, cy = y + lw / 2; inner.style.transform = 'translate(' + (lw / 2 - cx * Z) + 'px,' + (lw / 2 - cy * Z) + 'px) scale(' + Z + ')';
        seen[Math.round(cy / 25)] = 1;
        if (!S.l[i] && Object.keys(seen).length >= 4) { S.l[i] = 1; changed(); stage.querySelector('.dx-info').innerHTML = '<b class="ok">The words look bigger!</b> ' + (st.done || ''); showCheck(i, true); if (done(i)) finished(i); }
      }
      lens.addEventListener('pointerdown', function (e) { dragging = true; lens.setPointerCapture(e.pointerId); ox = e.clientX - x; oy = e.clientY - y; lens.style.cursor = 'grabbing'; e.preventDefault(); });
      lens.addEventListener('pointermove', function (e) { if (!dragging) return; x = e.clientX - ox; y = e.clientY - oy; place(); });
      ['pointerup', 'pointercancel'].forEach(function (t) { lens.addEventListener(t, function () { dragging = false; lens.style.cursor = ''; }); });
      lens.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key]; if (d) { e.preventDefault(); x += d[0]; y += d[1]; place(); } });
      if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (!box.isConnected) { ro.disconnect(); return; } place(); }); ro.observe(box); }
      place(); if (S.l[i]) { stage.querySelector('.dx-info').innerHTML = '<b class="ok">The words look bigger!</b> ' + (st.done || ''); showCheck(i, true); }
    }

    function rQuiz(st, i) {
      stage.innerHTML = head(st) + '<div class="card" style="max-width:860px"><div class="dx-qs"></div><div class="dx-info dx-qsum" aria-live="polite"></div><div class="row" style="margin-top:10px"><button class="dx-retake" hidden>↺ Take the quiz again</button></div></div>';
      var box = stage.querySelector('.dx-qs');
      function sum() {
        var r = 0, n = 0; st.qs.forEach(function (q, j) { var a = S.q[qKey(i, j)]; if (a) { n++; if (a.ok) r++; } });
        stage.querySelector('.dx-qsum').innerHTML = n < st.qs.length ? n + ' of ' + st.qs.length + ' answered.' : '<b>Your score: ' + r + ' of ' + st.qs.length + '.</b> ' + (r === st.qs.length ? '🏆 Perfect!' : r / st.qs.length >= 0.7 ? 'Nice work.' : 'Look back at the steps, then try again.');
        stage.querySelector('.dx-retake').hidden = n < st.qs.length;
        return { r: r, n: n };
      }
      questions(box, i, st.qs, 'q', function () { var s = sum(); if (s.n === st.qs.length) { GS.run(D.name + ' quiz: ' + s.r + ' of ' + st.qs.length); finished(i); } });
      stage.querySelector('.dx-retake').onclick = function () { st.qs.forEach(function (q, j) { delete S.q[qKey(i, j)]; }); changed(); rQuiz(st, i); };
      sum();
    }

    function rSheet(st, i) {
      var sc = score(), qs = quizScore(), ls = labelScore(), left = D.steps.map(function (s, k) { return k; }).filter(function (k) { return k !== i && !done(k); });
      stage.innerHTML = head(st) + '<div class="dx-grid"><div class="card dx-sheet"><h3>✍️ Lab sheet</h3><p class="dx-note" style="margin:0">Answer in complete sentences. Your answers save on this device as you type.</p>' +
        st.prompts.map(function (p, j) { var id = 'dxA' + j, v = S.sh[i + '-' + j] || ''; return '<label for="' + id + '">' + (j + 1) + '. ' + p + '</label><textarea id="' + id + '" data-j="' + j + '">' + esc(v) + '</textarea><div class="wc" id="' + id + 'w">' + words(v) + ' words</div>'; }).join('') +
        '<div class="row" style="margin-top:16px"><button class="pri dx-turn">📤 Turn in my lab sheet</button><button class="dx-print">🖨️ Print</button></div><div class="dx-turnmsg" aria-live="polite"></div></div>' +
        '<div class="dx-side"><div class="card"><h3>📊 Your results</h3><table class="dx-sum"><tbody>' +
        '<tr><td>Steps finished</td><td>' + D.steps.filter(function (s, k) { return k === i ? false : done(k); }).length + ' of ' + (N - 1) + '</td></tr>' +
        '<tr><td>Labels right on the first try</td><td>' + ls.r + ' of ' + ls.t + '</td></tr><tr><td>Quiz</td><td>' + qs.r + ' of ' + qs.t + '</td></tr><tr><td>All checks</td><td>' + sc.r + ' of ' + sc.t + '</td></tr></tbody></table>' +
        (left.length ? '<div class="dx-warn"><b>Still to finish:</b><br>' + left.map(function (k) { return '<button data-go="' + k + '">' + (k + 1) + '. ' + esc(D.steps[k].short || D.steps[k].t) + '</button>'; }).join('') + '</div>' : '<p class="ok" style="font-weight:700;margin:10px 0 0">✓ Every step is done.</p>') +
        '</div></div></div>';
      stage.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { go(+b.dataset.go, true); }; });
      var t; stage.querySelectorAll('textarea').forEach(function (ta) { ta.oninput = function () { var j = +ta.dataset.j; S.sh[i + '-' + j] = ta.value.slice(0, 2000); document.getElementById('dxA' + j + 'w').textContent = words(ta.value) + ' words'; clearTimeout(t); t = setTimeout(save, 400); }; });
      var tm = stage.querySelector('.dx-turnmsg'), sure = false;
      function turnedMsg() { if (S.turn) tm.innerHTML = '<div class="dx-turned">✅ Turned in ' + new Date(S.turn).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '. You can change your answers and turn in again.</div>'; }
      stage.querySelector('.dx-turn').onclick = function () {
        save(); var blank = st.prompts.filter(function (p, j) { return words(S.sh[i + '-' + j]) < 3; }).length, stu = GS.student ? GS.student() : null;
        if (!stu) { tm.innerHTML = '<div class="dx-warn">Sign in first so Mr. Walker gets your lab sheet. Use the <b>Sign in</b> button at the top of the page.</div>'; var s = document.getElementById('dxSave'); if (s) s.scrollIntoView({ block: 'center' }); return; }
        if ((blank || left.length) && !sure) { sure = true; tm.innerHTML = '<div class="dx-warn">' + (blank ? blank + ' lab sheet answer' + (blank > 1 ? 's are' : ' is') + ' still blank or very short. ' : '') + (left.length ? left.length + ' step' + (left.length > 1 ? 's are' : ' is') + ' not finished. ' : '') + 'Press <b>Turn in</b> again to turn it in anyway.</div>'; return; }
        sure = false; S.turn = Date.now(); changed(); GS.run('Lab sheet turned in (' + qs.r + '/' + qs.t + ' quiz)'); turnedMsg();
      };
      stage.querySelector('.dx-print').onclick = function () { save(); printSheet(st, i); };
      turnedMsg();
    }

    function printSheet(st, i) {
      var p = document.getElementById('dxPrint'); if (!p) { p = document.createElement('div'); p.id = 'dxPrint'; document.body.appendChild(p); }
      var stu = GS.student ? GS.student() : null, qs = quizScore(), ls = labelScore();
      p.innerHTML = '<h1>' + esc(D.name) + ': Lab Sheet</h1><p>Name: <b>' + esc(stu ? stu.name : '______________________') + '</b> &nbsp; Hour: <b>' + esc(stu && stu.hour ? stu.hour : '_____') + '</b> &nbsp; Date: ' + new Date().toLocaleDateString() + '</p>' +
        '<table><tr><td>Labels right on the first try</td><td>' + ls.r + ' of ' + ls.t + '</td></tr><tr><td>Quiz</td><td>' + qs.r + ' of ' + qs.t + '</td></tr></table>' +
        D.steps.filter(function (s) { return s.type === 'label'; }).map(function (s) { return '<h2>' + esc(s.t) + '</h2><table>' + s.parts.map(function (x) { return '<tr><td><b>' + esc(x.n) + '</b></td><td>' + x.f + '</td></tr>'; }).join('') + '</table>'; }).join('') +
        '<h2>Lab sheet</h2>' + st.prompts.map(function (q, j) { return '<p style="margin:10px 0 4px"><b>' + (j + 1) + '. ' + q + '</b></p><div class="a">' + esc(S.sh[i + '-' + j] || '') + '</div>'; }).join('');
      var kit = document.getElementById('wlkCss'); if (kit) kit.disabled = true; document.body.classList.add('dx-printing');
      function undo() { document.body.classList.remove('dx-printing'); if (kit) kit.disabled = false; removeEventListener('afterprint', undo); }
      addEventListener('afterprint', undo); window.print(); setTimeout(function () { if (!matchMedia('print').matches) undo(); }, 1500);
    }

    addEventListener('hashchange', function () { var mm = /^#step-(\d+)$/.exec(location.hash); if (mm && +mm[1] - 1 !== cur && +mm[1] >= 1 && +mm[1] <= N) go(+mm[1] - 1, false); });
    render();
  };

  /* ---------- shared steps ---------- */
  DISSECT.tray = tray;
  DISSECT.icon = icon;
  /* tools and safety: the same first step for every dissection */
  DISSECT.toolsStep = function () {
    return { type: 'label', short: 'Tools & safety', kind: 'Get ready', t: 'Tools and safety', std: '', view: '0 0 600 400', alt: 'A dissecting tray with tools: scalpel, scissors, forceps, probe, pins, goggles and gloves',
      p: 'Scientists use the same few tools for every dissection. Label each one and read what it is for. In a real lab, wear goggles and gloves, cut <b>away</b> from your body, and wash your hands when you finish.',
      art: '<g stroke-linecap="round" stroke-linejoin="round">' +
        /* scalpel */ '<rect x="44" y="64" width="150" height="13" rx="6" fill="#9aa4ae" stroke="#5f6a74" stroke-width="2"/><path d="M60 70 H180" stroke="#7c8792" stroke-width="2" stroke-dasharray="3 5"/><path d="M192 64 L244 62 Q262 66 252 78 L192 77 Z" fill="#dfe6ec" stroke="#8b96a0" stroke-width="2"/>' +
        /* scissors */ '<circle cx="62" cy="128" r="15" fill="none" stroke="#e0752d" stroke-width="7"/><circle cx="62" cy="168" r="15" fill="none" stroke="#e0752d" stroke-width="7"/><path d="M76 134 L148 148 L236 142" fill="none" stroke="#c7cfd6" stroke-width="9"/><path d="M76 162 L148 148 L236 152" fill="none" stroke="#aeb7c0" stroke-width="9"/><circle cx="148" cy="148" r="5" fill="#6d7780"/>' +
        /* forceps */ '<path d="M46 222 L238 208" stroke="#c7cfd6" stroke-width="8" fill="none"/><path d="M46 222 L238 236" stroke="#aeb7c0" stroke-width="8" fill="none"/><path d="M40 222 h12" stroke="#8b96a0" stroke-width="12"/><path d="M226 210 l10 -1 M226 235 l10 1" stroke="#6d7780" stroke-width="3"/>' +
        /* probe */ '<rect x="44" y="283" width="110" height="16" rx="7" fill="#3f7dd6" stroke="#244f91" stroke-width="2"/><path d="M154 291 H238 Q250 291 249 280" fill="none" stroke="#c7cfd6" stroke-width="6"/>' +
        /* pins + tray corner */ '<rect x="300" y="170" width="270" height="200" rx="12" fill="#2a3038" stroke="#1d2228" stroke-width="3"/><text x="435" y="352" text-anchor="middle" font-family="Lexend,sans-serif" font-size="13" fill="#8b96a0">wax</text>' +
        '<path d="M360 220 l18 24 M420 205 l14 26 M520 230 l-12 24 M490 310 l12 22" stroke="#d9dee3" stroke-width="3"/><circle cx="360" cy="220" r="7" fill="#e84a5f"/><circle cx="420" cy="205" r="7" fill="#f2b632"/><circle cx="520" cy="230" r="7" fill="#4caf50"/><circle cx="490" cy="310" r="7" fill="#3f7dd6"/>' +
        /* goggles */ '<path d="M318 72 Q330 44 380 46 Q404 52 412 62 Q420 52 444 46 Q494 44 506 72 Q510 104 470 108 Q436 108 420 86 Q404 108 372 108 Q314 106 318 72Z" fill="#9fd3e8" fill-opacity=".55" stroke="#2f6f8f" stroke-width="5"/><path d="M318 74 L292 80 M506 74 L532 80" stroke="#2f6f8f" stroke-width="7"/>' +
        /* glove */ '<path d="M548 138 L548 92 Q548 84 554 84 Q560 84 560 92 L560 72 Q560 64 566 64 Q572 64 572 72 L572 68 Q572 60 578 60 Q584 60 584 68 L584 76 Q584 70 589 70 Q594 70 594 78 L594 118 Q594 138 578 146 L578 160 L552 160 Z" fill="#8b6bd8" stroke="#563d9c" stroke-width="3"/>' +
        '</g>',
      parts: [
        { n: 'Scalpel', x: 232, y: 70, f: 'A very sharp blade for the first small cut through tough tissue. Always cut away from your body.' },
        { n: 'Scissors', x: 212, y: 147, f: 'Cut through skin, muscle, and tissue. Most dissection cuts are made with scissors.' },
        { n: 'Forceps', x: 205, y: 222, f: 'Tweezers for lifting, holding, and pulling back small parts.' },
        { n: 'Probe', x: 214, y: 291, f: 'A blunt tool for pointing at, pushing aside, and separating parts without cutting them.' },
        { n: 'Dissecting pins', x: 420, y: 205, f: 'Hold the specimen and flaps of skin open in the tray.', s: 'r' },
        { n: 'Dissecting tray', x: 470, y: 270, f: 'A pan with soft wax in the bottom. It holds the specimen and catches fluids.' },
        { n: 'Safety goggles', x: 412, y: 84, f: 'Protect your eyes from splashes of the liquid used to preserve specimens.', s: 'd' },
        { n: 'Gloves', x: 571, y: 118, f: 'Protect your skin from the preserving chemicals.', s: 'l' }
      ],
      check: [
        { q: 'Which way should you always move a scalpel or scissors?', a: ['Away from your body and away from other people', 'Toward your body so you can see better', 'Quickly, so the cut is finished sooner', 'It does not matter which way'], why: 'Cutting away from yourself and others keeps a slip from turning into a cut finger.' },
        { q: 'You want to gently move an organ aside to see what is under it. Which tool is best?', a: ['Probe', 'Scalpel', 'Scissors', 'Dissecting pin'], why: 'A probe is blunt, so it can move and separate parts without cutting them.' }
      ] };
  };
})();

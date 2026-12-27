/* Thistlereach: timers you can see. Cooldowns between heals show on the hotbar and in a row above it (healing
   potions, bandages being put on, spells), and poisons show how long they last: on you, on the creature you
   target and its health bar, and how many hits the poison on your weapon has left. */
(function () {
'use strict';
var TR = window.TR, G = TR.G;
var TM = TR.timers = {};
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
var css = el('style');
css.textContent = '#timers{position:fixed;left:50%;bottom:74px;transform:translateX(-50%);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;pointer-events:none;z-index:2;max-width:94vw}' +
  '#timers .tmr{background:#120e0ad9;border:1px solid #fff3;border-radius:999px;padding:3px 9px 3px 7px;color:#f3ead8;font:600 12px Lexend,system-ui,sans-serif;display:flex;align-items:center;gap:5px;white-space:nowrap}' +
  '#timers .tmr b{font-variant-numeric:tabular-nums;color:#ffe9a8}#timers .tmr.bad{border-color:#9bff5a88}#timers .tmr.bad b{color:#b8ff8a}' +
  '#timers .tmr i{display:block;width:34px;height:4px;border-radius:2px;background:#0008;overflow:hidden}#timers .tmr i u{display:block;height:100%;background:#ffd34d}#timers .tmr.bad i u{background:#9bff5a}' +
  '.hs .cdv{position:absolute;inset:0;border-radius:8px;pointer-events:none;display:flex;align-items:center;justify-content:center;font:700 15px Lexend,system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000}' +
  'body.touch #timers{bottom:60px}body.title #timers{display:none}' +
  '@media (max-width:700px){#timers,body.touch #timers{left:auto;right:8px;top:104px;bottom:auto;transform:none;flex-direction:column;align-items:flex-end;gap:4px}#timers .tmr .nm{display:none}#timers .tmr i{width:26px}}' +
  '#target .ptm{display:block;white-space:nowrap;color:#b8ff8a;font-size:12px;font-weight:600;margin:1px 0 2px}';
document.head.appendChild(css);
var box = null;
function ensure() { if (!box) { box = el('div'); box.id = 'timers'; box.setAttribute('aria-live', 'off'); document.body.appendChild(box); } return box; }
function secs(t) { return t >= 10 ? Math.ceil(t) + 's' : (Math.ceil(t * 10) / 10).toFixed(1) + 's'; }

/* what is counting down right now */
function list() {
  var p = G.p, out = []; if (!p || p.dead) return out;
  if (p.potCd > G.now) out.push({ k: 'pot', icon: '🧪', name: 'Next healing potion', left: p.potCd - G.now, max: 8 });
  if (p.act && p.act.kind === 'bandage') out.push({ k: 'band', icon: '🩹', name: 'Bandage healing in', left: p.act.until - G.now, max: Math.max(0.1, p.act.until - (p.act.start || G.now)) });
  if (p.castCd > G.now && p.castCd - G.now < 5) out.push({ k: 'cast', icon: '✨', name: 'Next spell', left: p.castCd - G.now, max: 1.1 });
  if (p.poisonT > G.now) out.push({ k: 'poison', icon: '☠️', name: 'Poisoned', left: p.poisonT - G.now, max: 8, bad: 1 });
  if (p.coat && p.coat.n > 0) out.push({ k: 'coat', icon: '🗡️', name: 'Poison on your weapon', hits: p.coat.n, bad: 1 });
  return out;
}
TM.list = list;
var lastKey = '';
function drawRow() {
  var l = list(), b = ensure(), key = l.map(function (q) { return q.k + (q.hits !== undefined ? q.hits : Math.ceil(q.left * 10)); }).join('|');
  if (key === lastKey) return; lastKey = key;
  b.innerHTML = '';
  l.forEach(function (q) {
    var c = el('div', 'tmr' + (q.bad ? ' bad' : '')); c.appendChild(el('span', '', q.icon)); c.appendChild(el('span', 'nm', q.name)); c.title = q.name;
    if (q.hits !== undefined) c.appendChild(el('b', '', q.hits + (q.hits === 1 ? ' hit' : ' hits')));
    else { var bar = el('i'), u = el('u'); u.style.width = Math.max(0, Math.min(100, 100 * q.left / q.max)) + '%'; bar.appendChild(u); c.appendChild(bar); c.appendChild(el('b', '', secs(Math.max(0, q.left)))); }
    b.appendChild(c);
  });
}

/* cooldowns drawn over the hotbar buttons */
function slotCd(h) {
  var p = G.p; if (!h) return null;
  if (h.i === 'pot_heal' || h.i === 'pot_greatheal') return p.potCd > G.now ? { left: p.potCd - G.now, max: 8 } : null;
  if (h.i === 'bandage') return p.act && p.act.kind === 'bandage' ? { left: p.act.until - G.now, max: Math.max(0.1, p.act.until - (p.act.start || G.now)) } : null;
  if (h.s) return p.castCd > G.now && p.castCd - G.now < 5 ? { left: p.castCd - G.now, max: 1.1 } : null;
  return null;
}
function drawHot() {
  var p = G.p, hot = document.getElementById('hot'); if (!hot || !p || !p.hot) return;
  var bs = hot.querySelectorAll('.hs');
  for (var i = 0; i < bs.length; i++) {
    var b = bs[i], k = +b.dataset.k, cd = slotCd(p.hot[k]), ov = b.querySelector('.cdv');
    if (!cd) { if (ov) ov.remove(); continue; }
    if (!ov) { ov = el('span', 'cdv'); ov.setAttribute('aria-hidden', 'true'); b.appendChild(ov); }
    var f = Math.max(0, Math.min(1, cd.left / cd.max)), deg = Math.round(f * 360);
    ov.style.background = 'conic-gradient(rgba(0,0,0,.62) ' + deg + 'deg, rgba(0,0,0,.12) ' + deg + 'deg)';
    var t = cd.left >= 1 ? String(Math.ceil(cd.left)) : cd.left.toFixed(1); if (ov.textContent !== t) ov.textContent = t;
  }
}

/* poison on your target: on the target bar, and on pinned health bars */
TM.mobPoison = function (e) { return e && e.hp > 0 && e.poisonT > 0 ? e.poisonT : 0; };
function drawTarget() {
  var te = document.getElementById('target'); if (!te) return;
  var s = te.querySelector('.ptm'), t = G.target, left = TM.mobPoison(t);
  if (!left) { if (s) s.remove(); return; }
  if (!s) { s = el('span', 'ptm'); var bar = te.querySelector('.bar'); te.insertBefore(s, bar); }
  var txt = '☠️ Poisoned ' + secs(left); if (s.textContent !== txt) { s.textContent = txt; s.setAttribute('aria-label', 'Poisoned for ' + Math.ceil(left) + ' more seconds'); }
}
function drawBars() {
  if (!TR.hbars) return;
  TR.hbars.list().forEach(function (b) {
    if (!b.hs || b.kind !== 'mob') return;
    var left = TM.mobPoison(b.e), base = b.hs.textContent.replace(/ · ☠️ .*$/, '');
    var want = left ? base + ' · ☠️ ' + secs(left) : base;
    if (b.hs.textContent !== want) b.hs.textContent = want;
  });
}
setInterval(function () {
  if (!G.p || document.body.classList.contains('title')) { if (box) { box.innerHTML = ''; lastKey = ''; } return; }
  drawRow(); drawHot(); drawTarget(); drawBars();
}, 100);
// say when a heal is ready again
var wasCd = false;
setInterval(function () {
  var p = G.p; if (!p) return; var on = p.potCd > G.now;
  if (wasCd && !on && !p.dead && TR.count('pot_heal') + TR.count('pot_greatheal') > 0) TR.msg('🧪 You can drink another healing potion.', 'info');
  wasCd = on;
}, 250);
})();

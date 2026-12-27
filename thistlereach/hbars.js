/* Thistlereach: health bars you can pull off creatures. Drag a monster, pet or friend out onto the screen and
   let go to get a small health bar for it. Drag bars anywhere, tap one to target that creature (tap again to
   attack), and close them with ×. P or the 📌 button on the target bar pins your current target. */
(function () {
'use strict';
var TR = window.TR, G = TR.G;
var HB = TR.hbars = {}, MAX = 8, bars = [], box = null, ghost = null;
function msg(t, k) { TR.msg(t, k || 'info'); }
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }

var css = el('style');
css.textContent = '#hbars{position:fixed;inset:0;pointer-events:none;z-index:3}' +
  '.hbar{position:absolute;width:168px;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;background:#120e0ae6;border:1px solid #fff3;border-radius:9px;padding:5px 8px 6px;color:#f3ead8;font:600 12px Lexend,system-ui,sans-serif;box-shadow:0 2px 8px #0008;cursor:grab}' +
  '.hbar.on{border-color:#ffd34d;box-shadow:0 0 0 2px #ffd34d88,0 2px 8px #0008}' +
  '.hbar.gone{opacity:.55}' +
  '.hbar .hbn{display:flex;align-items:center;gap:4px;margin-bottom:4px;padding-right:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.hbar .hbb{height:9px;border-radius:5px;background:#0008;overflow:hidden}.hbar .hbb i{display:block;height:100%;width:100%;border-radius:5px;transition:width .15s}' +
  '.hbar button.hbx{position:absolute;right:3px;top:2px;width:24px;height:22px;border:0;border-radius:6px;background:transparent;color:#f3ead8;font-size:15px;line-height:20px;cursor:pointer;padding:0;min-width:0;min-height:0;box-shadow:none}' +
  '.hbar button.hbx:hover,.hbar button.hbx:focus-visible{background:#fff2}' +
  '.hbar .hbs{font-size:10px;font-weight:500;color:#cdbf9f;margin-top:3px;min-height:12px}' +
  '.hbar.ghost{opacity:.8;pointer-events:none;cursor:grabbing}' +
  'body.touch .hbar{width:180px;padding:7px 9px 8px}body.touch .hbar button.hbx{width:30px;height:28px;font-size:17px}' +
  'body.title #hbars{display:none}' +
  '#target button.pin{margin-left:6px;border:0;background:#fff2;color:#fff;border-radius:6px;font-size:12px;padding:1px 6px;cursor:pointer;vertical-align:middle;width:auto;height:auto;min-width:0;min-height:0;box-shadow:none;line-height:16px}';
document.head.appendChild(css);
function ensureBox() { if (!box) { box = el('div'); box.id = 'hbars'; box.setAttribute('aria-label', 'Pinned health bars'); document.body.appendChild(box); } return box; }

/* what a bar points at */
function liveMob(b) { return b.e && G.map && G.map.mobs.indexOf(b.e) >= 0 && b.e.hp > 0 ? b.e : null; }
function liveFriend(b) { var N = TR.net; if (!N || !N.on || !N.remotes) return null; var r = N.remotes[b.rid]; return r && G.map && r.map === G.map.id ? r : null; }
function info(b) {
  if (b.kind === 'friend') {
    var r = liveFriend(b); if (!r) return { name: b.name, f: 0, col: '#5ad06a', note: 'Not close by', gone: true };
    return { name: r.n || b.name, f: Math.max(0, Math.min(1, (r.hp || 0) / (r.mh || 1))), col: '#5ad06a', note: r.dead ? 'Fallen: tap to bring back' : 'Tap to bandage', gone: false, dead: r.dead, r: r };
  }
  var e = liveMob(b);
  if (!e) return { name: b.name, f: 0, col: '#777', note: b.e && b.e.hp <= 0 ? 'Defeated' : 'Out of sight', gone: true };
  var hostile = TR.hostile ? TR.hostile(e) : e.M.ag !== 0;
  var col = e.pet ? '#5ad06a' : hostile ? '#e24a3a' : '#e8c34a';
  var note = e.pet ? (TR.petModeText ? TR.petModeText(e) : 'Your pet') : G.target === e ? 'Targeted: tap again to attack' : 'Tap to target';
  return { name: (e.pet && e.petName ? e.petName + ' · ' : '') + e.M.name, f: Math.max(0, Math.min(1, e.hp / (e.max || e.M.hp || 1))), col: col, note: note, gone: false, e: e };
}
function icon(b) { if (b.kind === 'friend') return '👤'; var e = b.e; if (e && e.pet) return '🐾'; if (e && e.M && e.M.boss) return '👑'; if (e && e.M && e.M.rare) return '🌈'; return '⚔️'; }

/* make a bar */
function find(t) { return bars.filter(function (b) { return t.kind === 'friend' ? b.kind === 'friend' && b.rid === t.rid : b.e === t.e; })[0]; }
function place(div, x, y) {
  var W = window.innerWidth, H = window.innerHeight, w = div.offsetWidth || 170, h = div.offsetHeight || 48;
  x = Math.max(4, Math.min(W - w - 4, x)); y = Math.max(4, Math.min(H - h - 4, y));
  div.style.left = Math.round(x) + 'px'; div.style.top = Math.round(y) + 'px';
}
function nextSpot() {
  var W = window.innerWidth, n = bars.length;
  return W > 700 ? { x: W - 390, y: 90 + n * 56 } : { x: 8, y: 185 + n * 60 };
}
HB.add = function (t, x, y) {
  if (!t) return null;
  var have = find(t); if (have) { if (x !== undefined) place(have.div, x, y); flash(have); return have; }
  if (bars.length >= MAX) { msg('You can have up to ' + MAX + ' health bars. Close one with × first.', 'info'); return null; }
  var b = { kind: t.kind || 'mob', e: t.e || null, rid: t.rid || null, name: t.name || '', made: Date.now() };
  var div = el('div', 'hbar'); div.setAttribute('role', 'button'); div.tabIndex = 0;
  var hn = el('div', 'hbn'), ic = el('span', '', icon(b)), nm = el('span', '', b.name); hn.appendChild(ic); hn.appendChild(nm);
  var hb = el('div', 'hbb'), fill = el('i'); hb.appendChild(fill);
  var hs = el('div', 'hbs');
  var hx = el('button', 'hbx', '×'); hx.type = 'button'; hx.setAttribute('aria-label', 'Close this health bar');
  div.appendChild(hn); div.appendChild(hb); div.appendChild(hs); div.appendChild(hx);
  b.div = div; b.nm = nm; b.fill = fill; b.hs = hs; b.ic = ic;
  ensureBox().appendChild(div);
  var s = x === undefined ? nextSpot() : { x: x, y: y }; place(div, s.x, s.y);
  hx.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
  hx.addEventListener('click', function (ev) { ev.stopPropagation(); HB.remove(b); });
  dragBar(b);
  div.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(b); } else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); HB.remove(b); } });
  bars.push(b); refresh(b); return b;
};
HB.remove = function (b) { var i = bars.indexOf(b); if (i >= 0) bars.splice(i, 1); if (b.div && b.div.parentNode) b.div.parentNode.removeChild(b.div); };
HB.clear = function () { bars.slice().forEach(HB.remove); };
HB.list = function () { return bars; };
function flash(b) { b.div.animate && b.div.animate([{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 220 }); }

/* tapping a bar: target, then attack; pets get targeted; friends get a bandage */
function act(b) {
  var p = G.p; if (!p || p.dead) return;
  TR.audio && TR.audio();
  var I = info(b);
  if (I.gone) { msg(b.kind === 'friend' ? b.name + ' is not close by.' : 'That creature is ' + (I.note === 'Defeated' ? 'defeated' : 'out of sight') + '.', 'info'); return; }
  if (b.kind === 'friend') {
    var r = I.r; r.id = r.id || b.rid;
    if (TR.pals && TR.pals.helpFriend) TR.pals.helpFriend(r, r.dead ? 'rez' : 'heal'); else msg('You can heal friends with bandages.', 'info');
    return;
  }
  var e = I.e;
  if (e.pet) { G.target = e; msg('Targeted ' + (e.petName || e.M.name) + '.', 'info'); return; }
  var hostile = TR.hostile ? TR.hostile(e) : e.M.ag !== 0;
  if (G.target !== e) { G.target = e; if (!hostile && e.M.ag === 0) msg('Targeted ' + e.M.name + '. Tap the bar again to attack, or press Tame (T).', 'info'); return; }
  p.engage = e; p.path = null; p.act = null;
}
HB.act = act;

/* dragging a bar around (a short tap counts as a tap) */
function dragBar(b) {
  var d = b.div, st = null;
  d.addEventListener('pointerdown', function (ev) {
    if (ev.button > 0) return;
    var r = d.getBoundingClientRect(); st = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, ox: ev.clientX - r.left, oy: ev.clientY - r.top, moved: false };
    try { d.setPointerCapture(ev.pointerId); } catch (x) {}
    ev.preventDefault(); ev.stopPropagation();
  });
  d.addEventListener('pointermove', function (ev) {
    if (!st || ev.pointerId !== st.id) return;
    if (!st.moved && Math.hypot(ev.clientX - st.x, ev.clientY - st.y) > 7) { st.moved = true; d.style.cursor = 'grabbing'; }
    if (st.moved) place(d, ev.clientX - st.ox, ev.clientY - st.oy);
  });
  function up(ev) { if (!st || ev.pointerId !== st.id) return; var was = st.moved; st = null; d.style.cursor = ''; if (!was && ev.type === 'pointerup') act(b); }
  d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
}

/* pulling a bar off a creature on the map */
function pickAt(cx, cy) {
  var cv = document.getElementById('view'); if (!cv || !G.map || !TR.screenToWorld) return null;
  var rc = cv.getBoundingClientRect(), w = TR.screenToWorld(cx - rc.left, cy - rc.top), best = null, bd = 9;
  G.map.mobs.forEach(function (e) { if (e.hp <= 0 || e.duel) return; var d = Math.hypot(e.x - w.x, e.y - 0.25 - w.y); if (d < 0.6 + (e.M.size || 0.8) * 0.45 && d < bd) { bd = d; best = { kind: 'mob', e: e, name: (e.pet && e.petName ? e.petName + ' · ' : '') + e.M.name }; } });
  var N = TR.net;
  if (N && N.on && N.remotesOn) N.remotesOn(G.map.id).forEach(function (r) { var d = Math.hypot(r.x - w.x, r.y - 0.5 - w.y); if (d < 0.8 && d < bd) { bd = d; var rid = Object.keys(N.remotes).filter(function (k) { return N.remotes[k] === r; })[0]; if (rid) best = { kind: 'friend', rid: rid, name: r.n || 'Friend' }; } });
  return best;
}
HB.pickAt = pickAt;
function hookCanvas() {
  var cv = document.getElementById('view'); if (!cv) return;
  var pd = null;
  cv.addEventListener('pointerdown', function (ev) {
    if (ev.button > 0 || !G.p || G.p.dead || G.paused) { pd = null; return; }
    var t = pickAt(ev.clientX, ev.clientY); pd = t ? { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: t } : null;
  });
  addEventListener('pointermove', function (ev) {
    if (!pd || ev.pointerId !== pd.id) return;
    if (!ghost && Math.hypot(ev.clientX - pd.x, ev.clientY - pd.y) > 18) {
      ghost = el('div', 'hbar ghost'); var hn = el('div', 'hbn', (pd.t.kind === 'friend' ? '👤 ' : '⚔️ ') + pd.t.name), hb = el('div', 'hbb'), fi = el('i'); fi.style.background = '#e8c34a'; hb.appendChild(fi); ghost.appendChild(hn); ghost.appendChild(hb); ensureBox().appendChild(ghost);
    }
    if (ghost) place(ghost, ev.clientX - 84, ev.clientY - 20);
  });
  function end(ev) {
    if (!pd || ev.pointerId !== pd.id) return;
    var t = pd.t; pd = null;
    if (!ghost) return;
    var gx = parseFloat(ghost.style.left), gy = parseFloat(ghost.style.top); ghost.remove(); ghost = null;
    if (ev.type === 'pointerup') { var b = HB.add(t, gx, gy); if (b && !(G.p.hbarTip)) { G.p.hbarTip = 1; msg('You pulled out a health bar. Tap it to target, tap again to attack, and drag it anywhere. × closes it.', 'info'); } }
  }
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
}

/* pin the current target */
HB.pinTarget = function () {
  var t = G.target; if (!t || t.hp <= 0) { msg('Target something first, then pin its health bar.', 'info'); return; }
  HB.add({ kind: 'mob', e: t, name: (t.pet && t.petName ? t.petName + ' · ' : '') + t.M.name });
};
function hookTarget() {
  var te = document.getElementById('target'); if (!te || te.querySelector('.pin')) return;
  var span = te.querySelector('span'), btn = el('button', 'pin', '📌'); btn.type = 'button'; btn.title = 'Pin this health bar (P)'; btn.setAttribute('aria-label', 'Pin a health bar for your target (P)');
  btn.addEventListener('click', function (ev) { ev.stopPropagation(); HB.pinTarget(); });
  span.parentNode.insertBefore(btn, span.nextSibling);
}
addEventListener('keydown', function (ev) {
  var tag = (ev.target && ev.target.tagName) || ''; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (!G.p || document.body.classList.contains('title') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if ((ev.key === 'p' || ev.key === 'P') && !(TR.ui && TR.ui.isOpen && TR.ui.isOpen() && TR.ui.panelHasFocus && TR.ui.panelHasFocus())) { HB.pinTarget(); ev.preventDefault(); }
});

/* keep bars up to date */
function refresh(b) {
  var I = info(b), k = I.name + '|' + Math.round(I.f * 100) + '|' + I.col + '|' + I.note + '|' + (G.target === b.e && b.e ? 1 : 0);
  if (b.k === k) return; b.k = k;
  b.nm.textContent = I.name; b.ic.textContent = icon(b);
  b.fill.style.width = Math.round(I.f * 100) + '%'; b.fill.style.background = I.col; b.hs.textContent = I.note;
  b.div.classList.toggle('gone', !!I.gone); b.div.classList.toggle('on', !!(b.e && G.target === b.e && !I.gone));
  b.div.setAttribute('aria-label', I.name + ', health ' + Math.round(I.f * 100) + ' percent. ' + I.note + '.');
}
var lastMap = null;
setInterval(function () {
  if (!G.p) return;
  // back on the title screen (a new character or another save): no bars
  if (document.body.classList.contains('title')) { if (bars.length) HB.clear(); lastMap = null; return; }
  if (G.map && lastMap && G.map !== lastMap) bars.forEach(function (b) { if (b.kind === 'mob' && b.e && b.e.pet) { var np = TR.pets ? TR.pets().filter(function (q) { return q.petName === b.e.petName; })[0] : null; if (np) b.e = np; } });
  lastMap = G.map;
  var now = Date.now();
  bars.slice().forEach(function (b) {
    refresh(b);
    // bars of defeated monsters fade away after a little while
    if (b.kind === 'mob' && b.e && b.e.hp <= 0 && !b.e.pet) { b.deadAt = b.deadAt || now; if (now - b.deadAt > 6000) HB.remove(b); }
  });
}, 200);
addEventListener('resize', function () { bars.forEach(function (b) { place(b.div, parseFloat(b.div.style.left) || 0, parseFloat(b.div.style.top) || 0); }); });

function boot() { hookCanvas(); hookTarget(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

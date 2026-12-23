/* Thistlereach: drawing the world, the main loop, and controls. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, T = TR.T, TS = TR.TS;
var cv, ctx, W = 0, H = 0, dpr = 1, cam = { x: 0, y: 0, z: 1 };
TR.cam = cam;

function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
}
function zoom() { return G.opts.zoom || TR.clamp(Math.min(W, H) / 560, 1, 1.5); }
TR.zoom = zoom;

function lookOf(p) {
  var e = p.eq, ch = e.chest, mat = ch && TR.matOf(ch);
  var o = { skin: p.look.skin, hair: p.look.hair, tunic: p.look.tunic, legs: '#4a3a2a', dir: p.dir, back: p.back, step: p.step, hurt: p.hurtT, swing: p.swing };
  if (ch && mat) { if (TR.GEAR[ch.g].kind === 'metal') o.armor = mat.col; else if (ch.g === 'robe') { o.tunic = mat.col === '#d9cfb8' ? p.look.tunic : mat.col; } else o.armor = mat.col; }
  if (e.legs) { var lm = TR.matOf(e.legs); if (lm) o.legs = lm.col; }
  if (e.feet) { var fm = TR.matOf(e.feet); if (fm) o.boots = fm.col; }
  if (e.head) { var hm = TR.matOf(e.head); if (TR.GEAR[e.head.g].kind === 'metal') o.helm = hm.col; else o.hat = hm ? hm.col : '#555'; }
  if (e.weapon) { o.weapon = e.weapon.g; var wm = TR.matOf(e.weapon); o.wcol = e.weapon.rar === 3 ? '#ffd34d' : wm ? wm.col : '#ccc'; }
  if (e.shield) { var sm = TR.matOf(e.shield); o.shield = e.shield.rar === 3 ? '#8a5cff' : sm ? sm.col : '#8a5e34'; }
  return o;
}

function render() {
  var p = G.p, m = G.map; if (!p || !m) return;
  var z = cam.z = zoom(), ts = TS * z;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = m.kind === 'world' ? '#1f4f80' : '#07080a'; ctx.fillRect(0, 0, W, H);
  cam.x = p.x * ts - W / 2; cam.y = p.y * ts - H / 2;
  var x0 = Math.floor(cam.x / ts) - 1, y0 = Math.floor(cam.y / ts) - 1, x1 = Math.ceil((cam.x + W) / ts) + 1, y1 = Math.ceil((cam.y + H) / ts) + 1;
  var theme = m.theme, dung = m.kind !== 'world';
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    var sx = Math.floor(x * ts - cam.x), sy = Math.floor(y * ts - cam.y), t;
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) { if (!dung) { ctx.drawImage(TR.tileCanvas(T.DEEP, (x * 7 + y * 3) & 3, 'world'), sx, sy, Math.ceil(ts), Math.ceil(ts)); } continue; }
    t = m.t[y * m.w + x];
    if (dung && t === T.CWALL) {
      var open = false; for (var oy = -1; oy <= 1 && !open; oy++) for (var ox = -1; ox <= 1; ox++) { var tt = TR.tileAt(m, x + ox, y + oy); if (tt !== T.CWALL) { open = true; break; } }
      if (!open) continue;
    }
    ctx.drawImage(TR.tileCanvas(t, (TR.hash(x, y, 3) * 4) | 0, theme), sx, sy, Math.ceil(ts), Math.ceil(ts));
  }
  // water shimmer
  if (!dung) { ctx.fillStyle = 'rgba(255,255,255,.07)'; for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; var tw = m.t[y * m.w + x]; if (tw !== T.SHALLOW && tw !== T.DEEP) continue; var ph = Math.sin(G.time * 1.6 + x * 0.9 + y * 1.3); if (ph > 0.7) ctx.fillRect(x * ts - cam.x + ts * 0.2, y * ts - cam.y + ts * (0.3 + (ph - 0.7)), ts * 0.35, 2 * z); } }
  // objects
  for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; var o = m.objs[y * m.w + x]; if (!o || o.k === 'entrance' || o.k === 'stairs') continue;
    ctx.save(); ctx.translate(Math.floor(x * ts - cam.x), Math.floor(y * ts - cam.y)); ctx.scale(z, z); TR.drawObj(ctx, o, 0, 0, G.time, theme); ctx.restore();
  }
  // telegraphs and rings under creatures
  G.fx.forEach(function (f) { if (f.k !== 'ring') return; var a = f.life / f.max; ctx.fillStyle = f.c + (0.25 * a) + ')'; ctx.strokeStyle = f.c + (0.8 * a) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x * ts - cam.x, f.y * ts - cam.y, f.r * ts, f.r * ts * 0.6, 0, 0, 7); ctx.fill(); ctx.stroke(); });
  // target ring
  if (G.target && G.target.hp > 0) { var tg = G.target, r = (tg.M.size || 0.8) * 0.55 * ts; ctx.strokeStyle = TR.hostile(tg) ? '#ff5a4a' : '#ffe066'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tg.x * ts - cam.x, (tg.y + 0.32) * ts - cam.y, r, r * 0.4, 0, 0, 7); ctx.stroke(); }
  // entities sorted by y
  var ents = [];
  m.mobs.forEach(function (e) { if (e.hp > 0 && e.x * ts > cam.x - ts * 3 && e.x * ts < cam.x + W + ts * 3 && e.y * ts > cam.y - ts * 3 && e.y * ts < cam.y + H + ts * 3) ents.push({ y: e.y, f: function () { drawMob(e, ts, z); } }); });
  (m.npcs || []).forEach(function (n) { ents.push({ y: n.y, f: function () { drawNpc(n, ts, z); } }); });
  if (!p.dead) ents.push({ y: p.y, f: function () { drawPlayer(p, ts, z); } });
  ents.sort(function (a, b) { return a.y - b.y; }).forEach(function (e) { e.f(); });
  // projectiles
  G.proj.forEach(function (q) {
    var sx2 = q.x * ts - cam.x, sy2 = q.y * ts - cam.y;
    if (q.kind === 'arrow') { var a2 = Math.atan2(q.tx.y - q.y, q.tx.x - q.x); ctx.save(); ctx.translate(sx2, sy2); ctx.rotate(a2); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-8 * z, -1 * z, 14 * z, 2 * z); ctx.fillStyle = '#ccc'; ctx.fillRect(5 * z, -2 * z, 3 * z, 4 * z); ctx.restore(); }
    else { ctx.fillStyle = q.c; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(sx2, sy2, (q.big ? 12 : 8) * z, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(sx2, sy2, (q.big ? 6 : 4) * z, 0, 7); ctx.fill(); }
  });
  // darkness in dungeons
  if (dung) {
    var px = p.x * ts - cam.x, py = p.y * ts - cam.y, g = ctx.createRadialGradient(px, py, ts * 2.5, px, py, ts * (m.theme === 'frost' ? 9 : 7.5));
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, m.theme === 'ember' ? 'rgba(20,4,0,.86)' : 'rgba(0,0,0,.9)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // floating text and sparks
  ctx.textAlign = 'center';
  G.fx.forEach(function (f) {
    var a = Math.max(0, f.life / f.max), sx3 = f.x * ts - cam.x, sy3 = f.y * ts - cam.y;
    if (f.k === 'pt') { ctx.globalAlpha = a; ctx.fillStyle = f.c; ctx.fillRect(sx3, sy3, 3 * z, 3 * z); }
    else if (f.k === 'txt') { ctx.globalAlpha = Math.min(1, a * 2); ctx.font = '700 ' + Math.round(13 * z) + 'px Lexend, system-ui, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(f.t, sx3, sy3); ctx.fillStyle = f.c; ctx.fillText(f.t, sx3, sy3); }
  });
  ctx.globalAlpha = 1;
  // action bar over the player
  if (p.act) { var pr = TR.clamp((G.now - p.act.start) / (p.act.until - p.act.start), 0, 1), bx = p.x * ts - cam.x - 16 * z, by = p.y * ts - cam.y - 30 * z; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx, by, 32 * z, 5 * z); ctx.fillStyle = p.act.kind === 'bandage' ? '#7dff9a' : '#ffd34d'; ctx.fillRect(bx + z, by + z, (30 * z) * pr, 3 * z); }
  if (TR.ui) TR.ui.frame();
}
function hpBar(x, y, w, frac, col) { ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(x - w / 2, y, w, 5); ctx.fillStyle = col; ctx.fillRect(x - w / 2 + 1, y + 1, (w - 2) * TR.clamp(frac, 0, 1), 3); }
function drawMob(e, ts, z) {
  var sx = e.x * ts - cam.x, sy = e.y * ts - cam.y, M = e.M;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawMonster(ctx, 0, 0, M, { dir: e.dir, step: e.step, time: G.time, hurt: e.hurtT }); ctx.restore();
  if (e.hp < e.max || e === G.target) hpBar(sx, sy - (M.size || 0.8) * 24 * z - 10 * z, (M.boss ? 60 : 30) * z, e.hp / e.max, M.ag === 0 ? '#ffe066' : '#ff5a4a');
  if (e.poisonT > 0) { ctx.fillStyle = '#9bff5a'; ctx.fillRect(sx - 2, sy - (M.size || 0.8) * 24 * z - 16 * z, 4, 4); }
}
function drawNpc(n, ts, z) {
  var sx = n.x * ts - cam.x, sy = n.y * ts - cam.y, d = n.def;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawPerson(ctx, 0, 0, { skin: '#d9a77a', hair: '#5a3a24', tunic: d.col, hat: d.hat, dir: n.dir, step: n.step }); ctx.restore();
  if (Math.hypot(n.x - G.p.x, n.y - G.p.y) < 7) { ctx.font = '600 ' + Math.round(11 * z) + 'px Lexend, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(d.name, sx, sy - 26 * z); ctx.fillStyle = '#ffe9a8'; ctx.fillText(d.name, sx, sy - 26 * z); }
}
function drawPlayer(p, ts, z) {
  var sx = p.x * ts - cam.x, sy = p.y * ts - cam.y;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawPerson(ctx, 0, 0, lookOf(p)); ctx.restore();
  if (p.buffs.ward > G.now) { ctx.strokeStyle = 'rgba(200,180,130,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy - 4 * z, 16 * z, 0, 7); ctx.stroke(); }
}
TR.drawPreview = function (c, look) {
  var g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height * 0.62); g.scale(3, 3);
  TR.drawPerson(g, 0, 0, { skin: look.skin, hair: look.hair, tunic: look.tunic, dir: 1, step: 0, weapon: look.weapon, wcol: '#c8763a', armor: look.armor });
  g.restore();
};

/* ---------------- loop ---------------- */
var last = 0, running = false;
function loop(t) {
  if (!running) return;
  var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  if (!G.paused) TR.update(dt);
  render();
  requestAnimationFrame(loop);
}
TR.run = function () { if (running) return; running = true; last = performance.now(); requestAnimationFrame(loop); };

/* ---------------- input ---------------- */
function screenToWorld(sx, sy) { var ts = TS * cam.z; return { x: (sx + cam.x) / ts, y: (sy + cam.y) / ts }; }
TR.screenToWorld = screenToWorld;
function walkTo(tx, ty, near, then) {
  var p = G.p, path = TR.findPath(G.map, p.x, p.y, tx, ty, 50, near || 0);
  p.engage = null; p.act = null;
  if (path === null) { TR.msg('You cannot get there from here.', 'info'); return false; }
  p.path = path; p.onArrive = then || null; if (!path.length && then) { p.path = null; p.onArrive = null; then(); }
  return true;
}
TR.walkTo = walkTo;
function tap(sx, sy) {
  var p = G.p, m = G.map; if (!p || p.dead || G.paused) return;
  TR.audio();
  var w = screenToWorld(sx, sy), best = null, bd = 9;
  m.mobs.forEach(function (e) { if (e.hp <= 0) return; var d = Math.hypot(e.x - w.x, e.y - 0.25 - w.y); if (d < 0.55 + (e.M.size || 0.8) * 0.45 && d < bd) { bd = d; best = e; } });
  if (best) { G.target = best; p.engage = best; p.path = null; p.act = null; return; }
  var npc = TR.npcAt(w.x, w.y, 0.9);
  if (npc) { if (Math.hypot(npc.x - p.x, npc.y - p.y) < 1.8) TR.ui.openNpc(npc.def); else walkTo(npc.x, npc.y, 1, function () { TR.ui.openNpc(npc.def); }); return; }
  var tx = Math.floor(w.x), ty = Math.floor(w.y), k = ty * m.w + tx, o = m.objs[k];
  var adj = Math.abs(tx + 0.5 - p.x) < 1.6 && Math.abs(ty + 0.5 - p.y) < 1.6;
  if (o && ['corpse', 'lostpack', 'chest', 'bankbox', 'board', 'entrance', 'stairs', 'forge', 'anvil', 'oven', 'campfire', 'plant', 'well'].indexOf(o.k) >= 0) {
    var go = function () { TR.interactObj(o, k); };
    if (adj && (o.solid || o.k === 'plant')) go(); else if (!o.solid) walkTo(tx, ty, 0, go); else walkTo(tx, ty, 1, go);
    return;
  }
  var gk = TR.gatherKind(tx, ty);
  if (gk) {
    if (gk === 'fish') { var dd = Math.hypot(tx + 0.5 - p.x, ty + 0.5 - p.y); if (dd < 2.6) { TR.startGather(tx, ty); return; } walkTo(tx, ty, 1, function () { TR.startGather(tx, ty); }); return; }
    if (adj) { TR.startGather(tx, ty); return; }
    walkTo(tx, ty, 1, function () { TR.startGather(tx, ty); }); return;
  }
  if (TR.solidAt(m, tx, ty)) return;
  walkTo(tx, ty, 0);
  G.fx.push({ k: 'pt', x: tx + 0.5, y: ty + 0.5, vx: 0, vy: 0, c: '#fff', life: 0.4, max: 0.4 });
}
TR.tap = tap;

function keyDown(e) {
  var tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (!G.p || document.body.classList.contains('title')) return;
  TR.audio();
  var k = e.key;
  if (k === 'Escape') { if (TR.ui.closeTop()) e.preventDefault(); return; }
  if (TR.ui.isOpen() && TR.ui.modalKeys(e)) return;
  var used = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].indexOf(k) >= 0) { if (TR.ui.isOpen() && TR.ui.panelHasFocus()) { used = false; } else G.keys[k] = true; }
  else if (k === 'e' || k === 'E' || k === 'f' || k === 'F' || k === 'Enter') { if (TR.ui.panelHasFocus()) used = false; else TR.useKey(); }
  else if (k === ' ') { if (TR.ui.panelHasFocus()) used = false; else TR.attackKey(); }
  else if (k === 'Tab') { if (TR.ui.panelHasFocus()) used = false; else TR.cycleTarget(); }
  else if (k >= '1' && k <= '8') TR.useHot(+k - 1);
  else if (k === 'i' || k === 'I') TR.ui.toggle('pack');
  else if (k === 'c' || k === 'C') TR.ui.toggle('gear');
  else if (k === 'k' || k === 'K') TR.ui.toggle('skills');
  else if (k === 'r' || k === 'R') TR.ui.toggle('craft');
  else if (k === 'b' || k === 'B') TR.ui.toggle('spells');
  else if (k === 'm' || k === 'M') TR.ui.toggle('map');
  else if (k === 'j' || k === 'J') TR.ui.toggle('quests');
  else if (k === 'h' || k === 'H' || k === '?') TR.ui.toggle('help');
  else if (k === '+' || k === '=') { G.opts.zoom = TR.clamp((G.opts.zoom || zoom()) + 0.25, 0.75, 2.5); TR.saveOpts(); }
  else if (k === '-' || k === '_') { G.opts.zoom = TR.clamp((G.opts.zoom || zoom()) - 0.25, 0.75, 2.5); TR.saveOpts(); }
  else used = false;
  if (used) e.preventDefault();
}
function keyUp(e) { delete G.keys[e.key]; if (e.key.length === 1) { delete G.keys[e.key.toLowerCase()]; delete G.keys[e.key.toUpperCase()]; } }

TR.initMain = function () {
  cv = document.getElementById('view'); ctx = cv.getContext('2d');
  resize(); addEventListener('resize', resize);
  addEventListener('keydown', keyDown); addEventListener('keyup', keyUp);
  addEventListener('blur', function () { G.keys = {}; G.joy.x = G.joy.y = 0; });
  var down = null;
  cv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: performance.now() }; cv.focus({ preventScroll: true }); });
  cv.addEventListener('pointerup', function (e) { if (!down) return; var r = cv.getBoundingClientRect(); if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 14) tap(e.clientX - r.left, e.clientY - r.top); down = null; });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  // joystick
  var joy = document.getElementById('joy'), knob = joy.querySelector('i'), jid = null;
  function jmove(e) { var r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, R = r.width / 2, d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; d = R; } knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; var v = d / R; if (v < 0.2) { G.joy.x = G.joy.y = 0; } else { G.joy.x = dx / R; G.joy.y = dy / R; } }
  joy.addEventListener('pointerdown', function (e) { jid = e.pointerId; joy.setPointerCapture(jid); TR.audio(); jmove(e); e.preventDefault(); });
  joy.addEventListener('pointermove', function (e) { if (e.pointerId === jid) jmove(e); });
  function jend(e) { if (e.pointerId !== jid) return; jid = null; G.joy.x = G.joy.y = 0; knob.style.transform = ''; }
  joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
};
})();

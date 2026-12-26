/* Thistlereach: the barber (change your look any time), rare decorations with their own drop chances,
   and titles and achievements for the Far Lands. All names, places and creatures are made up for this game. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, T = TR.T, X = TR.ex;
var LK = TR.lookx = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function item(id, o) { o.id = id; I[id] = o; }
TR.NPC_TABS = TR.NPC_TABS || {}; TR.npcTabs = TR.npcTabs || {};
function openCobble(m, x, y) {
  for (var yy = y - 1; yy <= y + 1; yy++) for (var xx = x - 1; xx <= x + 1; xx++) { var j = yy * m.w + xx, o = m.objs[j]; if (m.t[j] !== T.COBBLE || (o && o.solid)) return false; }
  for (var k in m.npcSpots) { var s = m.npcSpots[k]; if (s && Math.abs(s.x - 0.5 - x) < 2 && Math.abs(s.y - 0.5 - y) < 2) return false; }
  return true;
}
function spotNear(m, cx, cy, r) { for (var rr = 0; rr <= r; rr++) for (var y = cy - rr; y <= cy + rr; y++) for (var x = cx - rr; x <= cx + rr; x++) { if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== rr) continue; if (!m.objs[y * m.w + x] && openCobble(m, x, y)) return { x: x, y: y }; } return null; }

/* ================= the barber ================= */
var BARBER = { id: 'barber', name: 'Tamsin the Barber', role: 'barber', col: '#6a3a8a', hat: '#e8e0d0', greet: 'A new hairstyle, a beard trim, a bit of color? Sit down, sit down!' };
TR.NPCS.push(BARBER);
TR.NPC_TABS.barber = [['barber', 'New look']];
var COST = 25, RACE_COST = 1000, draft = null;
function curDraft() { var p = G.p; if (!draft || draft._of !== p) { draft = JSON.parse(JSON.stringify(p.look || {})); draft.race = draft.race || 'human'; draft.hs = draft.hs || 'short'; draft.beard = draft.beard || 'none'; draft.eye = draft.eye || '#3a2414'; draft._of = p; } return draft; }
function raceCost() { var p = G.p, d = curDraft(); if ((p.look.race || 'human') === d.race) return 0; return p.look.race ? RACE_COST : 0; }
function same() { var p = G.p, d = curDraft(), a = p.look; return ['race', 'hs', 'beard', 'eye', 'skin', 'hair', 'tunic'].every(function (k) { return (a[k] || { race: 'human', hs: 'short', beard: 'none', eye: '#3a2414' }[k]) === d[k]; }); }
function drawBarber() { var c = document.getElementById('barberc'); if (!c || !TR.drawPreview) return; var d = curDraft(); TR.drawPreview(c, { skin: d.skin, hair: d.hair, tunic: d.tunic, race: d.race, hs: d.hs, beard: d.beard, eye: d.eye }); }
LK.barberHtml = function () {
  var p = G.p, d = curDraft(), rc = raceCost(), total = same() ? 0 : COST + rc, firstRace = !p.look.race;
  setTimeout(drawBarber, 0);
  var h = '<div class="looks"><canvas id="barberc" width="150" height="150" aria-hidden="true"></canvas><div>' + TR.ui.lookControls(d, { race: true }) + '</div></div>';
  if (firstRace) h += '<p class="small">You haven\'t picked a race yet. Your first pick is free and gives you that race\'s bonus.</p>';
  else if (rc) h += '<p class="small warn">Changing race costs ' + RACE_COST + ' gold more and changes only how you look. You keep the bonus from your first race.</p>';
  h += '<div class="row"><button data-act="barbersave" data-fk="bbs"' + (same() || p.gold < total ? ' disabled' : '') + '>' + (same() ? 'No changes yet' : 'Keep this look (' + total + ' gold)') + '</button><button class="g" data-act="barberreset" data-fk="bbr">Undo changes</button></div><p class="small mut">You have ' + p.gold + ' gold. Clothes color shows when you wear no armor.</p>';
  return h;
};
function barberSave() {
  var p = G.p, d = curDraft(); if (same()) return; var rc = raceCost(), total = COST + rc; if (p.gold < total) { msg('That costs ' + total + ' gold.', 'warn'); return; }
  var firstRace = !p.look.race; p.gold -= total;
  ['race', 'hs', 'beard', 'eye', 'skin', 'hair', 'tunic'].forEach(function (k) { p.look[k] = d[k]; });
  if (firstRace && !p.raceBonus) { var R = TR.LOOKDATA.race[p.look.race]; p.raceBonus = 1; Object.keys(R.stats).forEach(function (k) { p[k] = (p[k] || 0) + R.stats[k]; }); if (R.skill) p.skills[R.skill[0]] = Math.min(100, (p.skills[R.skill[0]] || 0) + R.skill[1]); msg('You are now a ' + R.name + '! ' + R.d, 'quest'); }
  else msg('Tamsin holds up a mirror. "Looking sharp!"', 'info');
  TR.sfx && TR.sfx('pick'); p.barbered = 1; draft = null; TR.save && TR.save();
}
TR.npcTabs.barber = function () { return LK.barberHtml(); };

/* ================= rare decorations ================= */
var RARE = [
  { id: 'rd_crystaltree', name: 'Glowing Crystal Tree', icon: '🌳', shape: 'crystaltree', col: '#7ad8ff', from: ['prismheart', 0.12], where: 'Prismheart, in the Crystal Hollows' },
  { id: 'rd_krakenhead', name: 'Kraken Head Mount', icon: '🐙', shape: 'krakenhead', col: '#5a2a6a', from: ['kraken', 0.12], where: 'The Kraken, out at sea' },
  { id: 'rd_dragonegg', name: 'Ember Dragon Egg', icon: '🥚', shape: 'dragonegg', col: '#c8441a', from: ['magmaw', 0.08], where: 'Magmaw, deep in the ember caves' },
  { id: 'rd_orrery', name: 'Starfall Orrery', icon: '🪐', shape: 'orrery', col: '#b48aff', from: ['voidwing', 0.1], where: 'Voidwing, in the Starfall Spire' },
  { id: 'rd_frostthrone', name: 'Throne of Frost', icon: '❄️', shape: 'frostthrone', col: '#bfe8ff', from: ['wyrm', 0.08], where: 'The frost wyrm, under the Frostreach' },
  { id: 'rd_jadeidol', name: 'Jade Serpent Idol', icon: '🐍', shape: 'jadeidol', col: '#3aa86a', from: ['jadecoil', 0.12], where: 'The Jade Coil, in the Overgrown Temple' },
  { id: 'rd_ghostlantern', name: 'Ghostflame Lantern', icon: '🏮', shape: 'ghostlantern', col: '#bfe8ff', from: ['palewarden', 0.12], where: 'The Pale Warden in Mistkeep, or very rarely any mist creature' },
  { id: 'rd_abbeybell', name: 'Drowned Abbey Bell', icon: '🔔', shape: 'abbeybell', col: '#4a9aa8', from: ['abbot', 0.12], where: 'The Drowned Abbot, in the Sunken Abbey' },
  { id: 'rd_shroomring', name: 'Rainbow Mushroom Ring', icon: '🍄', shape: 'shroomring', col: '#e84a8a', from: ['dv_tyrant', 0.1], where: 'The tyrant of the Undervale, far below the Deep Mine' },
  { id: 'rd_hoard', name: 'Little Dragon Hoard', icon: '💰', shape: 'hoard', col: '#ffd34d', from: ['_wb', 0.1], where: 'Any world boss' },
  { id: 'rd_delvebanner', name: 'Banner of the Endless Delve', icon: '🚩', shape: 'delvebanner', col: '#b3202e', from: ['_delve', 0.15], where: 'A boss on floor 10 or deeper of the Endless Delve' },
  { id: 'rd_goldfish', name: 'Golden Fish Bowl', icon: '🐠', shape: 'goldfish', col: '#ffb02e', from: ['_fish', 0.004], where: 'Fishing, once in a long while' }
];
LK.RARE = RARE;
var RAREBY = {};
RARE.forEach(function (r) { RAREBY[r.id] = r; item(r.id, { name: '★ ' + r.name, t: 'misc', icon: r.icon, w: 4, v: 1500, dec: 1, rare: 1, d: 'A rare decoration, and a real prize. Place it in your cottage with Decorate. Found from: ' + r.where + '.' }); });
(function reg() { var D = TR.decor && TR.decor.DECOR; if (!D) return; RARE.forEach(function (r) { D[r.id] = ['★ ' + r.name, r.icon, r.shape, r.col]; }); })();
function rareGot(id, dropped) {
  var p = G.p, r = RAREBY[id]; p.rareFound = p.rareFound || {}; var first = !p.rareFound[id]; p.rareFound[id] = (p.rareFound[id] || 0) + 1;
  TR.sfx && TR.sfx('quest'); TR.ui && TR.ui.toast('★ Rare find: ' + r.name + '!');
  msg('★ RARE FIND! ' + (dropped ? 'The ' + r.name + ' dropped! Pick it up from the loot. ' : 'You got the ' + r.name + '. ') + (first ? 'It\'s your first one. ' : '') + 'Put it in your cottage with Decorate.', 'loot');
  for (var i = 0; i < 18; i++) G.fx.push({ k: 'pt', x: p.x, y: p.y - 0.6, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3.5, c: i % 2 ? '#ffd34d' : r.col, life: 1, max: 1 });
}
function rollFor(e) {
  var base = e.M && e.M.base || e.id, out = null, Mo = M[base] || e.M || {};
  RARE.forEach(function (r) {
    if (out) return; var src = r.from[0], ch = r.from[1];
    if (src === base) { if (Math.random() < ch) out = r.id; }
    else if (src === '_wb' && Mo.wb) { if (Math.random() < ch) out = r.id; }
    else if (src === '_delve' && Mo.boss && G.map && /^delve-/.test(G.map.id) && (+G.map.id.split('-')[1] || 0) >= 10) { if (Math.random() < ch) out = r.id; }
    else if (r.id === 'rd_ghostlantern' && (base === 'mistwraith' || base === 'mistknight' || base === 'bogfiend') && Math.random() < 0.003) out = r.id;
  });
  return out;
}
LK.rollFor = rollFor;
if (X && X.extraLoot) { var baseLoot = X.extraLoot; X.extraLoot = function (e) { var r = baseLoot.apply(this, arguments); if (e && !e.pet && !e.M.summoned && G.p) { var id = rollFor(e); if (id) { r.push({ id: id, n: 1 }); setTimeout(function () { rareGot(id, true); }, 50); } } return r; }; }
var baseGive = TR.give;
TR.give = function (id, n) { var r = baseGive.apply(this, arguments); if (typeof id === 'string' && /^fish_/.test(id) && !LK.inGive && Math.random() < 0.004) { LK.inGive = 1; baseGive('rd_goldfish', 1); LK.inGive = 0; rareGot('rd_goldfish'); } return r; };
function drawRare(g, k, c, x, y, time) {
  var cx = x + 16, t = time || 0, gl = (Math.sin(t * 2.2) + 1) / 2, sh = function (h, d) { return TR.shade ? TR.shade(h, d) : h; };
  var halo = function (r, a) { var op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; var gr = g.createRadialGradient(cx, y + 10, 0, cx, y + 10, r); gr.addColorStop(0, 'rgba(255,240,200,' + a + ')'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(cx - r, y + 10 - r, r * 2, r * 2); g.globalCompositeOperation = op; };
  if (k === 'crystaltree') { halo(18, (0.18 + gl * 0.15).toFixed(2)); g.fillStyle = '#5a6a7a'; g.fillRect(x + 14, y + 16, 4, 12); [[16, 8, 9], [9, 12, 6], [23, 12, 6], [16, 0, 6]].forEach(function (q, i) { g.fillStyle = ['#7ad8ff', '#a8e8ff', '#bfa8ff', '#e0f6ff'][i]; g.beginPath(); g.moveTo(x + q[0], y + q[1] - q[2]); g.lineTo(x + q[0] + q[2] * 0.8, y + q[1]); g.lineTo(x + q[0], y + q[1] + q[2]); g.lineTo(x + q[0] - q[2] * 0.8, y + q[1]); g.closePath(); g.fill(); }); g.fillStyle = 'rgba(255,255,255,' + (0.5 + gl * 0.5).toFixed(2) + ')'; [[12, 6], [20, 10], [16, -2]].forEach(function (q) { g.fillRect(x + q[0], y + q[1], 1.6, 1.6); }); }
  else if (k === 'krakenhead') { g.fillStyle = '#6b4a2c'; g.fillRect(x + 4, y + 2, 24, 20); g.fillStyle = '#8a5e34'; g.fillRect(x + 6, y + 4, 20, 16); g.fillStyle = c; g.beginPath(); g.ellipse(cx, y + 10, 7, 6, 0, 0, 7); g.fill(); for (var i = 0; i < 5; i++) { g.strokeStyle = sh(c, 10); g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 5 + i * 2.5, y + 14); g.quadraticCurveTo(cx - 8 + i * 4 + Math.sin(t * 2 + i) * 1.5, y + 22, cx - 6 + i * 3, y + 27); g.stroke(); } g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(cx - 3, y + 9, 1.6, 0, 7); g.arc(cx + 3, y + 9, 1.6, 0, 7); g.fill(); }
  else if (k === 'dragonegg') { halo(14, (0.15 + gl * 0.2).toFixed(2)); g.fillStyle = '#6a5a4a'; g.beginPath(); g.ellipse(cx, y + 26, 10, 3, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(cx, y + 15, 7.5, 10.5, 0, 0, 7); g.fill(); g.fillStyle = sh(c, -30); for (var j = 0; j < 6; j++) { g.beginPath(); g.arc(cx - 4 + (j % 3) * 4, y + 9 + Math.floor(j / 3) * 7, 1.8, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,200,80,' + (0.4 + gl * 0.5).toFixed(2) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 2, y + 6); g.lineTo(cx + 1, y + 12); g.lineTo(cx - 1, y + 18); g.stroke(); }
  else if (k === 'orrery') { g.fillStyle = '#8a6a3a'; g.fillRect(x + 13, y + 18, 6, 10); g.fillRect(x + 8, y + 26, 16, 3); g.strokeStyle = '#d9b24a'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, y + 10, 13, 5, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(cx, y + 10, 8, 3, 0, 0, 7); g.stroke(); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(cx, y + 10, 3.4, 0, 7); g.fill(); [[13, 5, 1, '#b48aff'], [8, 3, 1.7, '#7ad8ff']].forEach(function (q) { var a = t * q[2]; g.fillStyle = q[3]; g.beginPath(); g.arc(cx + Math.cos(a) * q[0], y + 10 + Math.sin(a) * q[1], 2, 0, 7); g.fill(); }); }
  else if (k === 'frostthrone') { g.fillStyle = '#9ac8e8'; g.fillRect(x + 6, y + 14, 20, 6); g.fillRect(x + 7, y + 20, 3, 8); g.fillRect(x + 22, y + 20, 3, 8); g.fillStyle = c; g.beginPath(); g.moveTo(x + 6, y + 14); g.lineTo(x + 8, y - 6); g.lineTo(x + 12, y + 2); g.lineTo(cx, y - 10); g.lineTo(x + 20, y + 2); g.lineTo(x + 24, y - 6); g.lineTo(x + 26, y + 14); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,' + (0.5 + gl * 0.4).toFixed(2) + ')'; g.fillRect(x + 10, y, 1.4, 8); g.fillRect(x + 20, y + 2, 1.4, 7); }
  else if (k === 'jadeidol') { g.fillStyle = '#6a6a62'; g.fillRect(x + 8, y + 22, 16, 6); g.fillStyle = c; g.beginPath(); g.moveTo(x + 10, y + 22); g.quadraticCurveTo(x + 4, y + 12, cx, y + 12); g.quadraticCurveTo(x + 28, y + 12, x + 22, y + 22); g.fill(); g.beginPath(); g.moveTo(x + 13, y + 14); g.quadraticCurveTo(x + 10, y + 2, cx + 1, y + 1); g.lineTo(cx + 6, y + 4); g.lineTo(cx + 2, y + 7); g.quadraticCurveTo(x + 16, y + 8, x + 18, y + 14); g.fill(); g.fillStyle = 'rgba(255,80,60,' + (0.5 + gl * 0.5).toFixed(2) + ')'; g.fillRect(cx + 1, y + 2.5, 1.6, 1.6); }
  else if (k === 'ghostlantern') { halo(16, (0.2 + gl * 0.2).toFixed(2)); g.fillStyle = '#3a3a42'; g.fillRect(x + 15, y - 6, 2, 30); g.fillRect(x + 9, y + 24, 14, 4); g.fillStyle = '#2a2a32'; g.fillRect(x + 10, y + 2, 12, 2); g.fillRect(x + 10, y + 14, 12, 2); g.fillStyle = 'rgba(190,232,255,' + (0.55 + gl * 0.4).toFixed(2) + ')'; g.fillRect(x + 11, y + 4, 10, 10); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx, y + 6 - gl * 2); g.quadraticCurveTo(cx + 3, y + 10, cx, y + 13); g.quadraticCurveTo(cx - 3, y + 10, cx, y + 6 - gl * 2); g.fill(); }
  else if (k === 'abbeybell') { g.fillStyle = '#5a3a20'; g.fillRect(x + 4, y - 4, 3, 32); g.fillRect(x + 25, y - 4, 3, 32); g.fillRect(x + 4, y - 4, 24, 3); var sw = Math.sin(t * 1.6) * 0.18; g.save(); g.translate(cx, y - 1); g.rotate(sw); g.fillStyle = c; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-4, 8, -9, 18); g.lineTo(9, 18); g.quadraticCurveTo(4, 8, 3, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-2, 3, 1.4, 13); g.fillStyle = '#2e5a62'; g.beginPath(); g.arc(0, 19, 2, 0, 7); g.fill(); g.restore(); }
  else if (k === 'shroomring') { [[-10, 4, '#e84a8a'], [-4, -2, '#ffd34d'], [4, -2, '#4ab8e8'], [10, 4, '#7ae84a'], [0, 8, '#b48aff']].forEach(function (q, i) { var bx = cx + q[0], by = y + 18 + q[1] * 0.6; g.fillStyle = '#f2ead6'; g.fillRect(bx - 1, by, 2.4, 6); g.fillStyle = q[2]; g.beginPath(); g.arc(bx, by, 4, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(bx - 2, by - 2, 1.2, 1.2); if ((Math.floor(t * 2) + i) % 3 === 0) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(bx + 2, by - 6, 1, 1); } }); }
  else if (k === 'hoard') { halo(16, (0.15 + gl * 0.15).toFixed(2)); g.fillStyle = '#c9902e'; g.beginPath(); g.moveTo(x + 3, y + 28); g.quadraticCurveTo(cx, y + 2, x + 29, y + 28); g.fill(); g.fillStyle = '#ffd34d'; for (var q2 = 0; q2 < 12; q2++) { g.beginPath(); g.arc(x + 7 + (q2 * 7) % 18, y + 14 + Math.floor(q2 / 3) * 3.4, 2, 0, 7); g.fill(); } g.fillStyle = '#e8402a'; g.beginPath(); g.arc(cx + 4, y + 14, 2, 0, 7); g.fill(); g.fillStyle = '#4ab8e8'; g.beginPath(); g.arc(cx - 5, y + 19, 2, 0, 7); g.fill(); g.fillStyle = '#d9d9e0'; g.fillRect(cx + 6, y + 6, 1.6, 12); g.fillRect(cx + 3.5, y + 15, 6.6, 1.6); }
  else if (k === 'delvebanner') { g.fillStyle = '#5a3a20'; g.fillRect(x + 8, y - 8, 2.4, 36); g.fillStyle = '#d9b24a'; g.beginPath(); g.arc(x + 9.2, y - 9, 2, 0, 7); g.fill(); var wv = Math.sin(t * 2.4) * 1.5; g.fillStyle = c; g.beginPath(); g.moveTo(x + 10, y - 6); g.quadraticCurveTo(x + 18, y - 6 + wv, x + 26, y - 5); g.lineTo(x + 26, y + 12); g.lineTo(x + 18, y + 8 + wv); g.lineTo(x + 10, y + 12); g.closePath(); g.fill(); g.fillStyle = '#ffd34d'; g.font = '9px sans-serif'; g.textAlign = 'center'; g.fillText('∞', x + 18, y + 4); }
  else if (k === 'goldfish') { g.fillStyle = '#7a5a3a'; g.fillRect(x + 9, y + 25, 14, 3); g.fillStyle = 'rgba(170,220,255,.55)'; g.beginPath(); g.arc(cx, y + 15, 10, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.stroke(); var fx0 = cx + Math.sin(t * 1.5) * 4; g.fillStyle = c; g.beginPath(); g.ellipse(fx0, y + 16, 3.6, 2.4, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(fx0 - 3, y + 16); g.lineTo(fx0 - 6, y + 13.5); g.lineTo(fx0 - 6, y + 18.5); g.fill(); g.fillStyle = '#3a8a3a'; g.fillRect(cx - 6, y + 19, 1.4, 5); g.fillRect(cx + 5, y + 18, 1.4, 6); }
}
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) { if ((o.k === 'decor' || o.k === 'decorlit') && RAREBY[o.d]) { var r = RAREBY[o.d]; g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + 16, y + 28, 12, 3.4, 0, 0, 7); g.fill(); drawRare(g, r.shape, r.col, x, y, time); return; } return baseDraw.apply(this, arguments); };
LK.rareHtml = function () {
  var p = G.p, f = p.rareFound || {}, n = RARE.filter(function (r) { return f[r.id]; }).length;
  return '<h3>★ Rare finds: ' + n + ' of ' + RARE.length + '</h3><div class="list">' + RARE.map(function (r) { var got = f[r.id]; return '<div class="rec' + (got ? '' : ' no') + '"><span class="ic">' + (got ? r.icon : '❔') + '</span><div class="grow"><b>' + (got ? esc(r.name) : 'Not found yet') + '</b><br><small class="mut">' + esc(r.where) + '</small></div></div>'; }).join('') + '</div>';
};

/* ================= place the barber, titles, achievements, panels ================= */
var baseMakeW = TR.makeWorld;
TR.makeWorld = function () { var m = baseMakeW.apply(this, arguments); if (!m.lookDone) { m.lookDone = 1; var t = TR.TOWN, s = spotNear(m, Math.floor(t.x + t.w / 2) - 6, Math.floor(t.y + t.h / 2) + 6, 9); m.npcSpots.barber = s ? { x: s.x + 0.5, y: s.y + 0.5 } : { x: t.x + t.w / 2 - 5.5, y: t.y + t.h / 2 + 5.5 }; } return m; };
if (X && X.addTitle) {
  X.addTitle({ id: 'farwander', name: 'Far Wanderer', how: 'Find all six far shrines', ok: function (p) { return TR.far && TR.far.shrinesFound(p) >= 6; } });
  X.addTitle({ id: 'collector', name: 'Collector of Rarities', how: 'Find 5 different rare decorations', ok: function (p) { return Object.keys(p.rareFound || {}).length >= 5; } });
}
var ACH = TR.crafts && TR.crafts.ACH;
if (ACH) ACH.push(
  ['fartowns', 'Over the Long Bridges', 'Find Port Marrow, Highcrag and Hollowmere', function (p) { return ['marrow', 'highcrag', 'hollowmere'].every(function (k) { return (p.towns || []).indexOf(k) >= 0; }); }, 400],
  ['farbosses', 'Legend of the Far Lands', 'Defeat the Jade Coil, Prismheart, the Pale Warden and the Drowned Abbot', function (p) { var b = p.bestiary || {}; return ['jadecoil', 'prismheart', 'palewarden', 'abbot'].every(function (k) { return b[k] > 0; }); }, 1500],
  ['rare1', 'Lucky Find', 'Find your first rare decoration', function (p) { return Object.keys(p.rareFound || {}).length >= 1; }, 200],
  ['rareall', 'The Grand Collection', 'Find every rare decoration', function (p) { return RARE.every(function (r) { return (p.rareFound || {})[r.id]; }); }, 3000],
  ['newlook', 'Fresh Look', 'Visit the barber and change your look', function (p) { return !!p.barbered; }, 50]
);
(function () {
  var S = TR.soc; if (!S) return;
  var bp = S.panel; S.panel = function (c) { var r = bp(c); if (c === 'decor' && r && G.p.home && G.p.home.built) r = [r[0], r[1] + LK.rareHtml()]; return r; };
  var ba = S.act; S.act = function (a, v, b) {
    if (a === 'lookset') { TR.ui.lookSet(curDraft(), v); return 'r'; }
    if (a === 'barbersave') { barberSave(); return 'r'; }
    if (a === 'barberreset') { draft = null; return 'r'; }
    return ba(a, v, b);
  };
  var bm = S.mapMarks; S.mapMarks = function (m, label, leg) {
    bm(m, label, leg); if (m.kind !== 'world') return; var p = G.p;
    (m.shrines || []).forEach(function (s) { var Sx = TR.far.SHRINES[s.si]; if (TR.isExplored(m.id, m, s.y * m.w + s.x)) label(s.x + 0.5, s.y - 0.4, (p.shrines && p.shrines[Sx.id] ? '✨' : '⛩') + ' ' + Sx.name.replace(/^Shrine of the /, ''), '#bfe8ff'); });
    var b = m.npcSpots.barber; if (b) label(b.x, b.y - 1, '✂️', '#e8d8ff');
  };
})();
})();

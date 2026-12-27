/* Thistlereach: house deeds. Buy a Wilderness House Deed and set your house down on any open patch of land
   out in the wild, not just the plot east of town. If you already have a home, the deed moves it, with your
   chest, stands, upgrades, garden and decorations. Friends in your room see your house where you put it. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, T = TR.T, B = TR.B;
var HS = TR.houses = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var P0 = { x: TR.PLOT.x, y: TR.PLOT.y, w: TR.PLOT.w, h: TR.PLOT.h };   // the plot east of town
var LW = P0.w, LH = P0.h, PRICE = 1500;
HS.PRICE = PRICE; HS.DEFAULT = P0;
I.house_deed = { id: 'house_deed', name: 'Wilderness House Deed', t: 'use', icon: '📜', w: 0.1, v: 750, stack: 1, d: 'Use it out in the wild to set down your house on open land of your choice. If you already have a home, it moves there with everything in it.' };
function setPlot(l) { TR.PLOT.x = l.x; TR.PLOT.y = l.y; }

// the world is always made with the plot in its usual place
var baseWorld = TR.makeWorld;
TR.makeWorld = function () { setPlot(P0); return baseWorld.apply(this, arguments); };

/* ---------------- where a house may go ---------------- */
var NATURAL = {}; [T.SAND, T.GRASS, T.HILL, T.SWAMP, T.SNOW, T.ASH, T.DARK, T.FLOWERS, T.LEAVES, T.DUNE, T.HEATH].forEach(function (t) { if (t !== undefined) NATURAL[t] = 1; });
var OKOBJ = { plant: 1, bones: 1, tuft: 1, flower: 1, shrub: 1, rocks: 1, stone: 1, mush: 1, log: 1 };
function overlap(a, b, pad) { pad = pad || 0; return a.x - pad < b.x + LW && b.x < a.x + LW + pad && a.y - pad < b.y + LH && b.y < a.y + LH + pad; }
function canPlace(m, lot, skipRid) {
  var W = m.w, H = m.h, x, y, i;
  if (lot.x < 6 || lot.y < 6 || lot.x + LW > W - 6 || lot.y + LH > H - 6) return 'That is too close to the edge of the world.';
  if (overlap(lot, P0, 4)) return 'That is too close to the plot east of town.';
  var mine = G.p && G.p.home && G.p.home.lot;
  for (var rid in RH) { if (rid === skipRid || !RH[rid].lot) continue; if (overlap(lot, RH[rid].lot, 3)) return 'Another player\'s house is there.'; }
  for (y = lot.y - 4; y < lot.y + LH + 4; y++) for (x = lot.x - 4; x < lot.x + LW + 4; x++) { i = y * W + x; if (m.b[i] === B.TOWN) return 'That is too close to a town. Houses go out in the wild.'; }
  for (y = lot.y - 1; y <= lot.y + LH; y++) for (x = lot.x - 1; x <= lot.x + LW; x++) {
    i = y * W + x; var t = m.t[i], D = TR.TILE[t] || {};
    if (mine && x >= mine.x - 1 && x <= mine.x + LW && y >= mine.y - 1 && y <= mine.y + LH) continue;   // your own house can move a little
    if (D.water) return 'There is water in the way.';
    if (t === T.ROAD || t === T.BRIDGE || t === T.COBBLE) return 'That would block a road.';
    if (!NATURAL[t] && !D.tree) return D.lava ? 'That is too hot to live on.' : 'There is ' + (D.name || 'something').toLowerCase() + ' in the way.';
    var o = m.objs[i]; if (o && !OKOBJ[o.k]) return 'There is ' + (o.name ? o.name.toLowerCase() : 'something') + ' in the way.';
  }
  var es = m.entrances || {}; for (var k in es) { var e = es[k]; if (e && e.x > lot.x - 9 && e.x < lot.x + LW + 9 && e.y > lot.y - 9 && e.y < lot.y + LH + 9) return 'That is too close to a dungeon entrance.'; }
  return '';
}
HS.canPlace = function (lot) { return canPlace(TR.getMap('world'), lot); };

/* ---------------- carving a lot into the world, and putting it back ---------------- */
function carve(m, lot, opt) {
  var W = m.w, key = lot.x + ',' + lot.y, x, y, i;
  m.lotSave = m.lotSave || {};
  if (!m.lotSave[key]) { var s = { t: [], b: [], o: {} }; for (y = lot.y - 1; y <= lot.y + LH; y++) for (x = lot.x - 1; x <= lot.x + LW; x++) { i = y * W + x; s.t.push(m.t[i]); s.b.push(m.b[i]); if (m.objs[i]) s.o[i] = m.objs[i]; } m.lotSave[key] = s; }
  for (y = lot.y - 1; y <= lot.y + LH; y++) for (x = lot.x - 1; x <= lot.x + LW; x++) {
    i = y * W + x; delete m.objs[i];
    var edge = x === lot.x - 1 || y === lot.y - 1 || x === lot.x + LW || y === lot.y + LH;
    var gap = (Math.abs(y - (lot.y + 4.5)) < 1 && (x === lot.x - 1 || x === lot.x + LW)) || (Math.abs(x - (lot.x + LW / 2 - 0.5)) < 1 && (y === lot.y - 1 || y === lot.y + LH));
    var t = m.t[i]; if (TR.TILE[t] && TR.TILE[t].tree) t = t === T.SNOWTREE ? T.SNOW : T.GRASS; if (!NATURAL[t]) t = T.GRASS;
    m.t[i] = edge && !gap ? T.FENCE : t;
  }
  if (!opt || !opt.noSign) m.objs[(lot.y + 3) * W + lot.x] = opt && opt.sign ? opt.sign : { k: 'sign', solid: 1, name: 'House sign' };
  if (TR.clearChunks) TR.clearChunks();
}
function uncarve(m, lot) {
  var W = m.w, key = lot.x + ',' + lot.y, s = m.lotSave && m.lotSave[key], x, y, i, n = 0; if (!s) return;
  for (y = lot.y - 1; y <= lot.y + LH; y++) for (x = lot.x - 1; x <= lot.x + LW; x++) { i = y * W + x; m.t[i] = s.t[n]; m.b[i] = s.b[n]; n++; delete m.objs[i]; if (s.o[i]) m.objs[i] = s.o[i]; }
  delete m.lotSave[key]; if (TR.clearChunks) TR.clearChunks();
}
// the plot east of town, back to an empty fenced plot for sale
function resetDefault(m) {
  var W = m.w, x, y, i, PL = P0;
  for (y = PL.y - 1; y <= PL.y + PL.h; y++) for (x = PL.x - 1; x <= PL.x + PL.w; x++) { i = y * W + x; m.t[i] = T.GRASS; m.b[i] = B.TOWN; delete m.objs[i]; }
  for (x = PL.x - 1; x <= PL.x + PL.w; x++) { m.t[(PL.y - 1) * W + x] = T.FENCE; m.t[(PL.y + PL.h) * W + x] = T.FENCE; }
  for (y = PL.y - 1; y <= PL.y + PL.h; y++) { m.t[y * W + PL.x - 1] = T.FENCE; m.t[y * W + PL.x + PL.w] = T.FENCE; }
  m.t[(PL.y + 4) * W + PL.x - 1] = T.ROAD; m.t[(PL.y + 5) * W + PL.x - 1] = T.ROAD;
  m.objs[(PL.y + 3) * W + PL.x] = { k: 'sign', solid: 1, name: 'Plot sign', oldPlot: 1 };
  if (TR.clearChunks) TR.clearChunks();
}
function shell(m, lot, name) {
  var W = m.w, hx = lot.x + 3, hy = lot.y + 1, x, y;
  for (y = hy; y < hy + 6; y++) for (x = hx; x < hx + 8; x++) { var edge = x === hx || y === hy || x === hx + 7 || y === hy + 5; m.t[y * W + x] = edge ? T.WALL : T.WOOD; delete m.objs[y * W + x]; }
  m.t[(hy + 5) * W + hx + 4] = T.DOOR;
  if (TR.clearChunks) TR.clearChunks();
}

/* ---------------- your own home ---------------- */
var baseApply = TR.applyHome;
TR.applyHome = function (m) {
  if (!m || m.kind !== 'world') return baseApply.apply(this, arguments);
  var h = G.p && G.p.home, lot = h && h.lot;
  if (m.curLot && (!lot || m.curLot.x !== lot.x || m.curLot.y !== lot.y)) { uncarve(m, m.curLot); m.curLot = null; }
  if (lot) {
    setPlot(P0); if (m.wasDefaultHome) { resetDefault(m); m.wasDefaultHome = false; }
    setPlot(lot); if (!m.curLot) { carve(m, lot); m.curLot = { x: lot.x, y: lot.y }; }
  } else { setPlot(P0); if (h && h.built) m.wasDefaultHome = true; }
  return baseApply.apply(this, arguments);
};
function remapKeys(obj, dx, dy) { if (!obj) return obj; var out = {}; Object.keys(obj).forEach(function (k) { var q = k.split(','); out[(+q[0] + dx) + ',' + (+q[1] + dy)] = obj[k]; }); return out; }
function placeHere(lot) {
  var p = G.p, m = TR.getMap('world'), why = canPlace(m, lot);
  if (why) { msg(why, 'warn'); return false; }
  if (TR.count('house_deed') < 1) { msg('You need a Wilderness House Deed.', 'warn'); return false; }
  var had = p.home, old = had && had.lot ? had.lot : P0, dx = lot.x - old.x, dy = lot.y - old.y;
  TR.take('house_deed', 1);
  if (!had) p.home = { built: false, up: {}, chest: [], disp: [null, null, null, null, null, null], bed: false, garden: [0, 0, 0, 0] };
  var h = p.home; h.decor = remapKeys(h.decor, dx, dy); h.yard = remapKeys(h.yard, dx, dy);
  h.lot = { x: lot.x, y: lot.y };
  TR.applyHome(m);
  msg(had && had.built ? '🏡 Your house now stands here, with everything in it! The plot east of town is for sale again.' : had ? '🏡 This land is yours now. Gather what you need, then build your cottage at the house sign.' : '🏡 This land is yours! Gather what you need, then build your cottage at the house sign.', 'quest');
  TR.ui && TR.ui.toast('Your house is here now!'); TR.sfx && TR.sfx('craft');
  p.homesPlaced = (p.homesPlaced || 0) + 1;
  var pp = TR.homePos(); if (TR.solidAt(m, Math.floor(p.x), Math.floor(p.y))) { p.x = pp.hx + 4.5; p.y = pp.hy + 6.5; }
  sendMine(); TR.save && TR.save();
  return true;
}
HS.placeHere = placeHere;

/* ---------------- placing with a deed ---------------- */
var PLACE = null, bar = null;
function lotAtPlayer() { var p = G.p; return { x: Math.round(p.x) - Math.floor(LW / 2), y: Math.round(p.y) - LH - 1 }; }
function startPlace() {
  var p = G.p; if (!G.map || G.map.kind !== 'world') { msg('Use the deed out in the open world.', 'info'); return; }
  if (p.sailing) { msg('Get off your boat first.', 'info'); return; }
  PLACE = { lot: lotAtPlayer(), why: '' }; TR.ui && TR.ui.close && TR.ui.close();
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'houseplace';
    bar.style.cssText = 'position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:4;background:#120e0ae6;border:1px solid #fff3;border-radius:12px;padding:8px 10px;color:#f3ead8;font:600 13px Lexend,system-ui,sans-serif;text-align:center;max-width:min(420px,94vw);box-shadow:0 2px 10px #0009';
    bar.innerHTML = '<div class="hpw" style="margin-bottom:6px"></div><div style="display:flex;gap:8px;justify-content:center"><button type="button" class="hpok">🏡 Place my house here</button><button type="button" class="g hpno">Cancel</button></div>';
    document.body.appendChild(bar);
    bar.querySelector('.hpok').addEventListener('click', function () { if (!PLACE) return; var l = PLACE.lot; if (canPlace(TR.getMap('world'), l)) return; var moving = G.p.home && G.p.home.built; var go = function () { if (placeHere(l)) stopPlace(); }; if (TR.soc && TR.soc.ask) TR.soc.ask(moving ? 'Move your house here, with everything in it? This uses your deed.' : 'Claim this land for your house? This uses your deed.', 'Place it', go, function () {}); else go(); });
    bar.querySelector('.hpno').addEventListener('click', function () { stopPlace(); msg('You put the deed away.', 'info'); });
  }
  bar.hidden = false; refreshBar(); msg('Walk to where you want your house. It goes just north of you, in the outline. Then press Place.', 'info');
}
function stopPlace() { PLACE = null; if (bar) bar.hidden = true; }
HS.startPlace = startPlace; HS.stopPlace = stopPlace; HS.placing = function () { return PLACE; };
function refreshBar() {
  if (!PLACE || !bar) return; var why = canPlace(TR.getMap('world'), PLACE.lot); PLACE.why = why;
  bar.querySelector('.hpw').textContent = why ? '🚫 ' + why : '✅ This spot is open. Your house would go in the outline.';
  bar.querySelector('.hpok').disabled = !!why;
}
setInterval(function () {
  if (!PLACE) return;
  if (!G.p || G.p.dead || !G.map || G.map.kind !== 'world' || document.body.classList.contains('title')) { stopPlace(); return; }
  var l = lotAtPlayer(); if (l.x !== PLACE.lot.x || l.y !== PLACE.lot.y) { PLACE.lot = l; refreshBar(); }
}, 150);
var baseUse = TR.useItem;
TR.useItem = function (it) { if (it && it.id === 'house_deed') { startPlace(); return; } return baseUse.apply(this, arguments); };
// draw the outline while placing
var baseGround = TR.groundFx;
TR.groundFx = function (ctx, m, ts, z, cam) {
  if (baseGround) baseGround.apply(this, arguments);
  if (!PLACE || m.kind !== 'world') return;
  var l = PLACE.lot, ok = !PLACE.why, x = (l.x - 1) * ts - cam.x, y = (l.y - 1) * ts - cam.y, w = (LW + 2) * ts, h = (LH + 2) * ts, t = G.time;
  ctx.save(); ctx.fillStyle = ok ? 'rgba(90,208,106,.16)' : 'rgba(226,74,58,.18)'; ctx.fillRect(x, y, w, h);
  ctx.setLineDash([8 * z, 6 * z]); ctx.lineDashOffset = -t * 20; ctx.lineWidth = 3 * z; ctx.strokeStyle = ok ? '#7dff9a' : '#ff6b5a'; ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]); ctx.globalAlpha = 0.5; ctx.fillStyle = ok ? '#c9a06a' : '#8a3a2a'; ctx.fillRect((l.x + 3) * ts - cam.x, (l.y + 1) * ts - cam.y, 8 * ts, 6 * ts);
  ctx.restore();
};

/* the plot sign once you have moved away, and buying deeds */
var baseInteract = TR.interactObj;
TR.interactObj = function (o, key) {
  if (o && o.k === 'sign' && G.p && G.p.home && G.p.home.lot && G.map && G.map.kind === 'world' && (o.oldPlot || key === (P0.y + 3) * G.map.w + P0.x)) { msg('This plot is for sale again. Your house stands out in the wild now.', 'info'); return; }
  if (o && o.k === 'sign' && o.rhouse) { msg('This is ' + o.rhouse + '\'s house.', 'info'); return; }
  return baseInteract.apply(this, arguments);
};
TR.homeExtra = function () {
  var p = G.p, h = p.home, can = p.gold >= PRICE, have = TR.count('house_deed');
  var s = '<h3>📜 A house in the wild</h3><p class="small">' + (h && h.built ? 'Want your house somewhere else? A Wilderness House Deed lets you set it down on open land out in the wild. Your chest, stands, upgrades, garden and decorations all move with it.' : 'A Wilderness House Deed lets you claim open land out in the wild instead of the plot east of town.') + ' Not in towns, on roads, in water or near dungeon entrances.</p>';
  if (h && h.lot) s += '<p class="small mut">Your house stands out in the wild, at ' + Math.round(h.lot.x + LW / 2) + ', ' + Math.round(h.lot.y + LH / 2) + ' on your map.</p>';
  s += '<div class="row"><button class="sm" data-act="hdeedbuy" data-fk="hdb"' + (can ? '' : ' disabled') + '>Buy a deed (' + PRICE + ' gold)</button>' + (have ? '<button class="sm g" data-act="hdeeduse" data-fk="hdu">Use your deed (' + have + ')</button>' : '') + '</div>';
  return s;
};
(function () {
  var S = TR.soc; if (!S) return;
  var ba = S.act; S.act = function (a, v, b) {
    if (a === 'hdeedbuy') { var p = G.p; if (p.gold < PRICE) { msg('You need ' + PRICE + ' gold.', 'warn'); return 'r'; } p.gold -= PRICE; TR.give('house_deed', 1); TR.sfx && TR.sfx('coin'); msg('You buy a Wilderness House Deed. Use it from your pack out in the wild.', 'quest'); TR.save && TR.save(); return 'r'; }
    if (a === 'hdeeduse') { startPlace(); return 'stop'; }
    return ba(a, v, b);
  };
  var bm = S.mapMarks; S.mapMarks = function (m, label, leg) {
    bm(m, label, leg); if (m.kind !== 'world') return;
    Object.keys(RH).forEach(function (rid) { var q = RH[rid]; if (q.on && q.lot) label(q.lot.x + LW / 2, q.lot.y - 0.5, '🏠 ' + q.name, '#bfe8ff'); });
  };
  var bn = S.netMsg; S.netMsg = function (d, f) { if (d && d.t === 'xhs') return HS.netMsg(d, f); return bn(d, f); };
})();

/* ---------------- friends' houses ---------------- */
var RH = {};   // rid -> { lot, built, name, on }
HS.remote = function () { return RH; };
function sendMine() {
  var N = TR.net, h = G.p && G.p.home; if (!N || !N.on || !N.sendMsg) return;
  if (h && h.lot) N.sendMsg({ t: 'xhs', x: h.lot.x, y: h.lot.y, b: h.built ? 1 : 0 }); else N.sendMsg({ t: 'xhs', x: -1, y: -1, b: 0 });
}
HS.sendMine = sendMine;
function dropRemote(rid) { var q = RH[rid]; if (!q) return; if (q.on && q.map && q.map === (G.maps && G.maps.world)) uncarve(q.map, q.lot); delete RH[rid]; }
function applyRemote(rid) {
  var q = RH[rid], m = G.maps && G.maps.world; if (!q || !m || q.on) return;
  var mine = G.p && G.p.home && G.p.home.lot;
  if ((mine && overlap(q.lot, mine, 1)) || canPlace(m, q.lot, rid)) return;   // a spot that clashes is left alone
  carve(m, q.lot, { sign: { k: 'sign', solid: 1, name: q.name + '\'s house sign', rhouse: q.name } });
  if (q.built) shell(m, q.lot, q.name);
  q.on = true; q.map = m;
  var p = G.p; if (G.map === m && TR.solidAt(m, Math.floor(p.x), Math.floor(p.y))) { var c = TR.clearSpot(m, p.x, p.y, 8); if (c) { p.x = c.x; p.y = c.y; } }
}
HS.netMsg = function (d, from) {
  var N = TR.net, r = N && N.remotes && N.remotes[from]; if (!r) return true;
  var x = Math.floor(+d.x), y = Math.floor(+d.y), q = RH[from];
  if (x < 0 || y < 0 || !isFinite(x) || !isFinite(y)) { dropRemote(from); return true; }
  if (q && q.lot.x === x && q.lot.y === y && q.built === !!d.b) return true;
  dropRemote(from);
  RH[from] = { lot: { x: x, y: y }, built: !!d.b, name: String(r.n || 'Friend').slice(0, 16), on: false };
  applyRemote(from);
  return true;
};
var lastSend = 0, lastRemotes = '';
setInterval(function () {
  var N = TR.net; if (!G.p) return;
  if (!N || !N.on) { Object.keys(RH).forEach(dropRemote); lastRemotes = ''; return; }
  Object.keys(RH).forEach(function (rid) { var q = RH[rid]; if (q.on && q.map !== (G.maps && G.maps.world)) q.on = false; if (!N.remotes[rid]) dropRemote(rid); else if (!q.on) applyRemote(rid); });
  var rs = Object.keys(N.remotes || {}).sort().join(',');
  if (rs !== lastRemotes || Date.now() - lastSend > 20000) { lastRemotes = rs; lastSend = Date.now(); if (G.p.home && G.p.home.lot) sendMine(); }
}, 1500);

var ACH = TR.crafts && TR.crafts.ACH;
if (ACH) ACH.push(['wildhome', 'Homesteader', 'Set your house down out in the wild', function (p) { return !!(p.home && p.home.lot); }, 400]);
})();

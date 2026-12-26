/* Thistlereach: dungeon vaults. Each dungeon boss can drop a key, and the deepest floor of that dungeon
   has a sealed vault with extra treasure behind an iron door. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, T = TR.T, X = TR.ex;
var V = TR.vaults = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function vaultDuns() { return TR.DUNGEONS.filter(function (d) { return d.boss && !d.noFloors && !d.delve && d.id !== 'delve' && d.id !== 'deepmine'; }); }
function keyId(d) { return 'vkey_' + d.id; }
vaultDuns().forEach(function (d) { I[keyId(d)] = { id: keyId(d), name: 'Vault Key: ' + d.name.replace(/^The /, ''), t: 'misc', icon: '🗝️', w: 0.1, v: 200, stack: 1, d: 'An old iron key from ' + (M[d.boss] ? M[d.boss].name : 'the boss') + '. It opens the sealed vault on the deepest floor of ' + d.name + '.' }; });
V.keyId = keyId;

/* carve a sealed vault room beside one of the deepest floor's rooms */
function carveVault(m) {
  var W = m.w, H = m.h, R = TR.rng(9100 + m.w + (m.dun ? m.dun.id.length * 37 : 0)), rooms = [];
  // find rooms by scanning floor tiles near the boss's room and the stairs: try every floor tile on a wall edge
  var tries = [];
  for (var y = 3; y < H - 3; y++) for (var x = 3; x < W - 3; x++) {
    if (m.t[y * W + x] !== T.CFLOOR) continue;
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) { if (m.t[(y + d[1]) * W + x + d[0]] === T.CWALL) tries.push({ x: x, y: y, dx: d[0], dy: d[1] }); });
  }
  for (var n = 0; n < 400 && tries.length; n++) {
    var t = tries[Math.floor(R() * tries.length)], dx = t.dx, dy = t.dy;
    var door = { x: t.x + dx, y: t.y + dy }, rw = 5, rh = 4, rx, ry;
    if (dy) { rx = door.x - 2; ry = dy < 0 ? door.y - rh : door.y + 1; } else { ry = door.y - 1; rx = dx < 0 ? door.x - rw : door.x + 1; if (dx) { rw = 4; rh = 5; ry = door.y - 2; rx = dx < 0 ? door.x - rw : door.x + 1; } }
    if (rx < 2 || ry < 2 || rx + rw > W - 2 || ry + rh > H - 2) continue;
    var ok = true;
    for (var yy = ry - 1; yy <= ry + rh && ok; yy++) for (var xx = rx - 1; xx <= rx + rw && ok; xx++) { if (xx === door.x && yy === door.y) continue; if (m.t[yy * W + xx] !== T.CWALL) ok = false; }
    if (!ok || m.objs[t.y * W + t.x]) continue;
    for (yy = ry; yy < ry + rh; yy++) for (xx = rx; xx < rx + rw; xx++) { m.t[yy * W + xx] = T.CFLOOR; delete m.objs[yy * W + xx]; }
    m.t[door.y * W + door.x] = T.CFLOOR;
    m.objs[door.y * W + door.x] = { k: 'vaultdoor', solid: 1, name: 'Sealed vault door', dun: m.dun.id };
    var spots = [], cx = rx + Math.floor(rw / 2), cy = ry + Math.floor(rh / 2);
    for (yy = ry; yy < ry + rh; yy++) for (xx = rx; xx < rx + rw; xx++) if (Math.abs(xx - door.x) + Math.abs(yy - door.y) > 2) spots.push({ x: xx, y: yy, d: Math.abs(xx - cx) + Math.abs(yy - cy) });
    spots.sort(function (a, b) { return a.d - b.d; });
    spots.slice(0, 3).forEach(function (s, i) { m.objs[s.y * W + s.x] = { k: 'chest', solid: 1, tier: (m.dun.tier || 1) + 4, big: 1, vault: 1, name: 'Vault chest' }; });
    m.vault = { x: door.x, y: door.y, rx: rx, ry: ry, rw: rw, rh: rh };
    return true;
  }
  return false;
}
var baseMake = TR.makeDungeon;
TR.makeDungeon = function (dunId, floor) {
  var m = baseMake.apply(this, arguments);
  if (m && m.boss && floor === 3 && m.dun && !m.dun.noFloors && !m.dun.delve && I[keyId(m.dun)]) carveVault(m);
  return m;
};

/* keys from bosses */
if (X && X.extraLoot) { var baseLoot = X.extraLoot; X.extraLoot = function (e) {
  var r = baseLoot.apply(this, arguments), m = G.map, p = G.p, base = e && (e.M && e.M.base || e.id);
  if (p && m && m.dun && m.dun.boss === base && I[keyId(m.dun)]) { p.vaultKeys = p.vaultKeys || {}; var first = !p.vaultKeys[m.dun.id]; if (first || Math.random() < 0.5) { r.push({ id: keyId(m.dun), n: 1 }); p.vaultKeys[m.dun.id] = 1; setTimeout(function () { msg('🗝️ ' + e.M.name + ' dropped a Vault Key! The sealed vault on this floor is marked on your map.', 'quest'); }, 60); } }
  return r;
}; }

/* opening the vault */
function openVault(o, key) {
  var m = G.map, D = TR.DUNGEONS.filter(function (d) { return d.id === o.dun; })[0], kid = D && keyId(D);
  if (o.open) return;
  if (!kid || TR.count(kid) < 1) { msg('A sealed iron door with a heavy lock. ' + (D && M[D.boss] ? M[D.boss].name + ' carries the key.' : 'A dungeon boss carries the key.'), 'info'); return; }
  TR.take(kid, 1); o.open = 1; o.solid = 0; o.name = 'Open vault door'; TR.sfx && TR.sfx('quest');
  var p = G.p; p.vaultsOpened = (p.vaultsOpened || 0) + 1;
  for (var i = 0; i < 16; i++) G.fx.push({ k: 'pt', x: m.vault.x + 0.5, y: m.vault.y + 0.3, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3, c: '#ffd34d', life: 0.9, max: 0.9 });
  msg('✅ The key turns with a loud clunk. The vault of ' + D.name + ' is open, and three vault chests wait inside!', 'quest'); TR.ui && TR.ui.toast('Vault opened!');
  TR.save && TR.save();
}
V.openVault = openVault;
var baseInteract = TR.interactObj;
TR.interactObj = function (o, key) {
  if (o && o.k === 'vaultdoor') { openVault(o, key); return; }
  if (o && o.k === 'chest' && o.vault && !o.open) {
    var r = baseInteract.apply(this, arguments), p = G.p, extra = [], tier = o.tier || 4;
    var gold = TR.rint(150, 300) * Math.max(1, tier - 3); p.gold += gold; extra.push(gold + ' gold');
    var gem = ['gem_ruby', 'gem_sapphire', 'gem_amethyst'][TR.rint(0, 2)]; TR.give(gem, 1, true); extra.push(I[gem].name);
    if (TR.UNIQUES && Math.random() < 0.08) { var D = G.map.dun, u = D && M[D.boss] && M[D.boss].unique; var U = u && TR.UNIQUES[u]; if (U) { TR.addItem(p.pack, TR.mkGear(U.base, U.mat, { name: U.name, mods: JSON.parse(JSON.stringify(U.mods)), rar: 3, d: U.d })); extra.push(U.name); } }
    if (TR.lookx && TR.lookx.RARE && Math.random() < 0.05) { var rd = TR.lookx.RARE[TR.rint(0, TR.lookx.RARE.length - 1)]; TR.give(rd.id, 1, true); extra.push('★ ' + rd.name); p.rareFound = p.rareFound || {}; p.rareFound[rd.id] = (p.rareFound[rd.id] || 0) + 1; TR.ui && TR.ui.toast('★ Rare find: ' + rd.name + '!'); }
    msg('The vault chest also holds ' + extra.join(', ') + '.', 'loot');
    return r;
  }
  return baseInteract.apply(this, arguments);
};
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  if (o.k !== 'vaultdoor') return baseDraw.apply(this, arguments);
  if (o.open) { g.fillStyle = '#120c08'; g.fillRect(x + 4, y + 2, 24, 30); g.fillStyle = '#3a3a42'; g.fillRect(x + 2, y, 3, 32); g.fillRect(x + 27, y, 3, 32); g.fillRect(x + 2, y, 28, 3); return; }
  var gl = (Math.sin((time || 0) * 2.5) + 1) / 2;
  g.fillStyle = '#3a3a42'; g.fillRect(x + 2, y, 28, 32); g.fillStyle = '#5a5e68'; g.fillRect(x + 4, y + 2, 24, 30);
  g.fillStyle = '#44474f'; [8, 16, 24].forEach(function (q) { g.fillRect(x + 4, y + q, 24, 2); });
  g.fillStyle = '#2a2a30'; [[7, 5], [25, 5], [7, 28], [25, 28]].forEach(function (q) { g.beginPath(); g.arc(x + q[0], y + q[1], 1.3, 0, 7); g.fill(); });
  g.fillStyle = '#d9b24a'; g.fillRect(x + 12, y + 13, 8, 9); g.fillStyle = '#1a1208'; g.beginPath(); g.arc(x + 16, y + 16.5, 1.5, 0, 7); g.fill(); g.fillRect(x + 15.4, y + 17, 1.2, 3);
  g.fillStyle = 'rgba(255,211,77,' + (0.15 + gl * 0.25).toFixed(2) + ')'; g.fillRect(x + 11, y + 12, 10, 11);
};
(function () { var S = TR.soc; if (!S) return; var bm = S.mapMarks; S.mapMarks = function (m, label, leg) { bm(m, label, leg); if (m.vault && (TR.isExplored(m.id, m, m.vault.y * m.w + m.vault.x) || (G.p.vaultKeys || {})[m.dun && m.dun.id])) { var o = m.objs[m.vault.y * m.w + m.vault.x]; label(m.vault.x + 0.5, m.vault.y - 0.2, o && o.open ? '🗝️ Open vault' : '🔒 Vault', '#ffd34d'); } }; })();
var ACH = TR.crafts && TR.crafts.ACH;
if (ACH) ACH.push(['vault1', 'Vault Breaker', 'Open a dungeon vault', function (p) { return (p.vaultsOpened || 0) >= 1; }, 300], ['vault10', 'Master of Keys', 'Open 10 dungeon vaults', function (p) { return (p.vaultsOpened || 0) >= 10; }, 1000]);
})();

/* Thistlereach: menus, panels, HUD and the title screen. */
(function () {
'use strict';
var TR = window.TR, G = TR.G;
var $ = function (s, r) { return (r || document).querySelector(s); };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
function applyTextOpts() { var b = document.body, o = G.opts, g = o.gainSize === undefined ? 1 : o.gainSize, l = o.logSize === undefined ? 1 : o.logSize; [0, 1, 2, 3].forEach(function (i) { b.classList.toggle('gs-' + i, i === g); b.classList.toggle('ls-' + i, i === l); }); }
var ui = TR.ui = {}, cur = null, curArg = null, needs = false, lastRender = 0, sel = null, npc = null, npcTab = null, hotPick = null, craftMat = {}, logEl, packFilter = 'all';
var RAR = ['', 'r1', 'r2', 'r3'];
function fmt1(v) { return (Math.round(v * 10) / 10).toFixed(1); }

ui.dirty = function () { needs = true; };
ui.log = function (t, k) {
  if (!logEl) return; var d = document.createElement('div'); d.className = 'm ' + (k || ''); d.textContent = t; logEl.appendChild(d);
  while (logEl.children.length > 7) logEl.removeChild(logEl.firstChild);
  setTimeout(function () { d.classList.add('old'); }, 9000);
};
var toastT = 0;
ui.toast = function (t) { var el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2600); };
var regT = 0;
ui.region = function (t) { var el = $('#region'); el.textContent = t; el.classList.add('on'); clearTimeout(regT); regT = setTimeout(function () { el.classList.remove('on'); }, 2600); };
ui.mapChanged = function () { if (cur === 'map') render(); };
ui.isOpen = function () { return !!cur; };
ui.current = function () { return cur; };
ui.panelHasFocus = function () { var a = document.activeElement; return !!(a && $('#panel').contains(a) && a.tagName !== 'DIV' && a.tagName !== 'SECTION'); };
ui.modalKeys = function () { return false; };
ui.closeTop = function () { if (hotPick) { hotPick = null; render(); return true; } if (cur) { ui.close(); return true; } ui.open('menu'); return true; };
ui.toggle = function (n) { if (cur === n) ui.close(); else ui.open(n); };
var codeShown = false;
ui.open = function (n, arg) { codeShown = false; cur = n; curArg = arg || null; sel = null; hotPick = null; if (n !== 'npc') npc = null; if (arg && n === 'craft') craftTab = arg; $('#panel').hidden = false; document.body.classList.add('panel-open'); render(true); var h = $('#panel h2'); h && h.focus(); };
ui.close = function () { cur = null; npc = null; hotPick = null; $('#panel').hidden = true; document.body.classList.remove('panel-open'); $('#view').focus({ preventScroll: true }); };
ui.openNpc = function (def, tab) { npc = def; npcTab = tab || defaultTab(def); if (def.id === 'pell') TR.guideDone('talk'); ui.open('npc'); };
function defaultTab(d) { return { guild: 'bounty', shop: 'buy', smith: 'buy', healer: 'heal', bank: 'bank', folk: 'quest', stable: 'stable', dock: 'boats', coach: 'coach', fest: 'fest' }[d.role] || (TR.NPC_TABS && TR.NPC_TABS[d.role] ? TR.NPC_TABS[d.role][0][0] : 'buy'); }
ui.npcDef = function () { return npc; };

/* ---------------- HUD ---------------- */
var hudCache = {};
ui.frame = function () {
  var p = G.p; if (!p) return;
  function bar(id, v, max) { var k = Math.round(v) + '/' + max; if (hudCache[id] === k) return; hudCache[id] = k; var el = $('#' + id); el.querySelector('i').style.width = (100 * TR.clamp(v / max, 0, 1)) + '%'; el.querySelector('b').textContent = Math.max(0, Math.round(v)) + ' / ' + max; }
  bar('hpb', p.hp, TR.maxHp()); bar('mpb', p.mana, TR.maxMana()); bar('spb', p.stam, TR.maxStam());
  var st = []; if (TR.lands && G.map && G.map.kind === 'world') st.push(TR.lands.status()); if (TR.trv && TR.trv.status()) st.push(TR.trv.status()); if (TR.ex && G.map && G.map.kind === 'world' && TR.ex.isNight()) st.push('🌙 Night'); if (TR.crafts && TR.crafts.status) TR.crafts.status().forEach(function (q) { st.push(q); }); if (p.poisonT > G.now) st.push('☠️ Poisoned'); if (p.buffs.ward > G.now) st.push('🪨 Ward'); if (p.buffs.might > G.now) st.push('💪 Might'); if (p.buffs.insight > G.now) st.push('🧠 Insight'); if (p.slowT > G.now) st.push('🐌 Slowed'); if (p.food && p.food.until > G.now) st.push('🍖 Eating'); if (TR.packWeight() > TR.maxWeight()) st.push('🎒 Heavy'); if (TR.adv) st = st.concat(TR.adv.statusLine());
  var sk = st.join(' · ') + '|' + p.gold; if (hudCache.st !== sk) { hudCache.st = sk; $('#buffs').textContent = st.join('  '); $('#gold').textContent = '🪙 ' + p.gold; }
  var t = G.target && G.target.hp > 0 ? G.target : null, tk = t ? t.M.name + Math.round(t.hp) : '';
  if (hudCache.t !== tk) { hudCache.t = tk; var te = $('#target'); te.hidden = !t; if (t) { te.querySelector('span').textContent = t.M.name + (t.M.boss ? ' (boss)' : ''); te.querySelector('i').style.width = (100 * t.hp / t.max) + '%'; te.querySelector('i').style.background = TR.hostile(t) ? '#e24a3a' : '#e8c34a'; } }
  // hotbar
  var hk = p.hot.map(function (h) { if (!h) return '-'; if (h.a) return h.a; if (h.i) return h.i + TR.count(h.i); var S = TR.SPELL[h.s]; return h.s + (p.mana >= S.mana ? 1 : 0) + (TR.skill('spellcraft') >= S.req ? 1 : 0); }).join(',');
  if (hudCache.hot !== hk) { hudCache.hot = hk; drawHot(); }
  if (needs && cur && performance.now() - lastRender > 250) render();
  ui.mini();
};
ui.drawHot = function () { drawHot(); };
function drawHot() {
  var p = G.p, el = $('#hot'); el.innerHTML = '';
  p.hot.forEach(function (h, i) {
    var b = document.createElement('button'); b.className = 'hs'; b.dataset.k = i;
    if (!h) { b.innerHTML = '<small>' + (i + 1) + '</small>'; b.setAttribute('aria-label', 'Empty hotbar slot ' + (i + 1)); b.classList.add('empty'); }
    else if (h.i) { var n = TR.count(h.i); b.innerHTML = '<small>' + (i + 1) + '</small><span>' + TR.ITEMS[h.i].icon + '</span><em>' + n + '</em>'; b.setAttribute('aria-label', TR.ITEMS[h.i].name + ', ' + n + ' left, key ' + (i + 1)); if (!n) b.classList.add('off'); }
    else if (TR.adv && TR.adv.ICONS[h.a]) { b.innerHTML = '<small>' + (i + 1) + '</small><span>' + TR.adv.ICONS[h.a] + '</span><em>' + TR.adv.KEYS[h.a] + '</em>'; b.setAttribute('aria-label', TR.adv.NAMES[h.a] + ', key ' + (i + 1)); }
    else if (h.a === 'meditate') { b.innerHTML = '<small>' + (i + 1) + '</small><span>🧘</span><em>G</em>'; b.setAttribute('aria-label', 'Meditate to get mana back faster, key ' + (i + 1)); }
    else if (h.a === 'tame') { b.innerHTML = '<small>' + (i + 1) + '</small><span>🐾</span><em>T</em>'; b.setAttribute('aria-label', 'Tame the animal you are targeting, key ' + (i + 1)); }
    else { var S = TR.SPELL[h.s]; b.innerHTML = '<small>' + (i + 1) + '</small><span>' + S.icon + '</span><em>' + S.mana + '</em>'; b.setAttribute('aria-label', 'Cast ' + S.name + ', ' + S.mana + ' mana, key ' + (i + 1)); if (p.mana < S.mana || TR.skill('spellcraft') < S.req) b.classList.add('off'); }
    b.onclick = function () { TR.audio(); TR.useHot(i); };
    el.appendChild(b);
  });
}
var miniT = 0;
ui.mini = function () {
  var c = $('#mini'); if (!c || c.offsetParent === null) return; if (performance.now() - miniT < 400) return; miniT = performance.now();
  var g = c.getContext('2d'), m = G.map, p = G.p, R = m.kind === 'world' ? 38 : 26, s = c.width / (R * 2);
  g.fillStyle = '#0a0f14'; g.fillRect(0, 0, c.width, c.height);
  for (var y = -R; y < R; y++) for (var x = -R; x < R; x++) {
    var tx = Math.floor(p.x) + x, ty = Math.floor(p.y) + y; if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) continue; var i = ty * m.w + tx;
    if (!TR.isExplored(m.id, m, i)) continue; g.fillStyle = tileColor(m, m.t[i]); g.fillRect((x + R) * s, (y + R) * s, Math.ceil(s), Math.ceil(s));
  }
  m.mobs.forEach(function (e) { if (e.hp <= 0) return; var x2 = e.x - p.x + R, y2 = e.y - p.y + R; if (x2 < 0 || y2 < 0 || x2 > R * 2 || y2 > R * 2) return; g.fillStyle = e.M.ag === 0 ? '#e8e0a0' : e.M.boss ? '#ff40ff' : '#ff4a3a'; g.fillRect(x2 * s - 1.5, y2 * s - 1.5, 3, 3); });
  g.fillStyle = '#fff'; g.fillRect(c.width / 2 - 2, c.height / 2 - 2, 4, 4); g.strokeStyle = '#000'; g.strokeRect(c.width / 2 - 2.5, c.height / 2 - 2.5, 5, 5);
};
var TCOL = {};
function tileColor(m, t) {
  var T = TR.T, th = TR.THEMES[m.theme] || TR.THEMES.crypt;
  if (m.kind !== 'world') return t === T.CWALL ? th.w : t === T.UP || t === T.DOWN ? '#ffd34d' : th.f;
  return TCOL[t] || (TCOL[t] = ({ 0: '#25588f', 1: '#3a87c2', 2: '#e2cd8e', 3: '#5c9a42', 4: '#2f7a34', 5: '#9a8a66', 6: '#6e665a', 7: '#4f6b3c', 8: '#eaf2f7', 9: '#245a3c', 10: '#b38c5c', 11: '#9a9a94', 12: '#5e5a55', 13: '#a0703f', 14: '#8a5e34', 15: '#58504d', 16: '#e85a14', 19: '#ffd34d', 21: '#3c6634', 22: '#6aab4c', 23: '#7a4a24', 24: '#8f99a2', 25: '#2e2828', 26: '#1f3d24', 27: '#56703a', 28: '#7a5530', 29: '#b08a3a', 30: '#c8642a', 31: '#e6c27e', 32: '#5a8a3a', 33: '#a5553a', 34: '#7a6a88', 35: '#3a3050', 36: '#8a5cff' })[t] || '#888');
}
TR.tileColor = tileColor;

/* ---------------- panel rendering ---------------- */
var craftTab = 'mining';
function render(force) {
  if (!cur) return;
  // don't rebuild the room panel while someone is typing a code (phones lose what they typed)
  if (!force && (cur === 'mp' || cur === 'trade' || cur === 'stall') && document.activeElement && (document.activeElement.id === 'mpcode' || document.activeElement.id === 'trgold' || document.activeElement.id === 'stprice')) { needs = true; return; } needs = false; lastRender = performance.now();
  var body = $('#panel .body'), title = $('#panel h2');
  var af = document.activeElement, fk = af && af.dataset ? af.dataset.fk : null, sc = body.scrollTop;
  var html = '', t = '';
  switch (cur) {
    case 'code': if (!force && codeShown) return; codeShown = true; title.textContent = '🔑 Save code'; body.innerHTML = TR.codes.viewHtml(G.p.name); TR.codes.bindView(body, TR.slot, G.p.name); return;
    case 'journal': t = '📖 Journal'; html = TR.ex.journalHtml(); break;
    case 'trade': t = '🤝 Trade'; html = TR.ex.tradeHtml(); break;
    case 'pack': t = '🎒 Backpack'; html = packHtml(); break;
    case 'gear': t = '🛡️ Character'; html = gearHtml(); break;
    case 'skills': t = '📜 Skills'; html = skillsHtml(); break;
    case 'craft': t = '🔨 Craft'; html = craftHtml(); break;
    case 'spells': t = '✨ Spellbook'; html = spellsHtml(); break;
    case 'map': t = '🗺️ Map'; html = '<canvas id="bigmap" width="560" height="560" aria-label="Map of the places you have explored"></canvas><p class="mut small" id="maplegend"></p>'; break;
    case 'quests': t = '📌 Quests'; html = questsHtml(); break;
    case 'help': t = '❓ How to play'; html = helpHtml(); break;
    case 'menu': t = '⚙️ Menu'; html = menuHtml(); break;
    case 'mp': t = '👥 Play with friends'; html = mpHtml(); break;
    case 'say': t = '💬 Say something'; html = sayHtml(); break;
    case 'npc': t = npc.name; html = npcHtml(); break;
    case 'home': t = '🏡 Your Home'; html = homeHtml() + (TR.homeExtra ? TR.homeExtra() : ''); break;
    case 'homechest': t = '📦 Home Chest'; html = homeChestHtml(); break;
    case 'stand': t = '🏺 Display Stand'; html = standHtml(); break;
    default: var so = TR.soc && TR.soc.panel(cur); if (so) { t = so[0]; html = so[1]; } break;
    case 'tmap': t = '🗺️ Treasure Map'; html = '<canvas id="tmapc" width="320" height="320" aria-label="Treasure map with a red X"></canvas><p id="tmaphint"></p><p class="mut small">Stand on the X with a pickaxe in your pack, then use the map again to dig. A guardian will try to stop you.</p>'; break;
  }
  title.textContent = t; body.innerHTML = html; body.scrollTop = sc;
  if (hotPick) { var hp = document.createElement('div'); hp.className = 'hotpick'; hp.innerHTML = '<p><b>Put on which hotbar slot?</b></p><div class="row">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var h = G.p.hot[i], lab = h ? (h.a ? (h.a === 'meditate' ? '🧘' : TR.adv && TR.adv.ICONS[h.a] ? TR.adv.ICONS[h.a] : '🐾') : h.i ? TR.ITEMS[h.i].icon : TR.SPELL[h.s].icon) : '·'; return '<button data-act="hotset" data-v="' + i + '" data-fk="hp' + i + '" aria-label="Slot ' + (i + 1) + '">' + (i + 1) + ' ' + lab + '</button>'; }).join('') + '</div><button class="g sm" data-act="hotcancel">Cancel</button>'; body.prepend(hp); }
  if (fk) { var el = body.querySelector('[data-fk="' + fk + '"]'); if (el) el.focus({ preventScroll: true }); }
  if (cur === 'map') drawBigMap();
  if (cur === 'gear') drawDoll();
  if (cur === 'tmap') drawTMap();
  var mv = $('#mvol'); if (mv) mv.oninput = function () { G.opts.musicVol = +mv.value; var mt = $('#mvolv'); if (mt) mt.textContent = mv.value + '%'; TR.saveOpts(); };
  var mi = $('#mpcode'); if (mi) { mi.oninput = function () { mpCode = mi.value; }; mi.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); mpCode = mi.value; mi.blur(); TR.net.join(mpCode); render(true); } }; }
}
ui.render = render;

function itemRow(it, i, extra) {
  var n = it.n > 1 ? ' <em>×' + it.n + '</em>' : '', r = TR.rarity(it);
  return '<button class="it ' + RAR[r] + (sel === it ? ' sel' : '') + '" data-act="sel" data-v="' + i + '" data-fk="it' + i + '"><span class="ic">' + TR.itemIcon(it) + '</span><span class="nm">' + esc(TR.itemName(it)) + n + '</span>' + (extra || '') + '</button>';
}
function sortPack(list) {
  var order = { weapon: 0, shield: 1, head: 2, chest: 3, legs: 4, hands: 5, feet: 6, neck: 7, ring: 8 }, tord = { pot: 10, food: 11, use: 12, ammo: 13, tool: 14, reag: 15, res: 16, misc: 17, gem: 18, map: 19, quest: 21 };
  return list.map(function (it, i) { return { it: it, i: i, o: it.g ? order[TR.GEAR[it.g].slot] : tord[TR.ITEMS[it.id].t] || 20 }; }).sort(function (a, b) { return a.o - b.o || TR.itemName(a.it).localeCompare(TR.itemName(b.it)); });
}
var FILTERS = [['all', 'All'], ['gear', 'Gear'], ['use', 'Use'], ['res', 'Materials'], ['tool', 'Tools']];
function packHtml() {
  var p = G.p, w = TR.packWeight(), mw = TR.maxWeight();
  var h = '<div class="row between"><span>🪙 <b>' + p.gold + '</b> gold</span><span class="' + (w > mw ? 'bad' : '') + '">Weight ' + w + ' / ' + mw + '</span></div>';
  h += '<div class="wbar"><i style="width:' + Math.min(100, w / mw * 100) + '%;' + (w > mw ? 'background:#e24a3a' : '') + '"></i></div>';
  h += '<div class="chips" role="group" aria-label="Show">' + FILTERS.map(function (f) { return '<button class="chip" aria-pressed="' + (packFilter === f[0]) + '" data-act="pf" data-v="' + f[0] + '" data-fk="pf' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>';
  if (TR.trv) h += TR.trv.packBtn();
  if (sel && p.pack.indexOf(sel) >= 0) h += detailHtml(sel, 'pack');
  var list = sortPack(p.pack).filter(function (x) { var it = x.it; if (packFilter === 'all') return true; if (packFilter === 'gear') return !!it.g; var t = it.id && TR.ITEMS[it.id].t; if (packFilter === 'use') return ['pot', 'food', 'use', 'ammo'].indexOf(t) >= 0; if (packFilter === 'tool') return t === 'tool'; return ['res', 'reag', 'misc', 'gem', 'map', 'quest'].indexOf(t) >= 0; });
  h += '<div class="list">' + (list.length ? list.map(function (x) { return itemRow(x.it, x.i); }).join('') : '<p class="mut">Nothing here.</p>') + '</div>';
  return h;
}
function detailHtml(it, where) {
  var h = '<div class="detail ' + RAR[TR.rarity(it)] + '"><h3>' + TR.itemIcon(it) + ' ' + esc(TR.itemName(it)) + (it.n > 1 ? ' ×' + it.n : '') + '</h3><ul>' + TR.describe(it).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><div class="row">';
  if (where === 'pack') {
    if (it.g) h += compareHtml(it, G.p.eq[TR.GEAR[it.g].slot]) + '<button data-act="equip" data-fk="d-eq">Equip</button>';
    else { var t = TR.ITEMS[it.id].t; if (t === 'map') h += '<button data-act="use" data-fk="d-use">Read or dig</button>'; if (it.id === 'scroll_return' || it.id === 'waystone') { var sl = it.id === 'waystone' ? TR.stoneLeft() : 0; if (sl > 0) h += '<p class="small mut">Resting. Ready again in ' + TR.fmtLeft(sl) + '.</p>'; h += '<button data-act="recall" data-v="town" data-fk="d-rt"' + (sl > 0 ? ' disabled' : '') + '>Go to Thistlereach</button>'; if (G.p.home && G.p.home.built) h += '<button data-act="recall" data-v="home" data-fk="d-rh"' + (sl > 0 ? ' disabled' : '') + '>Go to my home</button>'; } else if (['pot', 'food', 'use'].indexOf(t) >= 0) h += '<button data-act="use" data-fk="d-use">Use</button>'; if (['pot', 'food', 'use'].indexOf(t) >= 0) h += '<button class="g" data-act="hot" data-fk="d-hot">Put on hotbar</button>'; }
    if (TR.net && TR.net.on && TR.net.canGive(it)) { var nb = TR.net.nearby(); if (nb.length) h += '<div class="row"><span class="small mut">Give to:</span>' + nb.map(function (r, i) { return '<button class="sm g" data-act="give" data-v="' + esc(r.id) + '" data-fk="gv' + i + '">🎁 ' + esc(r.n) + '</button>'; }).join('') + '</div>'; else h += '<p class="small mut">Stand next to a friend to give them this.</p>'; }
    if (!(it.id && TR.ITEMS[it.id].bound)) h += '<button class="g danger" data-act="drop" data-fk="d-drop">' + (G.dropAsk === it ? 'Yes, throw away' : 'Throw away') + '</button>';
  }
  return h + '</div></div>';
}
/* ---------------- paper doll and gear comparison ---------------- */
var dollSlot = null;
var DOLL_L = ['head', 'neck', 'chest', 'hands', 'ring'], DOLL_R = ['weapon', 'shield', 'back', 'legs', 'feet'];
function gearNums(it) {
  var o = {}; if (!it || !it.g) return o; var s = TR.gearStats(it);
  if (s.dmg) { o['Damage'] = (s.dmg[0] + s.dmg[1]) / 2; o['Swing time'] = s.spd; }
  if (s.arm) o['Armor'] = s.arm;
  if (s.block) o['Block'] = Math.round(s.block * 100);
  if (s.spell) o['Spell power'] = Math.round(s.spell * 100);
  if (s.regen) o['Mana'] = Math.round(s.regen * 100);
  if (it.mods) Object.keys(it.mods).forEach(function (k) { var M = TR.MODS.filter(function (x) { return x.k === k; })[0]; if (!M) return; if (k === 'sk') o[TR.SKILL[it.mods.sk.s].name + ' skill'] = it.mods.sk.v; else if (typeof it.mods[k] === 'number') o[M.name] = it.mods[k]; });
  if (s.heavy && (s.slot === 'chest' || s.slot === 'legs')) o['Heavy'] = 1;
  return o;
}
TR.compareGear = function (it, worn) {
  var a = gearNums(it), b = gearNums(worn), keys = Object.keys(a); Object.keys(b).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
  return keys.map(function (k) { var va = a[k] || 0, vb = b[k] || 0, d = va - vb, lowGood = k === 'Swing time' || k === 'Heavy'; return { k: k, a: va, b: vb, d: d, better: d === 0 ? 0 : (lowGood ? d < 0 : d > 0) ? 1 : -1 }; }).filter(function (r) { return r.d !== 0 || r.a; });
};
function fmtNum(k, v) { v = Math.round(v * 10) / 10; if (k === 'Heavy') return v ? 'yes' : 'no'; if (k === 'Swing time') return v + 's'; if (k === 'Block' || k === 'Spell power' || k === 'Mana' || k === 'Damage %' || k === 'Swing Speed') return v + '%'; return String(v); }
function compareHtml(it, worn) {
  if (!it || !it.g) return '';
  var rows = TR.compareGear(it, worn); if (!rows.length) return '';
  var h = '<div class="cmp"><p class="small mut">' + (worn ? 'Compared with your ' + esc(TR.itemName(worn)) + ':' : 'You wear nothing there now.') + '</p><table class="cmpt"><tr><th></th><th>This</th><th>Worn</th><th></th></tr>';
  rows.forEach(function (r) { h += '<tr class="' + (r.better > 0 ? 'up' : r.better < 0 ? 'down' : '') + '"><th>' + esc(r.k) + '</th><td>' + fmtNum(r.k, r.a) + '</td><td>' + fmtNum(r.k, r.b) + '</td><td>' + (r.better > 0 ? '▲ better' : r.better < 0 ? '▼ worse' : 'same') + '</td></tr>'; });
  var up = rows.filter(function (r) { return r.better > 0; }).length, dn = rows.filter(function (r) { return r.better < 0; }).length;
  h += '</table><p class="small ' + (up && !dn ? 'good' : dn && !up ? 'bad' : 'mut') + '">' + (up && !dn ? 'An upgrade in every way.' : dn && !up ? 'Worse than what you wear.' : up && dn ? 'Better in some ways, worse in others.' : 'About the same.') + '</p></div>';
  return h;
}
TR.compareHtml = compareHtml;
function slotItemsFor(slot) { return G.p.pack.map(function (it, i) { return { it: it, i: i }; }).filter(function (x) { return x.it.g && TR.GEAR[x.it.g].slot === slot; }); }
function dollBtn(id) {
  var p = G.p, it = p.eq[id], S = TR.SLOTS.filter(function (s) { return s.id === id; })[0], n = slotItemsFor(id).length;
  return '<button class="dslot ' + (it ? RAR[TR.rarity(it)] : 'empty') + (dollSlot === id ? ' on' : '') + '" data-act="dslot" data-v="' + id + '" data-fk="ds' + id + '" aria-label="' + S.name + ': ' + (it ? esc(TR.itemName(it)) : 'empty') + (n ? ', ' + n + ' in your pack fit here' : '') + '"><span class="ic">' + (it ? TR.itemIcon(it) : '·') + '</span><span class="dn"><small>' + S.name + '</small>' + (it ? esc(TR.itemName(it)) : '<i>empty</i>') + '</span>' + (n ? '<em>' + n + '</em>' : '') + '</button>';
}
function dollHtml() {
  var p = G.p, h = '<div class="doll"><div class="dcol">' + DOLL_L.map(dollBtn).join('') + '</div><div class="dmid"><canvas id="dollc" width="150" height="210" aria-hidden="true"></canvas><div class="small mut">Armor ' + Math.round(TR.armor()) + ' · Health ' + TR.maxHp() + '</div></div><div class="dcol">' + DOLL_R.map(dollBtn).join('') + '</div></div>';
  if (dollSlot) {
    var S = TR.SLOTS.filter(function (s) { return s.id === dollSlot; })[0], worn = p.eq[dollSlot], fits = slotItemsFor(dollSlot);
    h += '<div class="detail"><h3>' + S.name + '</h3>';
    if (worn) h += '<p><b class="' + RAR[TR.rarity(worn)] + '">' + TR.itemIcon(worn) + ' ' + esc(TR.itemName(worn)) + '</b></p><ul>' + TR.describe(worn).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><button class="g sm" data-act="uneq" data-v="' + dollSlot + '" data-fk="du">Take off</button>';
    else h += '<p class="mut">Nothing here yet.</p>';
    h += fits.length ? '<h3>In your pack</h3><div class="list">' + fits.map(function (x) { return '<div class="rec col"><div class="row" style="justify-content:space-between;width:100%"><b class="' + RAR[TR.rarity(x.it)] + '">' + TR.itemIcon(x.it) + ' ' + esc(TR.itemName(x.it)) + '</b><button class="sm" data-act="dwear" data-v="' + x.i + '" data-fk="dw' + x.i + '">Wear</button></div>' + compareHtml(x.it, worn) + '</div>'; }).join('') + '</div>' : '<p class="small mut">Nothing in your pack fits here.</p>';
    h += '</div>';
  } else h += '<p class="small mut">Tap a spot on your character to see what you wear there, compare it with your pack, and swap.</p>';
  return h;
}
function drawDoll() {
  var c = $('#dollc'); if (!c || !TR.lookOf) return; var g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
  var lk = TR.lookOf(G.p); lk.scale = 3.6; lk.dir = 1; lk.moving = false; lk.time = G.time; lk.bob = 0;
  g.save(); TR.drawPerson(g, 75, 152, lk); g.restore();
}
function gearHtml() {
  var p = G.p, w = TR.weapon();
  var h = dollHtml();
  h += '<div><div><h3>' + esc(p.name) + '</h3><table class="stats">';
  var rows = [['Strength', TR.stat('str')], ['Dexterity', TR.stat('dex')], ['Intelligence', TR.stat('int')], ['Health', TR.maxHp()], ['Mana', TR.maxMana()], ['Stamina', TR.maxStam()], ['Armor', TR.armor()],
    ['Damage', w.s.dmg[0] + '–' + w.s.dmg[1] + (w.s.bow ? ' (bow)' : '')], ['Spell power', Math.round(TR.spellPower() * 100) + '%'], ['Mana per second', fmt1(TR.manaRegen())], ['Weight', TR.packWeight() + ' / ' + TR.maxWeight()], ['Gold', p.gold], ['Monsters defeated', p.kills], ['Times fallen', p.deaths]];
  rows.forEach(function (r) { h += '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; });
  h += '</table><p class="mut small">Stats: ' + (p.str + p.dex + p.int) + ' / ' + TR.STAT_CAP + '. They grow when the skills that use them grow.</p></div></div>';
  var pets = TR.pets();
  h += '<h3>🐾 Pets (' + pets.length + ' / ' + TR.MAX_PETS + ')</h3><p class="small mut">Your Taming: ' + fmt1(TR.skill('taming')) + '. Target an animal and press T (or the 🐾 hotbar button) to try to tame it. Pets follow you and help you fight.</p><div class="list">';
  pets.forEach(function (e, i) { h += '<div class="rec"><span class="ic">🐾</span><div class="grow"><b>' + esc(e.petName) + '</b><br><small class="mut">' + esc(e.M.name) + ' · ' + Math.round(e.hp) + ' / ' + e.max + ' health' + (TR.petModeText ? ' · ' + TR.petModeText(e) : '') + '</small>' + (TR.petCmdHtml ? TR.petCmdHtml(e, i) : '') + '</div><button class="sm g" data-act="release" data-v="' + esc(e.petName) + '" data-fk="rl' + i + '">Release</button></div>'; });
  if (!pets.length) h += '<p class="mut small">No pets yet. Rabbits and hens are easy to tame. Wolves need about 40 Taming.</p>';
  h += '</div><button class="g sm" data-act="hottame" data-fk="htm">Put Tame on hotbar</button>';
  h += '<h3>🧭 Getting around</h3><div class="list">' +
    '<div class="rec"><span class="ic">🐴</span><div class="grow"><b>' + (p.mount ? esc(p.mount.name) : 'No horse yet') + '</b><br><small class="mut">' + (p.mount ? (p.riding ? 'You are riding. ' : '') + 'Press V to ride or get off.' : 'Buy one from Hollis the Stablehand in town, or tame a wild horse on the plains (about 30 Taming).') + '</small></div>' + (p.mount ? '<div class="col"><button class="sm" data-act="advride" data-fk="ar">' + (p.riding ? 'Get off' : 'Ride') + '</button><button class="sm g" data-act="hotadv" data-v="ride" data-fk="har">Hotbar</button></div>' : '') + '</div>' +
    '<div class="rec"><span class="ic">⛵</span><div class="grow"><b>' + (p.boat ? esc(p.boat.name) : 'No boat yet') + '</b><br><small class="mut">' + (p.boat ? 'Stand at the edge of water and press N to sail. Press N next to land to get out.' : 'Nell the Shipwright at the dock sells boats. Sail to Gull Rock or Wrackstone Isle for new dungeons.') + '</small></div>' + (p.boat ? '<div class="col"><button class="sm" data-act="advsail" data-fk="as">' + (p.sailing ? 'Get out' : 'Sail') + '</button><button class="sm g" data-act="hotadv" data-v="sail" data-fk="has">Hotbar</button></div>' : '') + '</div>' +
    '<div class="rec"><span class="ic">🙈</span><div class="grow"><b>Hide</b><br><small class="mut">Hiding ' + fmt1(TR.skill('hiding')) + ' · Stealth ' + fmt1(TR.skill('stealth')) + '. Press X to hide when no monster is right next to you.</small></div><div class="col"><button class="sm" data-act="advhide" data-fk="ah">' + (p.hidden ? 'Stop hiding' : 'Hide') + '</button><button class="sm g" data-act="hotadv" data-v="hide" data-fk="hah">Hotbar</button></div></div></div>';
  return h;
}
function skillsHtml() {
  var p = G.p, tot = TR.skillTotal();
  var h = '<div class="row between"><span>Skill points used</span><b class="' + (tot >= TR.SKILL_CAP ? 'warn' : '') + '">' + fmt1(tot) + ' / ' + TR.SKILL_CAP + '</b></div><div class="wbar"><i style="width:' + (tot / TR.SKILL_CAP * 100) + '%"></i></div>';
  if (TR.crafts) h += '<div class="row"><button class="sm g" data-act="skillacts" data-fk="ska">🛠️ Skills to use (U)</button></div>';
  h += '<p class="mut small">Skills grow when you use them. Each skill goes up to 100. Your total can not go over ' + TR.SKILL_CAP + ', so once you reach it, set a skill you care less about to ▼ (go down) and it will make room. 🔒 keeps a skill where it is.</p>';
  ['Combat', 'Gathering', 'Crafting', 'Lore'].forEach(function (cat) {
    h += '<h3>' + cat + '</h3><div class="list">';
    TR.SKILLS.filter(function (s) { return s.cat === cat; }).forEach(function (s) {
      var v = p.skills[s.id] || 0, bonus = TR.skill(s.id) - v, lk = p.locks[s.id] || 0, lkLab = ['▲ going up', '▼ going down', '🔒 locked'][lk];
      h += '<div class="sk"><span class="ic">' + s.icon + '</span><div class="grow"><div class="row between"><b>' + s.name + '</b><span>' + fmt1(v) + (bonus ? ' <span class="good">+' + fmt1(bonus) + '</span>' : '') + '</span></div><div class="wbar thin"><i style="width:' + v + '%"></i></div><small class="mut">' + s.d + '</small></div><button class="lock l' + lk + '" data-act="lock" data-v="' + s.id + '" data-fk="lk' + s.id + '" aria-label="' + s.name + ' is ' + lkLab + '. Change it." title="' + lkLab + '">' + ['▲', '▼', '🔒'][lk] + '</button></div>';
    });
    h += '</div>';
  });
  return h;
}
var CRAFT_TABS = TR.CRAFT_TABS = [['mining', 'Smelting', '⛏️'], ['smithing', 'Smithing', '🔨'], ['bowyery', 'Bowcraft', '🪵'], ['tailoring', 'Tailoring', '🧵'], ['cooking', 'Cooking', '🍳'], ['alchemy', 'Alchemy', '⚗️']];
function craftHtml() {
  var h = '<div class="tabs" role="tablist">' + CRAFT_TABS.map(function (c) { return '<button role="tab" aria-selected="' + (craftTab === c[0]) + '" data-act="ctab" data-v="' + c[0] + '" data-fk="ct' + c[0] + '">' + c[2] + ' ' + c[1] + '</button>'; }).join('') + '</div>';
  var sk = craftTab, list = TR.RECIPES.filter(function (r) { return r.skill === sk; });
  var mats = []; list.forEach(function (r) { if (r.mat && mats.indexOf(r.mat) < 0) mats.push(r.mat); });
  h += '<p class="small">Your ' + TR.SKILL[sk].name + ': <b>' + fmt1(TR.skill(sk)) + '</b>. ' + ({ mining: 'Smelt ore at a forge (the smithy in Thistlereach).', smithing: 'Stand at an anvil (outside the smithy) with a smith hammer.', bowyery: 'Carve anywhere with a carving knife.', tailoring: 'Sew anywhere with a sewing kit.', cooking: 'Cook at the stone oven in Thistlereach, or build your own campfire.', alchemy: 'Brew anywhere with a mortar and pestle. Each potion needs an empty bottle.', tinkering: 'Tinker anywhere with tinker tools (Mabel sells them).' }[sk] || '') + '</p>';
  if (mats.length > 1) {
    var cm = craftMat[sk] || mats.filter(function (mt) { return list.some(function (r) { return r.mat === mt && TR.recipeChance(r) > 0; }); }).pop() || mats[0]; craftMat[sk] = cm;
    h += '<div class="chips" role="group" aria-label="Material">' + mats.map(function (mt) { var nm = TR.METAL[mt] ? TR.METAL[mt].name : TR.WOOD[mt] ? TR.WOOD[mt].name : TR.CLOTH[mt] ? TR.CLOTH[mt].name : mt === 'tools' ? 'Tools' : 'Basics'; return '<button class="chip" aria-pressed="' + (cm === mt) + '" data-act="cmat" data-v="' + mt + '" data-fk="cm' + mt + '">' + nm + '</button>'; }).join('') + '</div>';
    list = list.filter(function (r) { return r.mat === cm; });
  }
  h += '<div class="list">';
  list.forEach(function (r) {
    var i = TR.RECIPES.indexOf(r), why = TR.recipeBlock(r), ch = Math.round(TR.recipeChance(r) * 100);
    var needs2 = r.need.map(function (n) { var have = TR.count(n[0]); return '<span class="' + (have >= n[1] ? 'good' : 'bad') + '">' + n[1] + ' ' + esc(TR.ITEMS[n[0]].name) + ' (' + have + ')</span>'; }).join(', ');
    var icon = r.gear ? TR.GEAR[r.gear].icon : r.camp ? '🔥' : TR.ITEMS[r.out[0]].icon;
    h += '<div class="rec' + (why ? ' no' : '') + '"><span class="ic">' + icon + '</span><div class="grow"><b>' + esc(TR.recipeName(r)) + '</b> <small class="mut">needs skill ' + r.req + ' · ' + ch + '% chance</small><br><small>' + needs2 + '</small>' + (why ? '<br><small class="warn">' + esc(why) + '</small>' : '') + '</div>' +
      '<div class="col"><button class="sm" data-act="make" data-v="' + i + '" data-fk="mk' + i + '"' + (why ? ' disabled' : '') + '>Make</button>' + (r.camp ? '' : '<button class="sm g" data-act="make5" data-v="' + i + '" data-fk="m5' + i + '"' + (why ? ' disabled' : '') + '>Make 5</button>') + '</div></div>';
  });
  return h + '</div>';
}
function spellsHtml() {
  var s = TR.skill('spellcraft'), h = '<p class="small">Your Spellcraft: <b>' + fmt1(s) + '</b> · Spell power ' + Math.round(TR.spellPower() * 100) + '%. New spells open as your skill grows. A spell can fizzle if your skill is close to what it needs.</p><div class="row"><button data-act="meditate" data-fk="med">🧘 ' + (G.p.act && G.p.act.kind === 'meditate' ? 'Stop meditating' : 'Meditate') + '</button><button class="g sm" data-act="hotmed" data-fk="hmd">Put on hotbar</button><span class="small mut">Meditation ' + fmt1(TR.skill('meditation')) + ' · Mana ' + Math.floor(G.p.mana) + ' / ' + TR.maxMana() + ' · Stand still to get mana back faster (G).</span></div><div class="list">';
  TR.SPELLS.forEach(function (S) {
    var known = !S.scroll || (G.p.spellbook || []).indexOf(S.id) >= 0, ok = s >= S.req && known;
    h += '<div class="rec' + (ok ? '' : ' no') + '"><span class="ic">' + S.icon + '</span><div class="grow"><b>' + S.name + '</b> <small class="mut">needs ' + S.req + ' · ' + S.mana + ' mana' + (S.scroll ? (known ? ' · 📜 learned' : ' · 📜 learn from its scroll' + (S.rare ? ', found in dungeons' : ', sold by healers')) : '') + '</small><br><small>' + esc(S.d) + (S.reag ? ' You have ' + TR.count(S.reag[0]) + '.' : '') + '</small></div><div class="col"><button class="sm" data-act="cast" data-v="' + S.id + '" data-fk="cs' + S.id + '"' + (ok ? '' : ' disabled') + '>Cast</button><button class="sm g" data-act="hotspell" data-v="' + S.id + '" data-fk="hs' + S.id + '">Hotbar</button></div></div>';
  });
  return h + '</div>';
}
function questsHtml() {
  var p = G.p, h = '<div class="row"><button class="g" data-act="journal" data-fk="jr">📖 Bestiary and titles</button></div><h3>Guide</h3><ul class="guide">';
  TR.GUIDE.forEach(function (g) { var d = p.guide[g.id]; h += '<li class="' + (d ? 'done' : '') + '">' + (d ? '✅ ' : '⬜ ') + esc(g.t) + '</li>'; });
  h += '</ul><h3>Townsfolk</h3>';
  TR.NPCS.filter(function (n) { return n.role === 'folk'; }).forEach(function (n) { var st = TR.tqStep(n.id), q = TR.tq(n.id), rd = st && TR.tqReady(n.id); h += '<div class="rec"><span class="ic">' + (!st ? '🎉' : rd ? '✅' : q.on ? '⏳' : '❗') + '</span><div class="grow"><b>' + esc(n.name) + '</b><br><small>' + (!st ? 'All their quests are done.' : q.on ? esc(TR.tqText(st)) + (st.k === 'kill' ? ' (' + Math.min(q.have, st.n) + ' / ' + st.n + ')' : '') + (rd ? ' · <span class="good">ready to turn in</span>' : '') : 'Has a quest for you. Go talk to them in town.') + '</small></div></div>'; });
  var maps = p.pack.filter(function (it) { return it.id === 'tmap'; });
  if (maps.length) { h += '<h3>Treasure maps</h3>'; maps.forEach(function (it) { h += '<p class="small">🗺️ ' + esc(TR.mapHint(it)) + '</p>'; }); }
  h += '<h3>Bounties</h3>';
  if (!p.bounties.length) h += '<p class="mut">No bounties yet. Guildmaster Pell posts them on the board in Thistlereach.</p>';
  p.bounties.forEach(function (b) { var B = TR.BOUNTIES[b.i], have = B.k === 'kill' ? b.have : TR.count(B.item); h += '<div class="rec"><span class="ic">' + (B.k === 'kill' ? '⚔️' : '📦') + '</span><div class="grow"><b>' + esc(TR.bountyText(B)) + '</b><br><small>' + Math.min(have, B.n) + ' / ' + B.n + ' · pays ' + B.gold + ' gold' + (TR.bountyReady(b) ? ' · <span class="good">ready to turn in to Pell</span>' : '') + '</small></div></div>'; });
  var bk = Object.keys(p.bossKills || {}); if (bk.length) h += '<h3>Bosses beaten</h3><p>' + bk.map(function (k) { return esc(TR.MONSTERS[k].name) + ' ×' + p.bossKills[k]; }).join(', ') + '</p>';
  h += '<h3>Dungeons</h3><ul class="guide">' + TR.DUNGEONS.map(function (d) { return '<li>' + esc(d.name) + ' <span class="mut">(' + d.level + ')</span></li>'; }).join('') + '</ul><p class="mut small">The Old Crypt is northeast of town, the Webbed Hollow is in the southwest swamp woods, Frostfang Caverns are far north in the snow, and the Ember Deep is in the southeast Cinder Waste. Roads lead to all four.</p>';
  return h;
}
function helpHtml() {
  return '<h3>Moving and acting</h3><ul>' +
    '<li><b>Walk:</b> WASD or arrow keys, or tap/click where you want to go. On a phone, use the stick in the bottom-left corner.</li>' +
    '<li><b>Use (E or ✋):</b> chop the tree, dig the rock, fish the water, pick the plant, open the chest or talk to the person next to you. You can also just tap them.</li>' +
    '<li><b>Fight (Space or ⚔):</b> attacks the nearest monster. Tap or click a monster to target it. Tab switches targets.</li>' +
    '<li><b>Health bars:</b> drag a monster, pet or friend out onto the screen to make its own health bar, or press P (or 📌 on the target bar) to pin your target. Tap a bar to target it, tap again to attack, and drag it anywhere.</li>' +
    '<li><b>Hotbar (1–8):</b> bandages, potions, food and spells.</li>' +
    '<li><b>Menus:</b> I backpack, C character, K skills, R craft, B spells, M map, J quests, L journal (bestiary and titles), T tame, G meditate, V ride, N sail, X hide, Esc menu, + and − zoom.</li></ul>' +
    '<h3>Skills and skill points</h3><p>You get better at what you do. Every swing, chop, cast or craft can raise that skill a little, up to 100. All your skills together can not go over ' + TR.SKILL_CAP + ' points, so you can master about seven skills. In the Skills menu, set skills to ▲ up, ▼ down or 🔒 locked to choose what you become. Guildmaster Pell can also teach any skill up to ' + TR.TRAIN_MAX + ' for gold.</p>' +
    '<h3>Gathering and crafting</h3><p>Buy a pickaxe, hatchet, fishing pole and other tools from Mabel. Smelt ore into ingots at the forge, then make weapons and armor at the anvil. Better materials (iron, silver, titanium, emberite; oak, ash, yew, ironwood) need more skill and are found farther from town or deep in dungeons.</p>' +
    '<h3>Danger</h3><p>No monster can enter Thistlereach. If you fall, you wake up beside Healer Wren. Your backpack and half your gold stay where you fell, marked with ❗ on your map. Your tools and the gear you wear stay with you. Keep valuables in the bank.</p>' +
    '<h3>Pets, home and treasure</h3><p>Raise Taming by taming animals (T). Up to ' + TR.MAX_PETS + ' pets follow you and fight beside you. Buy the fenced plot east of town from Guildmaster Pell for ' + TR.HOME.deed + ' gold, build a cottage, keep a chest, show off things on stands and add a hearth, garden or forge. Treasure maps come from dungeon chests and bosses: read one, walk to the X and dig with a pickaxe. Townsfolk with a ❗ over their heads have quests for you.</p>' +
    '<h3>Horses, boats and hiding</h3><p>Hollis the Stablehand in town sells horses, and you can tame wild horses on the plains. Press V to ride; horses wait outside dungeons. Nell the Shipwright at the dock sells boats: stand at the water\'s edge and press N to sail, and press N next to land to get out. Two islands far out at sea each hide a dungeon. Press X to hide when no monster is right next to you. Moving while hidden needs Stealth, and a sharp-eyed monster may still spot you.</p>' +
    '<h3>Meals</h3><p>Cook fish with herbs at a fire for meals that heal you and then give a 5-minute boost: more health, more damage, faster mana or faster walking. Saltmarsh Eels and Bluefin only bite in the sea, and the end of the dock reaches deep water.</p>' +
    '<h3>Night</h3><p>When the sky goes dark, stronger night creatures come out and Nightbloom flowers open for picking. They fade away when the sun rises.</p>' +
    '<h3>Spellbook</h3><p>Most spells open as your Spellcraft grows. Six more come from scrolls: healers sell four, and two are found in dungeons. Read a scroll to keep the spell for good.</p>' +
    '<h3>Journal</h3><p>Press L for your bestiary and titles. Every creature you or a friend close by defeats fills in a page. Titles you earn can show above your name for friends.</p>' +
    '<h3>Parties and trading</h3><p>Everyone in your room is your party. Kills and bounty credit are shared with friends close by, and you can split the gold from kills. To trade, stand next to a friend and press Trade beside their name in Play with friends.</p>' +
    '<h3>World bosses</h3><p>Every half hour, a giant world boss rises near one of the four towns and stays for 15 minutes. The game tells you a couple of minutes ahead, and the ⚡ on your map shows where. Everyone close by who helps beat it gets a Stormcache to open.</p>' +
    '<h3>Guilds</h3><p>Start a guild with Guildmaster Pell (Guilds tab) and pick its name. Your guild tag shows beside your name for friends. Invite friends from Play with friends. Pell keeps a guild bank chest that every member can use.</p>' +
    '<h3>Duels</h3><p>Press Duel beside a friend in Play with friends. If they accept, a ring appears around you both. Stay inside it. Nobody falls and nobody loses items: the first one worn down loses, and both heal up after.</p>' +
    '<h3>Market stalls</h3><p>Build a Market Stall at your home (a home upgrade), then put things up for sale with a price. Friends who have been in a room with you can shop there from Play with friends, even while you are away.</p>' +
    '<h3>Frostfair</h3><p>From December 15 to January 6, snow falls in the towns and lit trees stand in every square. Frostkeeper Edda in Thistlereach has three festival quests and a Frostfair Scarf for anyone who finishes them.</p>' +
    '<h3>The story and the Endless Delve</h3><p>Archivist Mirelle in Thistlereach starts the story of the Fallen Star, which takes you through every town and ends in the Starfall Rift. The Endless Delve, just west of Thistlereach, makes new floors every run. A guardian waits on every fifth floor, and deeper floors hold better loot.</p>' +
    '<h3>Innkeepers, ruins and far-off vendors</h3><p>Each town has an innkeeper with rumors (they mark ruins, vendors, wrecks and cursed altars on your map), the card game Three Crowns, hirelings and, for allies of the town, daily favors. Ruins hide vaults behind lever and rune puzzles. Four traders live far from any town and sell things no shop has.</p>' +
    '<h3>Towns, seasons and invasions</h3><p>Quests, bounties and defending a town raise your standing there, which brings discounts. Once an hour the Gloomband attacks a town for a few minutes. The world cycles through spring, summer, fall and winter every couple of days, changing harvests, fish and weather.</p>' +
    '<h3>The sea</h3><p>Sea serpents, eels and even the Kraken rise near boats out at sea. Buy a Ship\'s Cannon and cannonballs from Nell and press F to fire. Bubbles mark sunken wrecks you can dive for treasure.</p>' +
    '<h3>New skills</h3><p>Fencing (daggers, rapiers), Mace Fighting (staffs, maces, war hammers), Poisoning, Musicianship (tips, calming, provoking two monsters to fight), Tracking, Lockpicking, Cartography and Tinkering. Woodcutting adds damage with axes. Press U for Skills to use.</p>' +
    '<h3>Moongates and the rune book</h3><p>Moongates stand outside every town and in three wild places. Step through to any gate you have opened. A Rune Book from Mabel or a healer marks up to 12 places with blank runes, and you can recall to them for 12 mana.</p>' +
    '<h3>Colored ores, cloaks and dyes</h3><p>Rare glittering veins of Rose Copper, Duskiron, Sungold, Verdite and Starsilver hide in the hills, moors, desert, swamps and snow. Gear smithed from them keeps their color and gets a bonus. Tailors can sew cloaks, and a Dye Tub colors cloth and leather clothes any color.</p>' +
    '<h3>Glowing monsters and pack animals</h3><p>Now and then a glowing monster appears. It is much tougher, but drops better loot. Hollis the Stablehand sells pack horses and llamas that follow you and carry extra things in their bags.</p>' +
    '<h3>Home, pets and goals</h3><p>Plant seeds in your garden, decorate your cottage with furniture, found treasures and boss trophies, and raise young pets from two of the same kind. Pets level up and learn tricks. The Journal holds Achievements, Pets, Leaderboards with friends, your town standing, and karma and fame. A hardcore character has one life.</p>' +
    '<h3>Meditation</h3><p>Meditation brings your mana back faster. It always helps a little, and while you meditate (G, the 🧘 hotbar button, or Meditate in the Spells panel) mana returns two to three times faster. Stay still: moving, fighting or getting hit stops it, and heavy armor makes it weaker. The skill grows while your mana fills.</p>' +
    '<h3>Getting home</h3><p>Everyone carries a Wayfarer\'s Stone. Use it and stand still for 6 seconds to return to Thistlereach, or to your home if you built one. It rests for 30 minutes after each use. Mabel the Provisioner sells Scrolls of Returning that do the same in 3 seconds. Moving or getting hit breaks the return. If you ever can\'t walk, choose Unstuck in the Menu.</p>' +
    '<h3>Playing with friends</h3><p>In the Menu, choose Play with friends. One person opens a room and shares the 6-character code, and friends type it to join. Friends close by fight the same monsters and share kill credit for bounties and quests. Talk with set phrases and emotes (Q). Each character still saves on its own device.</p>' +
    '<h3>Saving</h3><p>The game saves by itself on this device and browser every few seconds.</p>';
}
var mpCode = '';
function where(mapId) { if (mapId === 'world') return 'Out in the world'; var d = TR.DUNGEONS.filter(function (x) { return x.id === String(mapId).split('-')[0]; })[0]; return d ? d.name + ', floor ' + String(mapId).split('-')[1] : 'Somewhere'; }
function mpHtml() {
  var N = TR.net, h = '';
  if (!N.on) {
    h += '<p>Play Thistlereach with friends. One person opens a room and shares its code. Everyone else types the code to join. A room holds up to 8 players.</p>';
    if (N.inApp) h += '<p class="warn" role="note">⚠️ ' + esc(N.inAppText()) + '</p>';
    h += '<p class="small mut">Share the code only with people you know. Everyone in the room can see your character\'s name. Players talk only with set phrases and emotes, never typing. Each character still saves on its own device.</p>';
    if (N.connecting) h += '<p class="warn" role="status">' + esc(N.status) + '</p><button class="g" data-act="mpleave" data-fk="mpc">Cancel</button>';
    else h += '<div class="row"><button data-act="mpstart" data-fk="mps">Open a room</button></div><h3>Join a room</h3><div class="row"><input id="mpcode" data-fk="mpcode" maxlength="10" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" inputmode="text" placeholder="CODE" aria-label="Room code" value="' + esc(mpCode) + '" style="font:600 20px Lexend,sans-serif;letter-spacing:4px;text-transform:uppercase;width:8.5em;padding:8px 10px;border-radius:10px;border:2px solid var(--line);background:#120f0b;color:var(--ink)"><button data-act="mpjoin" data-fk="mpj">Join</button></div>';
    if (N.err) h += '<p class="bad" role="alert">' + esc(N.err) + '</p>';
    h += '<div class="row"><button class="g sm" data-act="mptest" data-fk="mpt"' + (N.testing ? ' disabled' : '') + '>📶 Check my connection</button></div>' + (N.testOut ? '<p class="small" role="status">' + esc(N.testOut) + '</p>' : '');
    return h;
  }
  h += '<p>Room code: <b style="font-size:26px;letter-spacing:4px">' + esc(N.code) + '</b></p><p class="small mut">' + (N.host ? 'You opened this room. If you leave or close the game, the room closes for everyone.' : 'If the person who opened the room leaves, the room closes.') + ' Share the code only with people you know.</p>';
  h += '<h3>Players (' + (Object.keys(N.remotes).length + 1) + ' / 8)</h3><div class="list"><div class="rec"><span class="ic">🙂</span><div class="grow"><b>' + esc(G.p.name) + ' (you)</b><br><small class="mut">' + esc(where(G.map.id)) + '</small></div></div>';
  Object.keys(N.remotes).forEach(function (id, i) { var r = N.remotes[id]; h += '<div class="rec"><span class="ic">' + (r.dead ? '💀' : '🧑') + '</span><div class="grow"><b>' + esc(r.n) + '</b><br><small class="mut">' + esc(where(r.map)) + ' · ' + Math.max(0, Math.round(r.hp)) + ' / ' + r.mh + ' health</small></div><div class="col"><button class="sm g" data-act="mpgo" data-v="' + esc(id) + '" data-fk="mg' + i + '">Go to</button><button class="sm g" data-act="trwith" data-v="' + esc(id) + '" data-fk="tw' + i + '">🤝 Trade</button>' + (TR.soc ? TR.soc.mpButtons(id, r, i) : '') + '</div></div>'; });
  if (!Object.keys(N.remotes).length) h += '<p class="mut small">Waiting for friends to join with the code.</p>';
  h += '</div><div class="row"><span class="small">🪙 Share gold from kills with friends close by:</span><button class="sm' + (TR.ex.shareOn() ? '' : ' g') + '" data-act="share" data-v="1" data-fk="sh1">On</button><button class="sm' + (TR.ex.shareOn() ? ' g' : '') + '" data-act="share" data-v="0" data-fk="sh0">Off</button></div>' + (TR.ex.tradeState() ? '<div class="row"><button class="g" data-act="opentrade" data-fk="otr">🤝 Back to your trade</button></div>' : '') + '' + (TR.soc ? TR.soc.mpExtra() : '') + '<p class="small mut">Monsters, kills and bounties are shared with friends close by. To give an item, stand next to a friend, open your backpack and pick it.</p><div class="row"><button data-act="say" data-fk="mpsay">💬 Say something</button><button class="g danger" data-act="mpleave" data-fk="mpl">Leave room</button></div>';
  return h;
}
function sayHtml() {
  if (!TR.net.on) return '<p>Join a room first. Then you can talk to friends with these phrases and emotes.</p>';
  return '<p class="small mut">Everyone in your room sees it above your head. Press Q to open this.</p><div class="row">' + TR.PHRASES.map(function (t, i) { return '<button class="sm g" data-act="sayp" data-v="' + i + '" data-fk="sp' + i + '">' + esc(t) + '</button>'; }).join('') + '</div><div class="row">' + TR.EMOTES.map(function (t, i) { return '<button class="sm g" style="font-size:20px" data-act="saye" data-v="' + i + '" data-fk="se' + i + '" aria-label="Emote ' + (i + 1) + '">' + t + '</button>'; }).join('') + '</div>';
}
function menuHtml() {
  var p = G.p, o = G.opts, mins = Math.round(p.played / 60);
  var h = '<div class="list">' +
    '<label class="tog"><input type="checkbox" data-act="opt" data-v="music" data-fk="om"' + (o.music ? ' checked' : '') + '> Music</label>' +
    '<div class="row"><label for="mvol">Music volume</label><input type="range" id="mvol" data-fk="mvol" min="0" max="100" step="5" value="' + (o.musicVol === undefined ? 60 : o.musicVol) + '" style="flex:1;min-width:140px;accent-color:#f2b632"><span class="small mut" id="mvolv">' + (o.musicVol === undefined ? 60 : o.musicVol) + '%</span></div>' + (TR.musicNow && TR.musicNow().piece && o.music ? '<p class="small mut">Now playing: ' + esc(TR.musicNow().piece) + '</p>' : '') +
    '<label class="tog"><input type="checkbox" data-act="opt" data-v="sfx" data-fk="os"' + (o.sfx ? ' checked' : '') + '> Sound effects</label>' +
    '<label class="tog"><input type="checkbox" data-act="opt" data-v="autoloot" data-fk="oa"' + (o.autoloot ? ' checked' : '') + '> Pick up loot when I walk next to it</label>' +
    '<div class="row" role="group" aria-label="Graphics"><span>Graphics</span><button class="chip" aria-pressed="' + (o.fx !== 'simple') + '" data-act="fx" data-v="full" data-fk="fxf">Full</button><button class="chip" aria-pressed="' + (o.fx === 'simple') + '" data-act="fx" data-v="simple" data-fk="fxs">Simple (faster)</button></div>' +
    '<label class="tog"><input type="checkbox" data-act="opt" data-v="daynight" data-fk="od"' + (o.daynight !== false ? ' checked' : '') + '> Day and night</label>' +
    '<label class="tog"><input type="checkbox" data-act="opt" data-v="weather" data-fk="ow"' + (o.weather !== false ? ' checked' : '') + '> Weather (rain, fog and snowstorms)</label>' +
    '<div class="row" role="group" aria-label="Message text size"><span>Message text</span>' + ['Small', 'Medium', 'Large'].map(function (n, i) { return '<button class="chip" aria-pressed="' + ((o.logSize === undefined ? 1 : o.logSize) === i) + '" data-act="lsize" data-v="' + i + '" data-fk="ls' + i + '">' + n + '</button>'; }).join('') + '</div>' +
    '<div class="row" role="group" aria-label="Skill-up text size"><span>Skill-up text</span>' + TR.GAIN_SIZES.map(function (s, i) { return '<button class="chip" aria-pressed="' + ((o.gainSize === undefined ? 1 : o.gainSize) === i) + '" data-act="gsize" data-v="' + i + '" data-fk="gs' + i + '">' + s.n + '</button>'; }).join('') + '</div>' +
    '<div class="row"><span>Zoom</span><button class="sm g" data-act="zoom" data-v="-1" data-fk="z-" aria-label="Zoom out">−</button><button class="sm g" data-act="zoom" data-v="1" data-fk="z+" aria-label="Zoom in">+</button><button class="sm g" data-act="zoom" data-v="0" data-fk="z0">Auto</button></div>' +
    '</div><p class="small mut">' + esc(p.name) + ' · played ' + (mins < 60 ? mins + ' minutes' : Math.floor(mins / 60) + ' h ' + mins % 60 + ' min') + ' · ' + fmt1(TR.skillTotal()) + ' skill points</p>' +
    '<div class="row"><button data-act="unstuck" data-fk="ust">🧱 Unstuck</button><span class="small mut">Moves you to open ground if you can\'t walk.</span></div>' +
    '<div class="row"><button data-act="mp" data-fk="mpo">👥 Play with friends' + (TR.net && TR.net.on ? ' (room ' + esc(TR.net.code) + ')' : '') + '</button></div>' +
    '<div class="row"><button data-act="savenow" data-fk="sv">Save now</button><button class="g" data-act="help" data-fk="hl">How to play</button><button class="g" data-act="full" data-fk="fs">Full screen</button></div>' +
    '<div class="row"><button class="g" data-act="savecode" data-fk="scd">🔑 Save code</button><span class="small mut">A code you can paste on another device to bring ' + esc(p.name) + ' there.</span></div>' +
    '<div class="row"><button class="g" data-act="newchar" data-fk="nc">👤 Change character</button><span class="small mut">Saves ' + esc(p.name) + ' and goes back to your characters.</span></div>';
  return h;
}
function npcHtml() {
  var d = npc, tabs = (TR.NPC_TABS && TR.NPC_TABS[d.role]) || { guild: [['bounty', 'Bounties'], ['train', 'Training'], ['land', 'Land'], ['guildp', 'Guilds'], ['buy', 'Buy'], ['sell', 'Sell']], fest: [['fest', 'Frostfair'], ['buy', 'Treats']], folk: [['quest', 'Quest']], shop: [['buy', 'Buy'], ['sell', 'Sell']], smith: [['buy', 'Buy'], ['sell', 'Sell']], healer: [['heal', 'Healing'], ['buy', 'Buy'], ['sell', 'Sell']], bank: [['bank', 'Bank box']], stable: [['stable', 'Horses']], dock: [['boats', 'Boats'], ['buy', 'Buy'], ['sell', 'Sell']], coach: [['coach', 'Travel']] }[d.role] || [['buy', 'Buy']];
  var h = '<p class="greet">“' + esc(d.greet) + '”</p><div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (npcTab === t[0]) + '" data-act="ntab" data-v="' + t[0] + '" data-fk="nt' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
  var p = G.p; h += '<p class="small">🪙 You have <b>' + p.gold + '</b> gold.</p>';
  if (npcTab === 'buy') {
    h += '<div class="list">' + TR.SHOP[d.role].map(function (s, i) { var it = shopItem(s), pr = buyPrice(it); return '<div class="rec"><span class="ic">' + TR.itemIcon(it) + '</span><div class="grow"><b>' + esc(TR.itemName(it)) + '</b><br><small class="mut">' + esc(TR.describe(it)[0] || '') + '</small></div><div class="col"><button class="sm" data-act="buy" data-v="' + i + '" data-fk="b' + i + '"' + (p.gold < pr ? ' disabled' : '') + '>Buy ' + pr + 'g</button>' + (TR.isStack(it) ? '<button class="sm g" data-act="buy10" data-v="' + i + '" data-fk="bt' + i + '"' + (p.gold < pr * 10 ? ' disabled' : '') + '>10 for ' + pr * 10 + 'g</button>' : '') + '</div></div>'; }).join('') + '</div>';
  } else if (npcTab === 'sell') {
    var list = sortPack(p.pack).filter(function (x) { return !(x.it.id && (TR.ITEMS[x.it.id].t === 'quest' || TR.ITEMS[x.it.id].bound)); });
    h += '<p class="small mut">' + esc(d.name.split(' ')[0]) + ' pays half of what things are worth.</p><div class="list">' + (list.length ? list.map(function (x) { var it = x.it, pr = sellPrice(it); return '<div class="rec"><span class="ic">' + TR.itemIcon(it) + '</span><div class="grow ' + RAR[TR.rarity(it)] + '"><b>' + esc(TR.itemName(it)) + '</b>' + (it.n > 1 ? ' ×' + it.n : '') + '<br><small class="mut">' + pr + ' gold' + (it.n > 1 ? ' each' : '') + '</small></div><div class="col"><button class="sm" data-act="sell" data-v="' + x.i + '" data-fk="s' + x.i + '">Sell</button>' + (it.n > 1 ? '<button class="sm g" data-act="sellall" data-v="' + x.i + '" data-fk="sa' + x.i + '">All ' + pr * it.n + 'g</button>' : '') + '</div></div>'; }).join('') : '<p class="mut">Your pack is empty.</p>') + '</div>';
  } else if (npcTab === 'quest') {
    var st = TR.tqStep(d.id), q = TR.tq(d.id);
    if (!st) h += '<p>“Thank you for everything. Thistlereach is lucky to have you.”</p><p class="mut">All of ' + esc(d.name) + '\'s quests are done.</p>';
    else if (!q.on) h += '<p>“' + esc(st.intro) + '”</p><p class="small"><b>' + esc(TR.tqText(st)) + '</b> · pays ' + st.gold + ' gold' + (st.reward ? ' and a special reward' : '') + '</p><button data-act="tqaccept" data-fk="tqa">I\'ll do it</button>';
    else { var rdy = TR.tqReady(d.id); h += '<p>“' + esc(st.intro) + '”</p><p class="small"><b>' + esc(TR.tqText(st)) + '</b>' + (st.k === 'kill' ? ' (' + Math.min(q.have, st.n) + ' / ' + st.n + ')' : '') + '</p><button data-act="tqturnin" data-fk="tqt"' + (rdy ? '' : ' disabled') + '>' + (rdy ? 'Turn it in' : 'Not done yet') + '</button>'; }
  } else if (npcTab === 'stable') {
    h += TR.adv.stableHtml();
  } else if (npcTab === 'boats') {
    h += TR.adv.boatsHtml();
  } else if (npcTab === 'coach') {
    h += TR.frontier.coachHtml();
  } else if (TR.npcTabs && TR.npcTabs[npcTab]) {
    h += TR.npcTabs[npcTab](d);
  } else if (npcTab === 'guildp' || npcTab === 'fest') {
    h += TR.soc.npcTab(npcTab, d);
  } else if (npcTab === 'land') {
    h += homeHtml();
  } else if (npcTab === 'heal') {
    h += '<p>' + esc(d.name.replace(/^Healer /, '').split(' ')[0]) + ' heals you for free and takes away poison.</p><button data-act="healme" data-fk="hm">Heal me</button>';
  } else if (npcTab === 'bank') {
    h += '<p class="small mut">Things in your bank are safe, even if you fall. Bank: ' + p.bank.length + ' kinds of things.</p><button class="sm g" data-act="depres" data-fk="dr">Put all materials in the bank</button>';
    h += '<div class="grid2"><div><h3>Backpack</h3><div class="list">' + sortPack(p.pack).map(function (x) { return '<button class="it ' + RAR[TR.rarity(x.it)] + '" data-act="dep" data-v="' + x.i + '" data-fk="dp' + x.i + '"><span class="ic">' + TR.itemIcon(x.it) + '</span><span class="nm">' + esc(TR.itemName(x.it)) + (x.it.n > 1 ? ' ×' + x.it.n : '') + '</span><span class="mut small">store →</span></button>'; }).join('') + '</div></div>';
    h += '<div><h3>Bank box</h3><div class="list">' + (p.bank.length ? sortPack(p.bank).map(function (x) { return '<button class="it ' + RAR[TR.rarity(x.it)] + '" data-act="wd" data-v="' + x.i + '" data-fk="wd' + x.i + '"><span class="mut small">← take</span><span class="ic">' + TR.itemIcon(x.it) + '</span><span class="nm">' + esc(TR.itemName(x.it)) + (x.it.n > 1 ? ' ×' + x.it.n : '') + '</span></button>'; }).join('') : '<p class="mut">Empty.</p>') + '</div></div></div>';
  } else if (npcTab === 'train') {
    h += '<p class="small">I can teach any skill up to ' + TR.TRAIN_MAX + ' for ' + TR.TRAIN_COST + ' gold a point. After that, you learn by doing.</p><div class="list">';
    TR.SKILLS.forEach(function (s) { var v = p.skills[s.id] || 0; if (v >= TR.TRAIN_MAX) return; var to = Math.floor(TR.TRAIN_MAX - v), cost = Math.ceil(TR.TRAIN_MAX - v) * TR.TRAIN_COST; h += '<div class="rec"><span class="ic">' + s.icon + '</span><div class="grow"><b>' + s.name + '</b> <small class="mut">' + fmt1(v) + '</small></div><div class="col"><button class="sm" data-act="train1" data-v="' + s.id + '" data-fk="t1' + s.id + '"' + (p.gold < TR.TRAIN_COST ? ' disabled' : '') + '>+1 for ' + TR.TRAIN_COST + 'g</button><button class="sm g" data-act="trainmax" data-v="' + s.id + '" data-fk="tm' + s.id + '"' + (p.gold < cost ? ' disabled' : '') + '>To ' + TR.TRAIN_MAX + ' for ' + cost + 'g</button></div></div>'; });
    h += '</div>';
  } else if (npcTab === 'bounty') {
    h += '<h3>Your bounties (' + p.bounties.length + ' / 3)</h3>';
    if (!p.bounties.length) h += '<p class="mut">None yet.</p>';
    p.bounties.forEach(function (b, k) { var B = TR.BOUNTIES[b.i], have = B.k === 'kill' ? b.have : TR.count(B.item); h += '<div class="rec"><span class="ic">' + (B.k === 'kill' ? '⚔️' : '📦') + '</span><div class="grow"><b>' + esc(TR.bountyText(B)) + '</b><br><small>' + Math.min(have, B.n) + ' / ' + B.n + ' · ' + B.gold + ' gold</small></div><div class="col"><button class="sm" data-act="turnin" data-v="' + k + '" data-fk="ti' + k + '"' + (TR.bountyReady(b) ? '' : ' disabled') + '>Turn in</button><button class="sm g" data-act="drop-b" data-v="' + k + '" data-fk="db' + k + '">Give up</button></div></div>'; });
    h += '<h3>On the board</h3>';
    TR.bountyOffers().forEach(function (i) { var B = TR.BOUNTIES[i]; h += '<div class="rec"><span class="ic">📜</span><div class="grow"><b>' + esc(TR.bountyText(B)) + '</b><br><small>Pays ' + B.gold + ' gold</small></div><button class="sm" data-act="accept" data-v="' + i + '" data-fk="ac' + i + '"' + (p.bounties.length >= 3 ? ' disabled' : '') + '>Take it</button></div>'; });
  }
  return h;
}
function shopItem(s) { if (s.indexOf('g:') === 0) { var q = s.split(':'); return TR.mkGear(q[1], q[2]); } return { id: s, n: 1 }; }
function buyPrice(it) { return Math.max(1, Math.round(TR.itemValue(it) * (it.g ? 1.2 : 1.3) * (TR.lands && npc ? TR.lands.discount(npc) : 1))); }
function sellPrice(it) { return Math.max(1, Math.floor(TR.itemValue(it) * 0.5)); }

function homeHtml() {
  var p = G.p, H = TR.HOME, ho = p.home;
  function need(n) { var have = TR.count(n[0]); return '<span class="' + (have >= n[1] ? 'good' : 'bad') + '">' + n[1] + ' ' + esc(TR.ITEMS[n[0]].name) + ' (you have ' + have + ')</span>'; }
  if (!ho) return '<p>The fenced plot just east of town is for sale. Own it, and you can build a cottage to keep your things, show off what you make and rest.</p><p><b>Price:</b> ' + H.deed + ' gold. You have ' + p.gold + '.</p><button data-act="buydeed" data-fk="bd"' + (p.gold < H.deed ? ' disabled' : '') + '>Buy the plot</button>';
  if (!ho.built) return '<p>The plot east of town is yours. Gather these to build your cottage:</p><ul><li>' + H.build.map(need).join('</li><li>') + '</li></ul><button data-act="buildhome" data-fk="bh">Build the cottage</button>';
  var h = '<p>Your cottage stands on the plot east of town. Inside: a chest for ' + TR.homeCap() + ' kinds of things, ' + H.stands + ' display stands and a bed.</p>';
  h += '<label class="tog"><input type="checkbox" data-act="bedopt" data-fk="bo"' + (ho.bed ? ' checked' : '') + '> Wake up in my bed if I fall (instead of beside Healer Wren)</label><h3>Add to your home</h3><div class="list">';
  H.ups.forEach(function (U) { var have = ho.up[U.id]; h += '<div class="rec"><span class="ic">' + (have ? '✅' : '🔨') + '</span><div class="grow"><b>' + esc(U.name) + '</b><br><small>' + esc(U.d) + (have ? '' : ' Costs ' + U.gold + ' gold and ' + U.need.map(need).join(', ') + '.') + '</small></div>' + (have ? '' : '<button class="sm" data-act="buyup" data-v="' + U.id + '" data-fk="bu' + U.id + '">Add</button>') + '</div>'; });
  return h + '</div>' + (TR.crafts ? '<div class="row"><button class="g" data-act="decor" data-fk="hdec">🪑 Decorate your home</button><button class="g" data-act="pets" data-fk="hpet">🐾 Pets and raising young</button></div>' : '');
}
function homeChestHtml() {
  var p = G.p, ho = p.home; if (!ho) return '';
  var h = '<p class="small mut">' + ho.chest.length + ' / ' + TR.homeCap() + ' kinds of things stored. Your home chest is safe, even if you fall.</p>';
  h += '<div class="grid2"><div><h3>Backpack</h3><div class="list">' + sortPack(p.pack).map(function (x) { return '<button class="it ' + RAR[TR.rarity(x.it)] + '" data-act="hdep" data-v="' + x.i + '" data-fk="hd' + x.i + '"><span class="ic">' + TR.itemIcon(x.it) + '</span><span class="nm">' + esc(TR.itemName(x.it)) + (x.it.n > 1 ? ' ×' + x.it.n : '') + '</span><span class="mut small">store →</span></button>'; }).join('') + '</div></div>';
  h += '<div><h3>Home chest</h3><div class="list">' + (ho.chest.length ? sortPack(ho.chest).map(function (x) { return '<button class="it ' + RAR[TR.rarity(x.it)] + '" data-act="hwd" data-v="' + x.i + '" data-fk="hw' + x.i + '"><span class="mut small">← take</span><span class="ic">' + TR.itemIcon(x.it) + '</span><span class="nm">' + esc(TR.itemName(x.it)) + (x.it.n > 1 ? ' ×' + x.it.n : '') + '</span></button>'; }).join('') : '<p class="mut">Empty.</p>') + '</div></div></div>';
  return h;
}
function standHtml() {
  var p = G.p, o = curArg, it = p.home && o && p.home.disp[o.idx];
  var h = '<p class="small mut">Show off something you made or found. It sits on the stand in your cottage.</p>';
  if (it) h += detailHtml(it, 'stand') + '<button data-act="stake" data-fk="stk">Take it back</button>';
  else { var l = sortPack(p.pack).filter(function (x) { return x.it.g || (['quest', 'map'].indexOf(TR.ITEMS[x.it.id].t) < 0 && !TR.ITEMS[x.it.id].bound); }); h += '<h3>Pick something to show</h3><div class="list">' + (l.length ? l.map(function (x) { return '<button class="it ' + RAR[TR.rarity(x.it)] + '" data-act="sput" data-v="' + x.i + '" data-fk="sp' + x.i + '"><span class="ic">' + TR.itemIcon(x.it) + '</span><span class="nm">' + esc(TR.itemName(x.it)) + '</span></button>'; }).join('') : '<p class="mut">Your pack is empty.</p>') + '</div>'; }
  return h;
}
function drawTMap() {
  var c = $('#tmapc'), it = curArg; if (!c || !it) return; var g = c.getContext('2d'), w = TR.getMap('world'), R = 13, s = c.width / (R * 2 + 1);
  var cx = it.tx + it.ox, cy = it.ty + it.oy;
  g.fillStyle = '#e8d8a8'; g.fillRect(0, 0, c.width, c.height);
  for (var y = -R; y <= R; y++) for (var x = -R; x <= R; x++) { var tx = cx + x, ty = cy + y; if (tx < 0 || ty < 0 || tx >= w.w || ty >= w.h) continue; g.fillStyle = tileColor(w, w.t[ty * w.w + tx]); g.globalAlpha = 0.55; g.fillRect((x + R) * s, (y + R) * s, Math.ceil(s), Math.ceil(s)); }
  g.globalAlpha = 1; var xs = (it.tx - cx + R + 0.5) * s, ys = (it.ty - cy + R + 0.5) * s;
  g.strokeStyle = '#c0392b'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(xs - 9, ys - 9); g.lineTo(xs + 9, ys + 9); g.moveTo(xs + 9, ys - 9); g.lineTo(xs - 9, ys + 9); g.stroke();
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 6; g.strokeRect(3, 3, c.width - 6, c.height - 6);
  g.fillStyle = '#5a3a20'; g.font = 'bold 16px Lexend, sans-serif'; g.textAlign = 'center'; g.fillText('N', c.width - 20, 26);
  $('#tmaphint').textContent = TR.mapHint(it);
}

/* ---------------- big map ---------------- */
function drawBigMap() {
  var c = $('#bigmap'); if (!c) return; var g = c.getContext('2d'), m = G.map, p = G.p, s = c.width / Math.max(m.w, m.h);
  g.fillStyle = '#05080b'; g.fillRect(0, 0, c.width, c.height);
  var img = g.createImageData(m.w, m.h), d = img.data;
  for (var i = 0; i < m.w * m.h; i++) { if (!TR.isExplored(m.id, m, i)) continue; var col = tileColor(m, m.t[i]); var n = parseInt(col.slice(1), 16); d[i * 4] = n >> 16; d[i * 4 + 1] = (n >> 8) & 255; d[i * 4 + 2] = n & 255; d[i * 4 + 3] = 255; }
  var tmp = document.createElement('canvas'); tmp.width = m.w; tmp.height = m.h; tmp.getContext('2d').putImageData(img, 0, 0);
  g.imageSmoothingEnabled = false; g.drawImage(tmp, 0, 0, m.w * s, m.h * s);
  g.font = '600 13px Lexend, sans-serif'; g.textAlign = 'center';
  function label(x, y, t, col) { g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.8)'; g.strokeText(t, x * s, y * s); g.fillStyle = col || '#fff'; g.fillText(t, x * s, y * s); }
  var leg = [];
  if (m.kind === 'world') {
    var tc = TR.TOWN; label(tc.x + tc.w / 2, tc.y - 1, '🏘️ Thistlereach', '#ffe9a8');
    (m.towns || []).forEach(function (q) { if (q.id !== 'thistle' && TR.isExplored(m.id, m, Math.floor(q.y + q.h / 2) * m.w + Math.floor(q.x + q.w / 2))) label(q.x + q.w / 2, q.y - 1, '🏘️ ' + q.name, '#ffe9a8'); });
    var PL = TR.PLOT; label(PL.x + PL.w / 2, PL.y - 0.5, p.home ? '🏡 Home' : '🪧 Plot for sale', '#ffe9a8');
    Object.keys(m.entrances).forEach(function (k) { var e = m.entrances[k]; if (TR.isExplored(m.id, m, e.y * m.w + e.x)) { var D = TR.DUNGEONS.filter(function (x) { return x.id === k; })[0]; label(e.x, e.y - 1, '⛩️ ' + D.name, '#ffd34d'); } });
  } else { if (m.up) label(m.up.x + 0.5, m.up.y, '⬆', '#ffd34d'); if (m.down && TR.isExplored(m.id, m, m.down.y * m.w + m.down.x)) label(m.down.x + 0.5, m.down.y, '⬇', '#ffd34d'); }
  if (TR.soc) TR.soc.mapMarks(m, label, leg);
  if (p.lost && p.lost.map === m.id) { label(p.lost.x + 0.5, p.lost.y + 0.5, '❗', '#ff5a4a'); leg.push('❗ your lost pack'); }
  else if (p.lost) leg.push('❗ Your lost pack is in ' + (p.lost.map === 'world' ? 'the open world' : TR.getMap(p.lost.map).dun.name + ', floor ' + p.lost.map.split('-')[1]) + '.');
  g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x * s, p.y * s, 5, 0, 7); g.fill(); g.strokeStyle = '#e24a3a'; g.lineWidth = 2; g.stroke();
  $('#maplegend').textContent = (m.kind === 'world' ? 'The white dot is you. Places appear as you explore them.' : m.dun.name + ', floor ' + m.floor + '. ⬆ way up, ⬇ way down.') + (leg.length ? ' ' + leg.join(' ') : '');
}

/* ---------------- panel clicks ---------------- */
function onPanel(e) {
  var b = e.target.closest('[data-act]'); if (!b) return; var a = b.dataset.act, v = b.dataset.v, p = G.p;
  TR.audio();
  if (b.tagName === 'INPUT' && e.type === 'click') return;
  switch (a) {
    case 'sel': var it = p.pack[+v]; sel = sel === it ? null : it; G.dropAsk = null; break;
    case 'pf': packFilter = v; break;
    case 'equip': if (sel) TR.equip(sel); sel = null; break;
    case 'dslot': dollSlot = dollSlot === v ? null : v; break;
    case 'dwear': var dw = p.pack[+v]; if (dw && dw.g) TR.equip(dw); break;
    case 'meditate': TR.meditate(); break;
    case 'recall': if (sel) { TR.startRecall(sel.id, v); sel = null; } break;
    case 'unstuck': TR.unstuck(); break;
    case 'use': if (sel) { TR.useItem(sel); if (p.pack.indexOf(sel) < 0) sel = null; } break;
    case 'hot': if (sel) hotPick = { i: sel.id }; break;
    case 'hotspell': hotPick = { s: v }; break;
    case 'hotset': p.hot[+v] = hotPick; hotPick = null; TR.msg('Hotbar slot ' + (+v + 1) + ' set.', 'info'); break;
    case 'hotcancel': hotPick = null; break;
    case 'drop': if (sel && sel.id && TR.ITEMS[sel.id].bound) break; if (G.dropAsk === sel) { var k = p.pack.indexOf(sel); if (k >= 0) p.pack.splice(k, 1); TR.msg('You throw away ' + TR.itemName(sel) + '.', 'info'); sel = null; G.dropAsk = null; } else G.dropAsk = sel; break;
    case 'uneq': TR.unequip(v); break;
    case 'lock': p.locks[v] = ((p.locks[v] || 0) + 1) % 3; break;
    case 'ctab': craftTab = v; break;
    case 'cmat': craftMat[craftTab] = v; break;
    case 'make': TR.craft(TR.RECIPES[+v]); break;
    case 'make5': var okN = 0, badN = 0; for (var n = 0; n < 5; n++) { if (!TR.craft(TR.RECIPES[+v])) break; if (TR.lastCraftOk) okN++; else badN++; } if (okN + badN > 1) TR.msg('Done: ' + okN + ' made' + (badN ? ', ' + badN + ' failed' : ', none failed') + '.', badN ? 'warn' : 'loot'); break;
    case 'cast': TR.cast(v); break;
    case 'ntab': npcTab = v; break;
    case 'buy': case 'buy10':
      var si = shopItem(TR.SHOP[npc.role][+v]), q = a === 'buy10' ? 10 : 1, pr = buyPrice(si) * q;
      if (p.gold < pr) { TR.msg('Not enough gold.', 'warn'); break; }
      p.gold -= pr; if (si.id) TR.give(si.id, q); else { TR.addItem(p.pack, si); TR.msg('You bought ' + TR.itemName(si) + '.', 'loot'); } TR.sfx('coin'); break;
    case 'sell': case 'sellall':
      var s2 = p.pack[+v]; if (!s2) break; var cnt = a === 'sellall' ? s2.n : 1, gp = sellPrice(s2) * (cnt || 1);
      if (s2.id) TR.take(s2.id, cnt || 1); else p.pack.splice(+v, 1);
      p.gold += gp; TR.sfx('coin'); TR.msg('Sold for ' + gp + ' gold.', 'loot'); break;
    case 'healme': p.hp = TR.maxHp(); p.poisonT = 0; TR.healP(0); TR.sfx('heal'); TR.msg((npc && npc.name ? npc.name.replace(/^Healer /, '').split(' ')[0] : 'Wren') + ' heals all your wounds.', 'info'); break;
    case 'dep': if (p.pack[+v] && p.pack[+v].id && TR.ITEMS[p.pack[+v].id].bound) { TR.msg('Keep your Wayfarer\'s Stone with you.', 'info'); break; } var d = p.pack.splice(+v, 1)[0]; if (d) TR.addItem(p.bank, d); break;
    case 'wd': var w2 = p.bank.splice(+v, 1)[0]; if (w2) TR.addItem(p.pack, w2); break;
    case 'depres': for (var i = p.pack.length - 1; i >= 0; i--) { var x = p.pack[i]; if (x.id && ['res', 'reag', 'gem', 'misc'].indexOf(TR.ITEMS[x.id].t) >= 0) { TR.addItem(p.bank, x); p.pack.splice(i, 1); } } TR.msg('Materials stored in your bank.', 'info'); break;
    case 'train1': case 'trainmax':
      var cur2 = p.skills[v] || 0, pts = a === 'train1' ? Math.min(1, TR.TRAIN_MAX - cur2) : TR.TRAIN_MAX - cur2, cost = Math.ceil(pts) * TR.TRAIN_COST;
      if (TR.skillTotal() + pts > TR.SKILL_CAP) { TR.msg('That would go over your ' + TR.SKILL_CAP + ' skill point cap.', 'warn'); break; }
      if (p.gold < cost) { TR.msg('Not enough gold.', 'warn'); break; }
      p.gold -= cost; p.skills[v] = Math.round((cur2 + pts) * 10) / 10; TR.msg('Pell teaches you. Your ' + TR.SKILL[v].name + ' is now ' + fmt1(p.skills[v]) + '.', 'gain'); TR.sfx('gain'); break;
    case 'accept': TR.acceptBounty(+v); break;
    case 'turnin': TR.turnIn(+v); break;
    case 'drop-b': p.bounties.splice(+v, 1); p.offers = []; break;
    case 'opt': G.opts[v] = b.checked; if (v === 'music') TR.setMusic(b.checked); TR.saveOpts(); break;
    case 'fx': G.opts.fx = v; TR.saveOpts(); break;
    case 'lsize': G.opts.logSize = +v; TR.saveOpts(); applyTextOpts(); break;
    case 'gsize': G.opts.gainSize = +v; TR.saveOpts(); applyTextOpts(); if (+v) TR.floatText(p.x, p.y - 1.2, '+0.5 ' + TR.SKILL.blades.name, '#7dff9a', TR.GAIN_SIZES[+v].s); break;
    case 'zoom': G.opts.zoom = +v === 0 ? 0 : TR.clamp((G.opts.zoom || TR.zoom()) + 0.25 * +v, 0.75, 2.5); TR.saveOpts(); break;
    case 'savenow': TR.save(); ui.toast('Saved.'); break;
    case 'help': ui.open('help'); return;
    case 'mp': ui.open('mp'); return;
    case 'mpstart': TR.net.start(); break;
    case 'mpjoin': var ci = $('#mpcode'); if (ci) { mpCode = ci.value; ci.blur(); } TR.net.join(mpCode); break;
    case 'mpleave': TR.net.leave(); break;
    case 'mpgo': TR.net.goTo(v); return;
    case 'say': ui.open('say'); return;
    case 'sayp': TR.net.say('p', +v); ui.close(); return;
    case 'saye': TR.net.say('e', +v); ui.close(); return;
    case 'give': var gi = p.pack.indexOf(sel); if (gi >= 0) { TR.net.give(v, gi); sel = null; } break;
    case 'tqaccept': TR.tqAccept(npc.id); break;
    case 'tqturnin': TR.tqTurnIn(npc.id); break;
    case 'buydeed': TR.buyDeed(); break;
    case 'buildhome': TR.buildHome(); break;
    case 'buyup': TR.buyUpgrade(v); break;
    case 'bedopt': p.home.bed = b.checked; TR.save(); break;
    case 'hdep': var hd = p.pack[+v]; if (!hd) break; if (hd.id && TR.ITEMS[hd.id].bound) { TR.msg('Keep your Wayfarer\'s Stone with you.', 'info'); break; } if (p.home.chest.length >= TR.homeCap() && !(hd.id && TR.isStack(hd) && p.home.chest.some(function (x) { return x.id === hd.id; }))) { TR.msg('Your home chest is full.', 'warn'); break; } p.pack.splice(+v, 1); TR.addItem(p.home.chest, hd); TR.save(); break;
    case 'hwd': var hw = p.home.chest.splice(+v, 1)[0]; if (hw) TR.addItem(p.pack, hw); TR.save(); break;
    case 'sput': var sp = p.pack[+v]; if (!sp || !curArg) break; if (sp.id && TR.ITEMS[sp.id].bound) { TR.msg('Keep your Wayfarer\'s Stone with you.', 'info'); break; } if (sp.id && sp.n > 1) { TR.take(sp.id, 1); sp = { id: sp.id, n: 1 }; } else p.pack.splice(+v, 1); p.home.disp[curArg.idx] = sp; curArg.icon = TR.itemIcon(sp); TR.msg('You set ' + TR.itemName(sp) + ' on the stand.', 'info'); TR.save(); break;
    case 'stake': var sk2 = curArg && p.home.disp[curArg.idx]; if (sk2) { TR.addItem(p.pack, sk2); p.home.disp[curArg.idx] = null; curArg.icon = ''; TR.save(); } break;
    case 'release': TR.releasePet(v); break;
    case 'hottame': hotPick = { a: 'tame' }; break;
    case 'hotadv': hotPick = { a: v }; break;
    case 'advride': TR.adv.ride(); break;
    case 'advsail': TR.adv.sail(); break;
    case 'advhide': TR.adv.hide(); break;
    case 'buyhorse': TR.adv.buyHorse(v); break;
    case 'buyboat': TR.adv.buyBoat(v); break;
    case 'coach': TR.frontier.coach(v); break;
    case 'mptest': TR.net.selfTest(); break;
    case 'journal': ui.open('journal'); return;
    case 'opentrade': ui.open('trade'); return;
    case 'settitle': TR.ex.setTitle(v); break;
    case 'share': TR.ex.setShare(v === '1'); break;
    case 'trwith': TR.ex.tradeWith(v); return;
    case 'tryes': TR.ex.tradeAnswer(true); break;
    case 'trno': TR.ex.tradeAnswer(false); return;
    case 'tradd': TR.ex.tradeAdd(+v); break;
    case 'trrem': TR.ex.tradeRemove(+v); break;
    case 'trgold': var tg = $('#trgold'); if (tg) { tg.blur(); TR.ex.tradeGold(tg.value); } break;
    case 'trok': TR.ex.tradeOk(); break;
    case 'trcancel': TR.ex.tradeCancel(); break;
    case 'hotmed': hotPick = { a: 'meditate' }; break;
    case 'full': try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); } catch (x2) {} break;
    case 'savecode': ui.open('code'); return;
    default: if (TR.soc) { var sr = TR.soc.act(a, v, b); if (sr === 'stop') return; } break;
    case 'newchar': TR.save(); if (TR.net && TR.net.on && TR.net.leave) try { TR.net.leave(); } catch (e) { } G.noSave = true; location.reload(); return;
  }
  render();
}

/* ---------------- death ---------------- */
ui.showDeath = function () { $('#death').hidden = false; setTimeout(function () { $('#death button').focus(); }, 50); };

/* ---------------- title / character creation ---------------- */
var LOOKS = { tunic: ['#3a6abf', '#bf3a3a', '#3f8a4a', '#8a3abf', '#d88a2a', '#2a8a8a', '#555b66'], hair: ['#2a1a10', '#6b3a1a', '#c9a04a', '#b0442a', '#e8e0d0', '#1a1a2a'], skin: ['#f2cfa8', '#e0b48a', '#c08a5a', '#8a5a3a', '#5a3a24'] };
var make = { name: '', tmpl: 'warrior', look: { tunic: '#3a6abf', hair: '#6b3a1a', skin: '#e0b48a', race: 'human', hs: 'short', beard: 'none', eye: '#3a2414' }, custom: ['blades', 'mining', 'smithing'] };
// the look picker, shared by character creation and the barber. opts.race: show race choice; opts.noRace: hide it
ui.lookControls = function (look, opts) {
  opts = opts || {}; var LD = TR.LOOKDATA, h = '';
  var sw = function (key, label, cols) { return '<div class="sw" role="group" aria-label="' + label + '"><span>' + label + '</span>' + cols.map(function (c, i) { return '<button data-act="lookset" data-v="' + key + '|' + c + '" aria-pressed="' + (look[key] === c) + '" aria-label="' + label + ' color ' + (i + 1) + '" style="background:' + c + '"></button>'; }).join('') + '</div>'; };
  var chips = function (key, label, list) { return '<div class="sw chipsw" role="group" aria-label="' + label + '"><span>' + label + '</span><div class="chips">' + list.map(function (q) { return '<button class="chip" data-act="lookset" data-v="' + key + '|' + q[0] + '" aria-pressed="' + ((look[key] || list[0][0]) === q[0]) + '">' + q[1] + '</button>'; }).join('') + '</div></div>'; };
  if (opts.race) { var R = LD.race[look.race || 'human']; h += '<div class="sw chipsw" role="radiogroup" aria-label="Race"><span>Race</span><div class="chips">' + LD.races.map(function (r) { return '<button class="chip" role="radio" data-act="lookset" data-v="race|' + r.id + '" aria-checked="' + ((look.race || 'human') === r.id) + '" aria-pressed="' + ((look.race || 'human') === r.id) + '">' + r.icon + ' ' + r.name + '</button>'; }).join('') + '</div></div><p class="small mut" style="margin:2px 0 6px">' + esc(R.d) + '</p>'; }
  h += chips('hs', 'Hairstyle', LD.hair) + chips('beard', 'Beard', LD.beard);
  h += sw('skin', 'Skin', LD.skinsFor(look.race)) + sw('hair', 'Hair', LD.hairs) + sw('eye', 'Eyes', LD.eyes);
  if (!opts.noClothes) h += sw('tunic', 'Clothes', LD.tunics);
  return h;
};
ui.lookSet = function (look, v) { var q = String(v).split('|'), k = q[0], val = q[1], LD = TR.LOOKDATA; if (k === 'race' && LD.race[val]) { look.race = val; if (LD.skinsFor(val).indexOf(look.skin) < 0) look.skin = (LD.race[val].skins || LD.skins)[0]; } else if (k === 'hs' && LD.hair.some(function (h) { return h[0] === val; })) look.hs = val; else if (k === 'beard' && LD.beard.some(function (h) { return h[0] === val; })) look.beard = val; else if (/^(skin|hair|eye|tunic)$/.test(k) && /^#[0-9a-f]{6}$/i.test(val)) look[k] = val; };
function titleScreen() {
  document.body.classList.add('title');
  var t = $('#title'), rows = [], firstEmpty = 0;
  for (var n = 1; n <= TR.CHAR_SLOTS; n++) { var inf = TR.savedInfo(n); rows.push({ n: n, info: inf }); if (!inf && !firstEmpty) firstEmpty = n; }
  var used = rows.filter(function (r) { return r.info; });
  t.innerHTML = '<div class="tcard"><h1>Thistlereach</h1><p class="tag">A wide world of skills, crafting, monsters and dungeons.</p>' +
    (used.length ? '<h2>Your characters</h2>' : '') + '<div class="slots">' + rows.map(function (r) {
      if (r.info && r.info.hcDead) return '<div class="cslot"><button class="big" disabled>💀 ' + esc(r.info.name) + '<br><small>Fallen hardcore hero · ' + fmt1(r.info.total) + ' skill points</small></button><button class="g sm danger" data-del="' + r.n + '" aria-label="Delete ' + esc(r.info.name) + '">' + (delAsk === r.n ? 'Yes, delete' : 'Delete') + '</button></div>';
      if (r.info) return '<div class="cslot"><button class="big" data-play="' + r.n + '"' + (r.n === TR.slot ? ' id="cont"' : '') + '>' + (r.info.hc ? '❤️ ' : '') + esc(r.info.name) + '<br><small>' + fmt1(r.info.total) + ' skill points</small></button><button class="g sm" data-codeof="' + r.n + '" aria-label="Save code for ' + esc(r.info.name) + '">🔑 Code</button><button class="g sm danger" data-del="' + r.n + '" aria-label="Delete ' + esc(r.info.name) + '">' + (delAsk === r.n ? 'Yes, delete' : 'Delete') + '</button></div>';
      return '';
    }).join('') + '</div>' +
    (firstEmpty ? '<button class="' + (used.length ? 'g' : 'big') + '" id="newc" data-new="' + firstEmpty + '">' + (used.length ? 'Make a new character' : 'Make your character') + ' <small>(' + used.length + ' of ' + TR.CHAR_SLOTS + ' slots used)</small></button>' : '<p class="mut small">All ' + TR.CHAR_SLOTS + ' character slots are full. Delete one to make another.</p>') +
    '<button class="g" id="restorec" style="width:100%;margin-top:8px">🔑 Restore from a save code</button>' +
    '<p class="mut small">Works with a keyboard, a mouse or touch. Your game saves on this device. Make a save code to move a character to another device.</p></div>';
  t.querySelectorAll('[data-play]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.play; TR.setSlot(n); var p = TR.load(); if (!p) { TR.deleteSave(n); titleScreen(); return; } go(p); }; });
  t.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.del; if (delAsk !== n) { delAsk = n; titleScreen(); var f = $('[data-del="' + n + '"]'); f && f.focus(); return; } delAsk = 0; TR.deleteSave(n); titleScreen(); }; });
  var nb = $('#newc'); if (nb) nb.onclick = function () { newSlot = +nb.dataset.new; delAsk = 0; creator(); };
  t.querySelectorAll('[data-codeof]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.codeof, inf = TR.savedInfo(n); delAsk = 0; codeScreen(n, inf ? inf.name : 'this character'); }; });
  var rb = $('#restorec'); if (rb) rb.onclick = function () { delAsk = 0; restoreScreen(); };
}
function codeScreen(n, name) {
  var t = $('#title'); t.innerHTML = '<div class="tcard"><h2>🔑 Save code for ' + esc(name) + '</h2>' + TR.codes.viewHtml(name) + '<button class="g" id="codeback" style="width:100%;margin-top:10px">Back to your characters</button></div>';
  TR.codes.bindView(t, n, name); $('#codeback').onclick = titleScreen; t.scrollTop = 0;
}
function restoreScreen() {
  var t = $('#title'); t.innerHTML = '<div class="tcard"><h2>🔑 Restore from a save code</h2>' + TR.codes.restoreHtml() + '<button class="g" id="codeback" style="width:100%;margin-top:10px">Back to your characters</button></div>';
  TR.codes.bindRestore(t, function () { setTimeout(titleScreen, 1400); }); $('#codeback').onclick = titleScreen; t.scrollTop = 0;
}
var delAsk = 0, newSlot = 1;
var confirmNew = false;
function creator() {
  var t = $('#title');
  t.innerHTML = '<div class="tcard wide"><h1>Your character</h1>' +
    '<label class="fld">Name <input id="cname" maxlength="16" autocomplete="off" value="' + esc(make.name) + '" placeholder="Wanderer"></label>' +
    '<h2>Choose how you start</h2><div class="tmpls" role="radiogroup" aria-label="Starting skills">' +
    TR.TEMPLATES.map(function (tp) { return '<button role="radio" aria-checked="' + (make.tmpl === tp.id) + '" data-t="' + tp.id + '"><b>' + tp.icon + ' ' + tp.name + '</b><small>' + esc(tp.d) + '</small></button>'; }).join('') +
    '<button role="radio" aria-checked="' + (make.tmpl === 'custom') + '" data-t="custom"><b>🎲 Your own mix</b><small>Pick any three skills: 50, 30 and 20 points.</small></button></div>' +
    '<div id="customBox"' + (make.tmpl === 'custom' ? '' : ' hidden') + ' class="row">' + [50, 30, 20].map(function (pts, i) { return '<label class="fld">' + pts + ' points <select data-c="' + i + '">' + TR.SKILLS.map(function (s) { return '<option value="' + s.id + '"' + (make.custom[i] === s.id ? ' selected' : '') + '>' + s.name + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div>' +
    '<h2>Look</h2><div class="looks"><canvas id="prev" width="150" height="150" aria-hidden="true"></canvas><div>' + ui.lookControls(make.look, { race: true }) +
    '</div></div><label class="tog"><input type="checkbox" id="chard"' + (make.hard ? ' checked' : '') + '> ❤️ Hardcore: this character has one life. If they fall, their story is over.</label><p id="cerr" class="bad" aria-live="polite"></p><div class="row"><button class="big" id="startg">Start in Thistlereach</button><button class="g" id="back">Back</button></div></div>';
  TR.drawPreview($('#prev'), make.look);
  $('#cname').oninput = function () { make.name = this.value; };
  t.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { make.tmpl = b.dataset.t; creator(); var f = $('[data-t="' + make.tmpl + '"]'); f && f.focus(); }; });
  t.querySelectorAll('[data-act=lookset]').forEach(function (b) { b.onclick = function () { var v = b.dataset.v, sy = t.scrollTop; ui.lookSet(make.look, v); creator(); t.scrollTop = sy; var f = t.querySelector('[data-act=lookset][data-v="' + v + '"]'); f && f.focus({ preventScroll: true }); }; });
  t.querySelectorAll('select[data-c]').forEach(function (s) { s.onchange = function () { make.custom[+s.dataset.c] = s.value; }; });
  $('#back').onclick = titleScreen;
  $('#startg').onclick = function () {
    var name = (make.name || '').trim().replace(/[<>]/g, '') || 'Wanderer', skills, stats;
    if (make.tmpl === 'custom') {
      var c = make.custom; if (c[0] === c[1] || c[1] === c[2] || c[0] === c[2]) { $('#cerr').textContent = 'Pick three different skills.'; return; }
      skills = {}; skills[c[0]] = 50; skills[c[1]] = 30; skills[c[2]] = 20;
      stats = { str: 10, dex: 10, int: 10 }; var left = 50; [[c[0], 25], [c[1], 15], [c[2], 10]].forEach(function (q) { stats[TR.SKILL[q[0]].stat] += q[1]; left -= q[1]; });
    } else { var tp = TR.TEMPLATES.filter(function (x) { return x.id === make.tmpl; })[0]; skills = tp.skills; stats = tp.stats; }
    var RC = TR.LOOKDATA.race[make.look.race || 'human']; stats = JSON.parse(JSON.stringify(stats)); skills = JSON.parse(JSON.stringify(skills)); Object.keys(RC.stats).forEach(function (k) { stats[k] = (stats[k] || 0) + RC.stats[k]; }); if (RC.skill) skills[RC.skill[0]] = Math.min(100, (skills[RC.skill[0]] || 0) + RC.skill[1]);
    TR.setSlot(newSlot); TR.deleteSave(); G.noSave = false;
    var np = TR.newPlayer({ name: name, look: JSON.parse(JSON.stringify(make.look)), skills: skills, stats: stats }), hc = $('#chard'); if (hc && hc.checked) np.hardcore = 1; np.raceBonus = 1;
    go(np, true);
  };
  if (!make.focused) { make.focused = 1; setTimeout(function () { var c = $('#cname'); if (c) c.focus(); }, 30); }
}
function go(p, fresh) {
  document.body.classList.remove('title'); $('#title').innerHTML = '';
  TR.audio();
  TR.start(p); TR.run(); drawHot();
  $('#pname').textContent = p.name;
  if (fresh) { setTimeout(function () { ui.toast('Welcome to Thistlereach!'); }, 300); TR.msg('Welcome, ' + p.name + '! Walk up to Guildmaster Pell (in the big building to the northwest) and press E or tap him. Press H any time for help.', 'quest'); }
  else TR.msg('Welcome back, ' + p.name + '.', 'quest');
  $('#view').focus({ preventScroll: true });
}

/* ---------------- init ---------------- */
ui.init = function () {
  logEl = $('#log');
  $('#panel').addEventListener('click', onPanel);
  $('#panel').addEventListener('change', function (e) { if (e.target.matches('input[data-act]')) onPanel(e); });
  $('#panel .x').onclick = ui.close;
  document.querySelectorAll('#menu [data-p]').forEach(function (b) { b.onclick = function () { TR.audio(); ui.toggle(b.dataset.p); }; });
  $('#bAtk').onclick = function () { TR.audio(); TR.attackKey(); };
  $('#bUse').onclick = function () { TR.audio(); TR.useKey(); };
  $('#death button').onclick = function () { $('#death').hidden = true; TR.respawn(); };
  applyTextOpts();
  if (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) document.body.classList.add('touch');
  addEventListener('pagehide', function () { TR.save(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') TR.save(); });
  titleScreen();
};
})();

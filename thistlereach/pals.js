/* Thistlereach: Parrying, Discordance, pet commands, healing and reviving friends, and mailboxes for letters
   and gifts between friends' characters. Letters use set phrases only, like the rest of the game's chat. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, T = TR.T;
var PL = TR.pals = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function clean(s, n) { return String(s == null ? '' : s).replace(/[<>]/g, '').slice(0, n || 30); }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function addSkill(o) { if (TR.SKILL[o.id]) return; TR.SKILLS.push(o); TR.SKILL[o.id] = o; }
function iRun() { return !TR.net || !TR.net.on || TR.net.own; }
function dirty() { TR.ui && TR.ui.dirty && TR.ui.dirty(); }

/* ================= Parrying ================= */
addSkill({ id: 'parrying', name: 'Parrying', cat: 'Combat', stat: 'dex', icon: '🛡️', d: 'Blocking blows with a shield. It grows each time something swings at you while you carry a shield. Higher Parrying blocks more often, lets less damage through, and from 60 can turn a hit away completely.' });

/* ================= Discordance (Musicianship) ================= */
TR.discord = function () {
  if (!iRun()) { msg('A friend\'s game is running the monsters here, so your music can\'t reach them.', 'info'); return; }
  var p = G.p, e = G.target && G.target.hp > 0 && !G.target.pet && !G.target.duel && G.target.M && G.target.M.ag !== 0 ? G.target : null;
  if (!e) { msg('Target a monster first, then play Discordance.', 'info'); return; }
  if (dist(e, p) > 9) { msg('Get closer so ' + e.M.name + ' can hear your song.', 'info'); return; }
  if (Date.now() < (PL.discCd || 0)) { msg('Give your fingers a moment before the next song.', 'info'); return; }
  PL.discCd = Date.now() + 2500;
  var s = TR.skill('musicianship'), ch = Math.max(0.1, Math.min(0.92, 0.45 + (s - e.M.sk) / 120 - (e.M.boss ? 0.15 : 0))), ok = Math.random() < ch;
  TR.gain('musicianship', e.M.sk, ok);
  if (!ok) { msg('Your notes go sour. ' + e.M.name + ' shrugs off the song.', 'info'); TR.floatText(e.x, e.y - 1.2, '♪?', '#cccccc'); e.angry = true; if (e.st !== 'chase') e.st = 'chase'; return; }
  e.discordUntil = Date.now() + 30000; TR.floatText(e.x, e.y - 1.2, '♫ weakened', '#d0a0ff');
  msg('Discordance: your jarring song weakens ' + e.M.name + '. For 30 seconds it hits softer and its armor drops.', 'quest');
  TR.sfx && TR.sfx('pick');
};
var baseDrawMob = TR.drawMonster;
if (baseDrawMob) TR.drawMonster = function (g, x, y, M0, o) { baseDrawMob.apply(this, arguments); };

/* ================= pet commands ================= */
var MODES = { follow: 'Following you', stay: 'Staying put', guard: 'Guarding a spot', attack: 'Attacking your target' };
function realPet(e) { return e && e.pet && !e.packer && !e.summoned; }
TR.petModeText = function (e) { return MODES[e.mode || 'follow'] || MODES.follow; };
TR.petCmdHtml = function (e, i) {
  if (!realPet(e)) return '';
  var m = e.mode || 'follow', b = function (k, lab) { return '<button class="sm' + (m === k ? '' : ' g') + '" aria-pressed="' + (m === k) + '" data-act="petcmd" data-v="' + i + ':' + k + '" data-fk="pc' + i + k + '">' + lab + '</button>'; };
  return '<div class="row" style="margin-top:4px">' + b('follow', 'Follow') + b('stay', 'Stay') + b('guard', 'Guard here') + b('attack', 'Attack target') + '</div>';
};
PL.petCmd = function (e, k) {
  var p = G.p; if (!realPet(e)) return;
  if (k === 'attack') {
    var t = G.target && G.target.hp > 0 && !G.target.pet && G.target.M && G.map.mobs.indexOf(G.target) >= 0 ? G.target : null;
    if (!t) { msg('Target a monster first, then tell ' + e.petName + ' to attack it.', 'info'); return; }
    e.mode = 'attack'; e.petTarget = t; e.order = t; msg(e.petName + ' charges at ' + t.M.name + '!', 'info'); TR.floatText(e.x, e.y - 1, '!', '#ffd34d'); return;
  }
  e.mode = k; e.order = null; e.petTarget = null; e.path = null;
  if (k === 'stay') { e.ax = e.x; e.ay = e.y; msg(e.petName + ' sits and stays right there.', 'info'); }
  else if (k === 'guard') { e.ax = p.x; e.ay = p.y; e.x = e.x; msg(e.petName + ' will guard this spot and chase off monsters that come close.', 'info'); }
  else msg(e.petName + ' follows you again.', 'info');
};
PL.allPets = function (k) { var l = TR.pets().filter(realPet); if (!l.length) { msg('You have no pets with you.', 'info'); return; } l.forEach(function (e) { PL.petCmd(e, k); }); };
var baseUP = TR.updatePet;
TR.updatePet = function (e, dt, m, p, moveBody) {
  var md = e.mode;
  if (!md || md === 'follow' || e.ko || e.packer || e.summoned || p.dead) return baseUP.apply(this, arguments);
  if (md === 'attack') {
    var t = e.order;
    if (!t || t.hp <= 0 || m.mobs.indexOf(t) < 0) { e.mode = 'follow'; e.order = null; return baseUP.apply(this, arguments); }
    e.petTarget = t; return baseUP.apply(this, arguments);
  }
  // stay and guard: stay near a spot; come back if you wander far away
  if (Math.hypot(p.x - e.ax, p.y - e.ay) > 28) { e.mode = 'follow'; msg(e.petName + ' runs back to you, since you went so far away.', 'info'); return baseUP.apply(this, arguments); }
  var anchor = { x: e.ax, y: e.ay, dead: false, engage: null, lastHit: p.lastHit, remote: undefined };
  if (md === 'stay') {
    e.cd -= dt; e.hurtT = Math.max(0, e.hurtT - dt * 3);
    if (G.now - (p.lastHit || -99) > 5) e.hp = Math.min(e.max, e.hp + dt * 1.5);
    // a staying pet still fights back if something attacks it right there
    var foe = null; m.mobs.forEach(function (o) { if (!foe && !o.pet && o.hp > 0 && o.st === 'chase' && dist(o, e) < 1.6) foe = o; });
    if (!foe) { e.petTarget = null; return; }
    e.petTarget = foe; return baseUP.call(this, e, dt, m, anchor, moveBody);
  }
  // guard
  var tg = e.petTarget;
  if (!tg || tg.hp <= 0 || tg.pet || m.mobs.indexOf(tg) < 0 || dist(tg, anchor) > 8) {
    tg = null; var bd = 6.5; m.mobs.forEach(function (o) { if (o.pet || o.hp <= 0 || !o.M || o.M.ag === 0 || o.duel) return; var d = dist(o, anchor); if (d < bd && (o.st === 'chase' || TR.hostile(o))) { bd = d; tg = o; } });
    e.petTarget = tg;
  }
  return baseUP.call(this, e, dt, m, anchor, moveBody);
};

/* ================= healing friends and bringing them back ================= */
function remotes() { return TR.net && TR.net.on ? Object.keys(TR.net.remotes || {}).map(function (id) { var r = TR.net.remotes[id]; r.id = r.id || id; return r; }) : []; }
function nearFriend(want) {
  var p = G.p, best = null, bd = 2.6;
  remotes().forEach(function (r) { if (r.map !== G.map.id) return; var d = Math.hypot(r.x - p.x, r.y - p.y); if (d > bd) return; if (want === 'dead' ? r.dead : (!r.dead && r.hp < r.mh)) { bd = d; best = r; } });
  return best;
}
var helping = null;
PL.helpFriend = function (r, kind) {
  var p = G.p; if (!r || p.dead) return false; if (helping) { msg('You are already helping someone.', 'info'); return true; }
  if (Math.hypot(r.x - p.x, r.y - p.y) > 2.6 || r.map !== G.map.id) { msg('Walk right up to ' + r.n + ' first.', 'info'); return true; }
  var h = TR.skill('healing');
  if (kind === 'rez') {
    if (!r.dead) { msg(r.n + ' is not fallen.', 'info'); return true; }
    if (h < 50) { msg('You need 50 Healing to bring a fallen friend back. Yours is ' + (Math.round(h * 10) / 10) + '.', 'warn'); return true; }
    if (TR.count('bandage') < 3) { msg('Bringing a friend back takes 3 bandages.', 'warn'); return true; }
  } else {
    if (r.dead) { msg(r.n + ' has fallen. Use Bring back instead.', 'info'); return true; }
    if (r.hp >= r.mh) { msg(r.n + ' is not hurt.', 'info'); return true; }
    if (TR.count('bandage') < 1) { msg('You have no bandages.', 'warn'); return true; }
  }
  var dur = kind === 'rez' ? 6000 : Math.max(2000, 4000 - TR.stat('dex') * 15), hit0 = p.lastHit, x0 = p.x, y0 = p.y;
  helping = { id: r.id, kind: kind }; msg(kind === 'rez' ? 'You kneel beside ' + r.n + ' and start working to bring them back. Stay still and stay safe.' : 'You start bandaging ' + r.n + '.', 'info');
  setTimeout(function () {
    var r2 = TR.net && TR.net.remotes && TR.net.remotes[r.id]; helping = null;
    if (!r2 || p.dead) { msg('You stop helping.', 'info'); return; }
    if (Math.hypot(p.x - x0, p.y - y0) > 1.2 || Math.hypot(r2.x - p.x, r2.y - p.y) > 3) { msg('You moved away, so you stop helping ' + r2.n + '.', 'info'); return; }
    if (p.lastHit !== hit0 && kind === 'rez') { msg('You are struck and lose your focus. Try again.', 'warn'); return; }
    var hs = TR.skill('healing');
    if (kind === 'rez') {
      TR.take('bandage', 3); var ok = Math.random() < Math.min(0.95, 0.5 + (hs - 50) / 100); TR.gain('healing', 80, ok);
      if (!ok) { msg('❌ Failed! ' + r2.n + ' does not wake up yet. Try again.', 'warn'); return; }
      TR.net.sendMsg({ t: 'xh', to: r2.id, a: 'rez', n: clean(p.name, 16) }); msg('✅ ' + r2.n + ' stirs! They can choose to get up now.', 'quest'); p.revived = (p.revived || 0) + 1; TR.save && TR.save();
    } else {
      TR.take('bandage', 1); var ok2 = Math.random() < Math.min(0.98, 0.6 + hs / 100), amt = Math.round(6 + hs * 0.45 + TR.stat('int') / 10 + Math.random() * 6); if (!ok2) amt = Math.round(amt / 3);
      TR.gain('healing', 40, ok2); TR.net.sendMsg({ t: 'xh', to: r2.id, a: 'heal', amt: Math.min(80, amt), n: clean(p.name, 16) });
      msg((ok2 ? '✅ You bandage ' : 'Your bandage slips, but you still help ') + r2.n + ' (+' + amt + ').', ok2 ? 'loot' : 'info'); TR.floatText(r2.x, r2.y - 1.2, '+' + amt, '#7dff9a'); p.healedFriends = (p.healedFriends || 0) + 1;
    }
  }, dur);
  return true;
};
// using a bandage when you are fine, with a hurt or fallen friend beside you, helps them
var baseUse = TR.useItem;
TR.useItem = function (it) {
  var p = G.p;
  if (it && it.id === 'bandage' && !p.dead && p.hp >= TR.maxHp() && !(p.poisonT > G.now)) { var f = nearFriend('dead'); if (f && TR.skill('healing') >= 50) { PL.helpFriend(f, 'rez'); return; } f = nearFriend('hurt'); if (f) { PL.helpFriend(f, 'heal'); return; } }
  return baseUse.apply(this, arguments);
};
PL.netMsg = function (d, from) {
  if (d.t !== 'xh') return false;
  var p = G.p, r = TR.net.remotes[from]; if (!r || r.map !== G.map.id || Math.hypot(r.x - p.x, r.y - p.y) > 5) return true;
  if (d.a === 'heal' && !p.dead) { var amt = Math.max(1, Math.min(80, Math.floor(+d.amt || 0))); TR.healP(amt); msg(r.n + ' bandages you (+' + amt + ').', 'info'); return true; }
  if (d.a === 'rez' && p.dead) {
    var go = function () { if (!p.dead) return; p.dead = false; p.hp = Math.round(TR.maxHp() * 0.35); p.mana = Math.round(TR.maxMana() / 3); p.poisonT = 0; var de = document.getElementById('death'); if (de) de.hidden = true; TR.floatText(p.x, p.y - 1.2, 'back on your feet!', '#9dff9a'); msg(r.n + ' brought you back! You keep your pack and your gold.', 'quest'); TR.sfx && TR.sfx('heal'); TR.save && TR.save(); };
    if (TR.soc && TR.soc.ask) TR.soc.ask(r.n + ' is bringing you back to life. Get up right here, with your pack and gold?', 'Get up', go, function () {}); else go();
    return true;
  }
  return true;
};
(function () { var S = TR.soc; if (!S) return; var bn = S.netMsg; S.netMsg = function (d, f) { if (d.t === 'xh') return PL.netMsg(d, f); return bn(d, f); };
  var bb = S.mpButtons; S.mpButtons = function (id, r, i) { var h = bb(id, r, i), p = G.p, near = r.map === G.map.id && Math.hypot(r.x - p.x, r.y - p.y) <= 2.6; if (near && r.dead) h += '<button class="sm" data-act="frez" data-v="' + esc(id) + '" data-fk="fz' + i + '">✨ Bring back</button>'; else if (near && r.hp < r.mh) h += '<button class="sm" data-act="fheal" data-v="' + esc(id) + '" data-fk="fh' + i + '">🩹 Bandage</button>'; return h; };
})();
// the fallen screen tells you a friend can help
setInterval(function () { var p = G.p, de = document.getElementById('death'); if (!p || !de || de.hidden) return; var tip = document.getElementById('deathTip'); var any = remotes().some(function (r) { return !r.dead && r.map === G.map.id; }); if (!tip) { tip = document.createElement('p'); tip.id = 'deathTip'; tip.className = 'small'; var btn = de.querySelector('button'); btn.parentNode.insertBefore(tip, btn); } tip.textContent = any ? 'A friend with 50 Healing and 3 bandages can bring you back right here, so you keep your pack. Or wake up at the healer.' : ''; }, 1000);

/* ================= mail ================= */
var MAIL_PHRASES = ['Here\'s a gift for you!', 'Thanks for the help!', 'I found this and thought of you.', 'Good luck on your quest!', 'See you in Thistlereach!', 'Happy holidays!', 'Want to go on an adventure?', 'Here\'s what I owe you.', 'Meet me at the bank.', 'Great job today!', 'Have fun!', 'Bye for now!'];
PL.MAIL_PHRASES = MAIL_PHRASES;
var POST = 5, MAXBOX = 30;
function online() { return !!TR.fbURL; }
function cid() { var p = G.p; if (!p.cid) p.cid = 'c' + Math.random().toString(36).slice(2, 13); return p.cid; }
function rkey() { return ('00000000' + Date.now().toString(36)).slice(-9) + Math.random().toString(36).slice(2, 8); }
function req(method, path, body) {
  return fetch(TR.fbURL + '/tr/in/' + path + '.json', { method: method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' })
    .then(function (r) { if (r.status === 401 || r.status === 403) { var e = new Error('denied'); e.denied = 1; throw e; } if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
}
function okCid(c) { return /^c[a-z0-9]{6,14}$/.test(c || ''); }
function sendable(it) { if (!it) return false; if (it.id) { var D = I[it.id]; return D && D.t !== 'quest' && !D.bound && it.id !== 'waystone'; } return !!(it.g && TR.GEAR[it.g]); }
function cleanItem(it) {
  if (!it || typeof it !== 'object') return null;
  if (typeof it.id === 'string') { var D = I[it.id]; if (!D || D.t === 'quest' || D.bound) return null; var n = Math.floor(+it.n || 1); if (!(n >= 1 && n <= 9999)) return null; var o = JSON.parse(JSON.stringify(it)); o.n = n; return o; }
  if (typeof it.g === 'string' && TR.GEAR[it.g]) { var g = JSON.parse(JSON.stringify(it)); if (g.mods && typeof g.mods !== 'object') delete g.mods; if (g.name) g.name = clean(g.name, 40); if (g.by) g.by = clean(g.by, 16); return g; }
  return null;
}
var box = { list: null, at: 0, busy: false, tab: 'in', to: '', ph: 0, att: [], gold: 0, note: '' };
PL.box = box;
function loadBox() {
  if (!online() || box.busy) return; box.busy = true;
  req('GET', 'mb-' + cid()).then(function (all) {
    var l = []; Object.keys(all || {}).forEach(function (k) { var e = all[k]; try { var d = e && typeof e.m === 'string' ? JSON.parse(e.m) : null; if (d) l.push({ k: k, from: okCid(e.f) ? e.f : '', n: clean(d.n, 16) || 'A friend', ph: MAIL_PHRASES[d.ph | 0] ? d.ph | 0 : 0, it: Array.isArray(d.it) ? d.it.slice(0, 3) : [], g: Math.max(0, Math.min(1000000, Math.floor(+d.g || 0))), at: +d.at || 0 }); } catch (x) {} });
    l.sort(function (a, b) { return b.at - a.at; }); box.list = l; box.at = Date.now();
  }).catch(function (e) { box.err = e && e.denied ? 'The online database turned the mailbox away.' : 'The mailbox could not be reached. Check your internet and try again.'; }).then(function () { box.busy = false; dirty(); });
}
PL.loadBox = loadBox;
function friends() { var k = G.p.knownPeople || {}; return Object.keys(k).filter(function (c) { return c !== cid() && okCid(c); }).map(function (c) { return { c: c, n: clean(k[c].n, 16) || 'Friend' }; }).sort(function (a, b) { return a.n < b.n ? -1 : 1; }); }
function mailHtml() {
  if (!online()) return '<p>Mail needs the game\'s online database, which isn\'t set up on this copy of the game.</p>';
  var p = G.p, h = '<div class="tabs" role="tablist"><button role="tab" aria-selected="' + (box.tab === 'in') + '" data-act="mltab" data-v="in" data-fk="mlt1">📬 Letters for you</button><button role="tab" aria-selected="' + (box.tab === 'out') + '" data-act="mltab" data-v="out" data-fk="mlt2">✉️ Send a letter</button></div>';
  if (box.tab === 'in') {
    if (!box.list || Date.now() - box.at > 60000) loadBox();
    if (box.err && !box.list) return h + '<p class="warn">' + esc(box.err) + '</p>';
    if (!box.list) return h + '<p class="mut">Opening the mailbox...</p>';
    if (!box.list.length) return h + '<p class="mut">No letters right now.</p><button class="g sm" data-act="mlref" data-fk="mlr">Check again</button>';
    return h + '<div class="list">' + box.list.map(function (l, i) {
      var things = l.it.map(function (it) { var c = cleanItem(it); return c ? TR.itemName(c) + (c.n > 1 ? ' ×' + c.n : '') : ''; }).filter(Boolean); if (l.g) things.push(l.g + ' gold');
      return '<div class="rec"><span class="ic">✉️</span><div class="grow"><b>From ' + esc(l.n) + '</b><br>“' + esc(MAIL_PHRASES[l.ph]) + '”' + (things.length ? '<br><small class="mut">Inside: ' + esc(things.join(', ')) + '</small>' : '') + '</div><button class="sm" data-act="mltake" data-v="' + i + '" data-fk="mlk' + i + '">' + (things.length ? 'Take' : 'Read') + '</button></div>';
    }).join('') + '</div><button class="g sm" data-act="mlref" data-fk="mlr">Check again</button>';
  }
  var fr = friends();
  if (!fr.length) return h + '<p>You can send letters to friends you have played with in a room. Play together once, then their name shows up here.</p>';
  if (!box.to || !fr.some(function (f) { return f.c === box.to; })) box.to = fr[0].c;
  h += '<p class="small">Pick a friend, a message and up to 3 things or some gold. Postage is ' + POST + ' gold. Your friend picks it up at any town mailbox.</p>';
  h += '<label class="fld">To <select data-act="mlto">' + fr.map(function (f) { return '<option value="' + f.c + '"' + (f.c === box.to ? ' selected' : '') + '>' + esc(f.n) + '</option>'; }).join('') + '</select></label>';
  h += '<label class="fld">Message <select data-act="mlph">' + MAIL_PHRASES.map(function (t, i) { return '<option value="' + i + '"' + (i === box.ph ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>';
  box.att = box.att.filter(function (u) { return p.pack.indexOf(u) >= 0; });
  h += '<h3>Things to send (' + box.att.length + ' / 3)</h3><div class="list">' + p.pack.map(function (it, i) { if (!sendable(it)) return ''; var on = box.att.indexOf(it) >= 0; return '<button class="it' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="mlatt" data-v="' + i + '" data-fk="mla' + i + '"><span class="ic">' + TR.itemIcon(it) + '</span><span class="nm">' + esc(TR.itemName(it)) + (it.n > 1 ? ' ×' + it.n : '') + '</span></button>'; }).join('') + '</div>';
  h += '<div class="row"><span class="small">Gold to send: <b>' + box.gold + '</b></span>' + [0, 10, 50, 100, 500].map(function (g) { return '<button class="sm g" data-act="mlgold" data-v="' + g + '" data-fk="mlg' + g + '">' + (g ? '+' + g : 'None') + '</button>'; }).join('') + '</div>';
  var cost = POST + box.gold;
  h += '<button data-act="mlsend" data-fk="mls"' + (p.gold >= cost && !box.sending ? '' : ' disabled') + '>' + (box.sending ? 'Sending...' : 'Send it (' + cost + ' gold)') + '</button>' + (box.note ? '<p class="small">' + esc(box.note) + '</p>' : '');
  return h;
}
function sendMail() {
  var p = G.p, fr = friends().filter(function (f) { return f.c === box.to; })[0]; if (!fr || box.sending) return;
  var cost = POST + box.gold; if (p.gold < cost) { msg('That costs ' + cost + ' gold.', 'warn'); return; }
  var items = box.att.filter(function (u) { return p.pack.indexOf(u) >= 0 && sendable(u); }).slice(0, 3);
  box.sending = true; box.note = ''; dirty();
  req('GET', 'mb-' + fr.c).then(function (all) {
    if (Object.keys(all || {}).length >= MAXBOX) throw { full: 1 };
    items.forEach(function (u) { var j = p.pack.indexOf(u); if (j >= 0) p.pack.splice(j, 1); }); p.gold -= cost; TR.save && TR.save();
    var body = { f: cid(), k: 'ml', m: JSON.stringify({ n: clean(p.name, 16), ph: box.ph, it: items, g: box.gold, at: Date.now() }) };
    return req('PUT', 'mb-' + fr.c + '/' + rkey(), body).catch(function (e) { items.forEach(function (u) { TR.addItem(p.pack, u); }); p.gold += cost; TR.save && TR.save(); throw e; });
  }).then(function () {
    msg('✉️ Your letter to ' + fr.n + ' is on its way' + (items.length || box.gold ? ', with ' + [items.length ? items.length + ' thing' + (items.length > 1 ? 's' : '') : '', box.gold ? box.gold + ' gold' : ''].filter(Boolean).join(' and ') : '') + '.', 'quest');
    box.att = []; box.gold = 0; box.note = 'Sent to ' + fr.n + '.'; p.mailSent = (p.mailSent || 0) + 1; TR.sfx && TR.sfx('coin');
  }).catch(function (e) { box.note = e && e.full ? fr.n + '\'s mailbox is full. Try again later.' : 'The letter could not be sent. Nothing was taken. Check your internet and try again.'; msg(box.note, 'warn'); })
    .then(function () { box.sending = false; dirty(); });
}
function takeMail(i) {
  var l = box.list && box.list[i]; if (!l || box.taking) return; box.taking = true;
  var path = 'mb-' + cid() + '/' + l.k;
  req('GET', path).then(function (e) { if (!e) throw { gone: 1 }; return req('DELETE', path); }).then(function () {
    var p = G.p, got = [];
    l.it.forEach(function (it) { var c = cleanItem(it); if (c) { TR.addItem(p.pack, c); got.push(TR.itemName(c) + (c.n > 1 ? ' ×' + c.n : '')); } });
    if (l.g) { p.gold += l.g; got.push(l.g + ' gold'); }
    msg('📬 ' + l.n + ' wrote: “' + MAIL_PHRASES[l.ph] + '”' + (got.length ? ' You get ' + got.join(', ') + '.' : ''), 'loot');
    box.list.splice(i, 1); p.mailGot = (p.mailGot || 0) + 1; TR.save && TR.save(); TR.sfx && TR.sfx('pick');
  }).catch(function (e) { if (e && e.gone) { box.list.splice(i, 1); msg('That letter was already picked up.', 'info'); } else msg('The mailbox could not be reached. Try again.', 'warn'); })
    .then(function () { box.taking = false; dirty(); });
}
// tell you about new letters now and then
function peek() { if (!online() || !G.p) return; req('GET', 'mb-' + cid()).then(function (all) { var n = Object.keys(all || {}).length, p = G.p; if (n > (p.mailSeen || 0)) msg('📬 You have ' + n + ' letter' + (n > 1 ? 's' : '') + ' waiting. Visit any town mailbox.', 'quest'); p.mailSeen = n; }).catch(function () {}); }
setTimeout(peek, 15000); setInterval(peek, 150000);
PL.peek = peek;

/* ================= mailboxes in every town ================= */
function openCobble(m, x, y) {
  for (var yy = y - 1; yy <= y + 1; yy++) for (var xx = x - 1; xx <= x + 1; xx++) { var j = yy * m.w + xx, o = m.objs[j]; if (m.t[j] !== T.COBBLE || (o && o.solid)) return false; }
  for (var k in m.npcSpots) { var s = m.npcSpots[k]; if (s && Math.abs(s.x - 0.5 - x) < 2 && Math.abs(s.y - 0.5 - y) < 2) return false; }
  return true;
}
function spotNear(m, cx, cy, r) { for (var rr = 0; rr <= r; rr++) for (var y = cy - rr; y <= cy + rr; y++) for (var x = cx - rr; x <= cx + rr; x++) { if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== rr) continue; if (!m.objs[y * m.w + x] && openCobble(m, x, y)) return { x: x, y: y }; } return null; }
var baseMakeW = TR.makeWorld;
TR.makeWorld = function () {
  var m = baseMakeW.apply(this, arguments); if (m.mailDone) return m; m.mailDone = 1; m.mailboxes = [];
  (m.towns || []).forEach(function (t) { var s = spotNear(m, Math.floor(t.x + t.w / 2) + 3, Math.floor(t.y + t.h / 2) + 3, 9); if (!s) return; m.objs[s.y * m.w + s.x] = { k: 'mailbox', solid: 1, name: 'Mailbox' }; m.mailboxes.push({ town: t.id, x: s.x, y: s.y }); });
  return m;
};
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  if (o.k !== 'mailbox') return baseDraw.apply(this, arguments);
  var cx = x + 16, flag = G.p && G.p.mailSeen > 0;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 29, 8, 3, 0, 0, 7); g.fill();
  g.fillStyle = '#6b4a2c'; g.fillRect(x + 14, y + 12, 4, 17);
  g.fillStyle = '#2a5ab8'; g.beginPath(); g.moveTo(x + 6, y + 14); g.lineTo(x + 6, y + 4); g.quadraticCurveTo(cx, y - 4, x + 26, y + 4); g.lineTo(x + 26, y + 14); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 8, y + 3, 16, 2); g.fillStyle = '#1a3a7a'; g.fillRect(x + 10, y + 8, 12, 2);
  g.fillStyle = flag ? '#e8402a' : '#8a8a8a'; g.fillRect(x + 25, flag ? y - 2 : y + 6, 2, 8); g.fillRect(x + 25, flag ? y - 2 : y + 6, 5, 3);
};
var baseInteract = TR.interactObj;
TR.interactObj = function (o) { if (o && o.k === 'mailbox') { box.tab = 'in'; box.list = null; TR.ui.open('mail'); return; } return baseInteract.apply(this, arguments); };

/* ================= panels, buttons, map, achievements ================= */
(function () {
  var S = TR.soc; if (!S) return;
  var bp = S.panel; S.panel = function (c) { if (c === 'mail') return ['📬 Mailbox', mailHtml()]; return bp(c); };
  var ba = S.act; S.act = function (a, v, b) {
    if (a === 'petcmd') { var q = String(v).split(':'), e = TR.pets()[+q[0]]; if (e && MODES[q[1]]) PL.petCmd(e, q[1]); return 'r'; }
    if (a === 'petall') { PL.allPets(v); return 'r'; }
    if (a === 'fheal' || a === 'frez') { var r = TR.net && TR.net.remotes && TR.net.remotes[v]; if (r) { r.id = r.id || v; PL.helpFriend(r, a === 'frez' ? 'rez' : 'heal'); } return 'r'; }
    if (a === 'mltab') { box.tab = v === 'out' ? 'out' : 'in'; box.note = ''; return 'r'; }
    if (a === 'mlref') { box.list = null; box.err = ''; loadBox(); return 'r'; }
    if (a === 'mltake') { takeMail(+v); return 'r'; }
    if (a === 'mlatt') { var it = G.p.pack[+v]; if (it) { var j = box.att.indexOf(it); if (j >= 0) box.att.splice(j, 1); else if (box.att.length < 3) box.att.push(it); else msg('You can send up to 3 things in one letter.', 'info'); } return 'r'; }
    if (a === 'mlgold') { var g = +v; box.gold = g ? Math.min(G.p.gold - POST, box.gold + g) : 0; if (box.gold < 0) box.gold = 0; return 'r'; }
    if (a === 'mlsend') { sendMail(); return 'r'; }
    return ba(a, v, b);
  };
  var bm = S.mapMarks; S.mapMarks = function (m, label, leg) { bm(m, label, leg); if (m.kind !== 'world') return; if (G.p.mailSeen > 0) (m.mailboxes || []).forEach(function (q) { label(q.x + 0.5, q.y - 0.4, '📬', '#bfe8ff'); }); };
})();
// selects in the mail panel
document.addEventListener('change', function (ev) { var t = ev.target; if (!t || !t.dataset) return; if (t.dataset.act === 'mlto') box.to = t.value; else if (t.dataset.act === 'mlph') box.ph = Math.max(0, Math.min(MAIL_PHRASES.length - 1, +t.value || 0)); });
var ACH = TR.crafts && TR.crafts.ACH;
if (ACH) ACH.push(
  ['parry100', 'Shield Wall', 'Block 100 blows with a shield', function (p) { return (p.parried || 0) >= 100; }, 250],
  ['medic', 'Field Medic', 'Bandage friends 10 times', function (p) { return (p.healedFriends || 0) >= 10; }, 250],
  ['lifesaver', 'Lifesaver', 'Bring a fallen friend back', function (p) { return (p.revived || 0) >= 1; }, 300],
  ['penpal', 'Pen Pal', 'Send 5 letters', function (p) { return (p.mailSent || 0) >= 5; }, 150]
);
})();

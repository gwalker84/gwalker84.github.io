/* Crown & Banner: playing with friends (up to 4 players on one map).
   The host's device runs the world. Friends send what they do, and get a picture of the world every couple of seconds.
   Messages go through the same free Firebase Realtime Database as Thistlereach and Hollow Keep, under this game's own
   room names, and are deleted as soon as they are read. The link code is based on Hollow Keep's. */
(function () {
'use strict';
var CB = window.CB;
var N = CB.Net = { role: '', code: '', peer: null, conns: {}, me: null, roster: [] };
var VER = 3, MAXP = 4;

// ---------- the database link ----------
function dbURL() {
  var q = /[?&]fbhost=(localhost|127\.0\.0\.1):(\d{2,5})/.exec(location.search);
  if (q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return 'http://' + q[1] + ':' + q[2];
  var c = window.CB_FIREBASE, u = c && typeof c.databaseURL === 'string' ? c.databaseURL.trim().replace(/\/+$/, '') : '';
  return /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)$/i.test(u) ? u : '';
}
N.url = dbURL();
function Emitter() { this._h = {}; }
Emitter.prototype.on = function (k, f) { (this._h[k] = this._h[k] || []).push(f); return this; };
Emitter.prototype.emit = function (k) { var a = [].slice.call(arguments, 1), self = this; (this._h[k] || []).slice().forEach(function (f) { try { f.apply(self, a); } catch (e) { setTimeout(function () { throw e; }); } }); };
var seq = 0, lastT = 0;
function key() { var t = Date.now(); if (t === lastT) seq++; else { seq = 0; lastT = t; } return ('00000000' + t.toString(36)).slice(-9) + ('000' + seq.toString(36)).slice(-3) + Math.random().toString(36).slice(2, 6); }
function rid() { return 'cb' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6); }
var FRESH = 30000, FLUSH = 150, QUIET = 20000, BUDGET = 52000;

function Conn(peer, remote) { Emitter.call(this); this.peer = remote; this._p = peer; this.open = false; this.last = Date.now(); this.q = []; this.big = []; }
Conn.prototype = Object.create(Emitter.prototype);
Conn.prototype.send = function (d) { if (this.open) this.q.push(d); };
// a big message (the world picture) goes out in pieces; a newer picture replaces pieces not yet sent
Conn.prototype.sendBig = function (parts) { if (this.open) this.big = parts.slice(); };
Conn.prototype.close = function () { if (this.closed) return; this.closed = true; this.open = false; this._p._ctl(this.peer, 'x'); delete this._p.conns[this.peer]; this.emit('close'); };

function Peer(id) {
  Emitter.call(this);
  this.base = N.url; this.fixed = !!id; this.id = id || rid(); this.conns = {}; this.ctl = []; this.done = []; this.seen = {}; this.destroyed = false; this.fails = 0;
  var self = this; setTimeout(function () { self._start(); }, 0);
}
Peer.prototype = Object.create(Emitter.prototype);
Peer.prototype._req = function (method, path, body) {
  return fetch(this.base + path + '.json', { method: method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' })
    .then(function (r) { if (r.status === 401 || r.status === 403) { var e = new Error('denied'); e.denied = 1; throw e; } if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
};
Peer.prototype._fail = function (type) { if (!this.destroyed) this.emit('error', { type: type }); };
Peer.prototype._start = function () {
  var self = this;
  if (!this.base) { this._fail('no-db'); return; }
  var check = this.fixed ? this._req('GET', '/tr/peers/' + this.id) : Promise.resolve(null);
  check.then(function (v) {
    if (self.destroyed) return;
    if (v && typeof v.ts === 'number' && Math.abs(Date.now() - v.ts) < FRESH) { self._fail('unavailable-id'); return; }
    return self._req('PUT', '/tr/peers/' + self.id, { ts: { '.sv': 'timestamp' } }).then(function () { self._listen(); });
  }).catch(function (e) { self._fail(e && e.denied ? 'fb-rules' : 'network'); });
};
Peer.prototype._listen = function () {
  var self = this, opened = false;
  var es = this.es = new EventSource(this.base + '/tr/in/' + this.id + '.json');
  function got(ev) {
    var o; try { o = JSON.parse(ev.data); } catch (x) { return; }
    if (!o) return; if (!opened) { opened = true; self.emit('open', self.id); }
    var path = o.path || '/', data = o.data, items = [];
    if (path === '/') { if (data && typeof data === 'object') for (var k in data) items.push([k, data[k]]); }
    else { var k2 = path.split('/')[1]; if (k2 && data) items.push([k2, data]); }
    items.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (it) { if (!self.seen[it[0]]) { self.seen[it[0]] = 1; self.done.push(it[0]); self._got(it[1]); } });
  }
  es.addEventListener('put', got); es.addEventListener('patch', got);
  es.addEventListener('cancel', function () { self._fail('fb-rules'); });
  es.onopen = function () { if (!opened) setTimeout(function () { if (!opened && !self.destroyed) { opened = true; self.emit('open', self.id); } }, 1500); };
  es.onerror = function () { if (!opened && es.readyState === 2) self._fail('network'); };
  this.flushT = setInterval(function () { self._flush(); }, FLUSH);
  this.beatT = setInterval(function () { self._req('PATCH', '/tr/peers/' + self.id, { ts: { '.sv': 'timestamp' } }).catch(function () {}); self._quiet(); }, 8000);
};
Peer.prototype._got = function (m) {
  if (!m || typeof m.f !== 'string' || typeof m.k !== 'string') return;
  var c = this.conns[m.f];
  if (m.k === 'c') {
    if (c) { c.open = false; c.closed = true; delete this.conns[m.f]; }
    c = this.conns[m.f] = new Conn(this, m.f); c.open = true; this._ctl(m.f, 'a');
    this.emit('connection', c); var cc = c; setTimeout(function () { cc.emit('open'); }, 0); return;
  }
  if (!c) return; c.last = Date.now();
  if (m.k === 'a') { if (!c.open && !c.closed) { c.open = true; clearTimeout(c.wait); c.emit('open'); } return; }
  if (m.k === 'x') { if (!c.closed) { c.closed = true; c.open = false; delete this.conns[m.f]; c.emit('close'); } return; }
  if (m.k === 'd' && typeof m.m === 'string') { var l; try { l = JSON.parse(m.m); } catch (x) { return; } if (Array.isArray(l)) l.forEach(function (d) { c.emit('data', d); }); }
};
Peer.prototype._ctl = function (to, k) { this.ctl.push([to, k]); };
Peer.prototype._quiet = function () { var now = Date.now(), self = this; Object.keys(this.conns).forEach(function (k) { var c = self.conns[k]; if (c.open && now - c.last > QUIET) { c.open = false; c.closed = true; delete self.conns[k]; c.emit('close'); } }); };
Peer.prototype._flush = function () {
  if (this.destroyed || this.busy) return;
  var up = {}, n = 0, self = this, me = this.id;
  this.ctl.splice(0).forEach(function (c) { up['in/' + c[0] + '/' + key()] = { f: me, k: c[1] }; n++; });
  Object.keys(this.conns).forEach(function (k) {
    var c = self.conns[k]; if (!c.open) return;
    var list = [], size = 2;
    while (c.q.length) { var s1 = JSON.stringify(c.q[0]).length; if (list.length && size + s1 > BUDGET) break; list.push(c.q.shift()); size += s1 + 1; }
    while (c.big.length) { var s2 = c.big[0].d.length + 60; if (list.length && size + s2 > BUDGET) break; list.push(c.big.shift()); size += s2; }
    if (!list.length) return;
    up['in/' + k + '/' + key()] = { f: me, k: 'd', m: JSON.stringify(list) }; n++;
  });
  if (this.done.length > 0 && (n || this.done.length > 40)) { this.done.splice(0).forEach(function (k) { up['in/' + me + '/' + k] = null; }); n++; }
  if (!n) return;
  this.busy = true;
  this._req('PATCH', '/tr', up).then(function () { self.busy = false; self.fails = 0; }, function () { self.busy = false; if (++self.fails > 20) self.emit('disconnected'); });
};
Peer.prototype.connect = function (remote) {
  var self = this, c = this.conns[remote] = new Conn(this, remote);
  this._req('GET', '/tr/peers/' + remote).then(function (v) {
    if (self.destroyed || c.closed) return;
    if (!v || typeof v.ts !== 'number' || Math.abs(Date.now() - v.ts) > FRESH) { c.closed = true; delete self.conns[remote]; self._fail('peer-unavailable'); return; }
    self._ctl(remote, 'c');
    c.wait = setTimeout(function () { if (!c.open && !c.closed) { c.closed = true; delete self.conns[remote]; c.emit('close'); } }, 12000);
  }).catch(function (e) { self._fail(e && e.denied ? 'fb-rules' : 'network'); });
  return c;
};
Peer.prototype.destroy = function () {
  if (this.destroyed) return; var self = this;
  Object.keys(this.conns).forEach(function (k) { var c = self.conns[k]; if (c.open) self.ctl.push([k, 'x']); });
  this.conns = {};
  var up = {}; this.ctl.splice(0).forEach(function (c) { up['in/' + c[0] + '/' + key()] = { f: self.id, k: c[1] }; });
  up['in/' + this.id] = null; up['peers/' + this.id] = null;
  try { fetch(this.base + '/tr.json', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(up), keepalive: true }).catch(function () {}); } catch (x) {}
  this.destroyed = true; clearInterval(this.flushT); clearInterval(this.beatT); if (this.es) this.es.close();
};
N.check = function () {
  if (!N.url) return Promise.resolve('none');
  return fetch(N.url + '/tr/peers/check.json', { cache: 'no-store' }).then(function (r) { return r.status === 401 || r.status === 403 ? 'rules' : r.ok ? 'ok' : 'bad'; }, function () { return 'net'; });
};

// ---------- packing the world picture ----------
function b64(u8) { var s = '', C = 0x8000; for (var i = 0; i < u8.length; i += C) s += String.fromCharCode.apply(null, u8.subarray(i, i + C)); return btoa(s); }
function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
var canZip = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
function zip(str) {
  if (!canZip) return Promise.resolve({ z: 0, d: btoa(unescape(encodeURIComponent(str))) });
  var s = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Response(s).arrayBuffer().then(function (buf) { return { z: 1, d: b64(new Uint8Array(buf)) }; });
}
function unzip(z, d) {
  if (!z) return Promise.resolve(decodeURIComponent(escape(atob(d))));
  var s = new Blob([unb64(d)]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(s).text();
}
function chunks(id, z, d) { var out = [], size = 48000, n = Math.ceil(d.length / size) || 1; for (var i = 0; i < n; i++) out.push({ k: 'p', id: id, i: i, n: n, z: z, d: d.slice(i * size, (i + 1) * size) }); return out; }

// the trimmed world: computer nations keep only what a player's screens can show
function keepKeys(o, hs) { var r = {}; if (!o) return r; hs.forEach(function (h) { if (o[h] !== undefined) r[h] = o[h]; }); return r; }
function picture(forId, full) {
  var S = CB.S, hs = CB.humansOf();
  if (CB.packKnown) CB.packKnown();
  var o = { v: VER, day: S.day, speed: S.speed, paused: S.paused, sy: S.sy, diff: S.diff, hp: S.player, humans: hs, pv: S.pv, A: S.A, F: S.F || [], FQ: (S.FQ || []).filter(function (q) { return q.o === forId; }), battles: S.battles, sieges: S.sieges, wars: S.wars, sub: S.sub, coal: S.coal, queue: S.queue.filter(function (q) { return q.o === forId; }), TR: S.TR || [], L: S.L || [], EX: (S.EX || []).filter(function (e) { return e.o === forId; }), formed: S.formed || {}, flags: S.flags || {}, ren: S.ren || {}, cus: S.cus || {}, fog: S.fog || 0, nextId: S.nextId, ended: S.ended, mp: 1, mpY: S.mpY, startSize: S.startSize };
  if (S.fog && S.kn) { o.kn = {}; o.kn[forId] = S.kn[forId] || ''; }
  var N2 = {};
  if (full) {
    Object.keys(S.N).forEach(function (id) {
      var n = S.N[id]; if (hs.indexOf(id) >= 0) { N2[id] = n; return; }
      var c = {}; for (var k in n) c[k] = n[k];
      c.om = keepKeys(n.om, hs); c.ae = keepKeys(n.ae, hs); c.ir = keepKeys(n.ir, hs); c.truce = keepKeys(n.truce, hs); c.rejected = {}; c.env = []; c.caughtT = undefined;
      var cl = {}; Object.keys(n.claims || {}).forEach(function (p) { if (hs.indexOf(S.pv[p] && S.pv[p].o) >= 0) cl[p] = n.claims[p]; }); c.claims = cl;
      if (!n.alive) { N2[id] = { alive: 0, tech: n.tech, rel: n.rel, ruler: n.ruler, allies: [], rm: [], truce: {}, om: {}, ae: {}, ir: {}, claims: {}, env: [], cols: [], score: 0, gold: 0, mp: 0, pres: 0, stab: 0, we: 0, loans: 0, rp: [0, 0, 0], focus: 0 }; return; }
      N2[id] = c;
    });
    o.N = N2;
  } else { o.Nh = {}; hs.forEach(function (h) { o.Nh[h] = S.N[h]; }); }
  return o;
}

// ---------- host ----------
var CODE_CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode() { var s = ''; for (var i = 0; i < 5; i++) s += CODE_CH[Math.floor(Math.random() * CODE_CH.length)]; return s; }
function roomId(code) { return 'crownbanner-room-' + code; }
N.cleanCode = function (s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); };
N.errText = function (type) {
  return type === 'unavailable-id' ? 'That room code is in use.' :
    type === 'peer-unavailable' ? 'No room has that code. Check the code, and make sure the host still has the game open.' :
    type === 'fb-rules' ? 'The game server said no (F-RULES). Ask Mr. Walker to check the database rules.' :
    type === 'no-db' ? 'Playing with friends isn\'t set up yet.' :
    'Couldn\'t reach the game server (F-NET). Check the internet, or try Chrome instead of an app\'s built-in browser.';
};
// roster: [{ name, nat, peer (friend's link id, '' for the host), on }]
N.lobby = { start: 1300, fog: true, diff: 'normal', started: false };
N.onLobby = function () {};
N.host = function (name, onOpen, onErr, tries) {
  tries = tries || 0;
  var code = newCode(), p = new Peer(roomId(code));
  N.role = 'host'; N.code = code; N.peer = p; N.conns = {}; N.roster = [{ name: name, nat: null, peer: '', on: 1 }]; N.lobby.started = false;
  p.on('open', function () { onOpen(code); });
  p.on('error', function (e) { if (e.type === 'unavailable-id' && tries < 4) { p.destroy(); N.host(name, onOpen, onErr, tries + 1); return; } onErr(N.errText(e.type)); });
  p.on('connection', function (c) {
    c.on('data', function (d) { hostGot(c, d); });
    c.on('close', function () { var r = N.roster.find(function (x) { return x.peer === c.peer; }); delete N.conns[c.peer]; if (r) { r.on = 0; r.peer = ''; if (CB.UI) CB.UI.toast(r.name + ' left the game.', 'bad'); lobbyOut(); N.onLobby(); } });
  });
};
function lobbyOut() {
  var msg = { k: 'lobby', roster: N.roster.map(function (r) { return { name: r.name, nat: r.nat, on: r.on }; }), start: N.lobby.start, fog: N.lobby.fog, diff: N.lobby.diff, started: N.lobby.started };
  for (var k in N.conns) if (N.conns[k].full) N.conns[k].send(msg);
}
N.lobbyChanged = function () { lobbyOut(); N.onLobby(); };
function natTaken(nat, exceptName) { return N.roster.some(function (r) { return r.nat === nat && r.name !== exceptName; }); }
function hostGot(c, d) {
  if (!d || typeof d !== 'object') return;
  if (d.k === 'hi') {
    if (d.v !== VER) { c.send({ k: 'bye', why: 'old' }); return; }
    var name = String(d.name || 'Friend').replace(/[<>]/g, '').slice(0, 16) || 'Friend';
    var r = N.roster.find(function (x) { return x.name.toLowerCase() === name.toLowerCase(); });
    if (r && r.on && r.peer) { c.send({ k: 'bye', why: 'name' }); return; }
    if (!r) { if (N.roster.length >= MAXP) { c.send({ k: 'bye', why: 'full' }); return; } if (N.lobby.started) { c.send({ k: 'bye', why: 'started' }); return; } r = { name: name, nat: null, peer: '', on: 0 }; N.roster.push(r); }
    r.peer = c.peer; r.on = 1; c.full = true; c.name = r.name; N.conns[c.peer] = c;
    c.send({ k: 'welcome', name: r.name, code: N.code });
    if (CB.UI) { CB.UI.toast(r.name + ' joined.', 'good'); CB.UI.snd('good'); }
    N.lobbyChanged();
    if (N.lobby.started) sendPicture(c, true);
    return;
  }
  var who = N.roster.find(function (x) { return x.peer === c.peer; }); if (!who) return;
  if (d.k === 'pick' && !N.lobby.started) { if (d.nat === null || (CB.S.N[d.nat] && CB.S.N[d.nat].alive && !natTaken(d.nat, who.name))) who.nat = d.nat; N.lobbyChanged(); return; }
  if (!N.lobby.started || !who.nat) return;
  var me = who.nat;
  if (d.k === 'cmd') { var res = runCmd(me, d); if (res && (res.why || res.txt)) c.send({ k: 'res', why: res.why || '', txt: res.txt || '', ok: !!res.ok }); c.dirty = true; return; }
  if (d.k === 'clock') { if (typeof d.paused === 'boolean') CB.S.paused = d.paused; if (d.speed >= 1 && d.speed <= 5) CB.S.speed = d.speed | 0; if (CB.UI) { CB.UI.hud(); CB.UI.toast(who.name + (typeof d.paused === 'boolean' ? (d.paused ? ' paused the game.' : ' started the clock.') : ' changed the speed.'), 'info'); } N.clockChanged(); return; }
  if (d.k === 'evc') { var pe = pending[d.t]; if (pe && pe.to === me) { delete pending[d.t]; var txt = pe.kind === 'ev' ? CB.applyEvent(pe.ev, clampI(d.c, pe.ev.o.length), pe.ctx, me) : pe.kind === 'peace' ? (d.c === 0 && CB.S.wars.indexOf(pe.w) >= 0 ? (CB.makePeace(pe.w, pe.side, pe.terms), 'Peace was made.') : (CB.addOm(pe.from, me, -5), '')) : (d.c === 0 ? (CB.ally(pe.from, me), 'We are now allied with ' + CB.NS[pe.from].n + '.') : (CB.addOm(pe.from, me, -10), '')); if (txt) c.send({ k: 'res', txt: txt, ok: true }); } return; }
  if (d.k === 'chat' && typeof d.t === 'string') { var m = { k: 'chat', from: who.name, t: d.t.slice(0, 120) }; if (CB.UI) CB.UI.toast('💬 ' + m.from + ': ' + m.t, 'info'); for (var k in N.conns) if (N.conns[k] !== c) N.conns[k].send(m); }
}
function clampI(v, n) { v = v | 0; return v < 0 ? 0 : v >= n ? n - 1 : v; }
// commands a friend may send, and checks that they only touch their own nation
function armyOf(me, id) { var a = CB.armyById(id); return a && a.o === me ? a : null; }
function fleetOf(me, id) { var f = CB.fleetById ? CB.fleetById(id) : null; return f && f.o === me ? f : null; }
function warOfId(id) { return CB.S.wars.find(function (w) { return w.id === id; }) || null; }
function prov(p) { p = p | 0; return p >= 0 && p < CB.P.length ? p : -1; }
function nat(id) { return typeof id === 'string' && CB.S.N[id] ? id : null; }
var CMDS = {
  moveArmy: function (me, a) { var x = armyOf(me, a[0]); return x ? { ok: CB.moveArmy(x, prov(a[1])) } : null; },
  marchTogether: function (me, a) { var l = (a[0] || []).map(function (i) { return armyOf(me, i); }).filter(Boolean); return l.length ? CB.marchTogether(l, prov(a[1])) : null; },
  stopArmy: function (me, a) { var x = armyOf(me, a[0]); return x && CB.stopArmy(x); },
  setAuto: function (me, a) { var x = armyOf(me, a[0]); return x && CB.setAuto(x, !!a[1]); },
  setAllAuto: function (me, a) { return CB.setAllAuto(me, !!a[1]); },
  setFocus: function (me, a) { return CB.setFocus(me, clampI(a[1], 3)); },
  joinArmies: function (me, a) { var x = armyOf(me, a[0]); return x && CB.joinArmies(x, (a[1] || []).map(function (i) { return armyOf(me, i); }).filter(Boolean)); },
  joinStacks: function (me) { return CB.joinStacks(me); },
  splitArmy: function (me, a) { var x = armyOf(me, a[0]); return x && CB.splitArmy(x); },
  disband: function (me, a) { var x = armyOf(me, a[0]); return x && CB.disband(x); },
  dismissMercs: function (me, a) { var x = armyOf(me, a[0]); if (x) CB.dismissMercs(x); return { ok: true }; },
  recruitMany: function (me, a) { var r = CB.recruitMany(me, prov(a[1]), a[2] === 'c' || a[2] === 'a' ? a[2] : 'i', clampI(a[3], 11)); return r.ok ? { ok: true, txt: 'Training ' + r.n + ' regiments in ' + CB.P[prov(a[1])].n + '.' } : r; },
  recruit: function (me, a) { return CB.recruit(me, prov(a[1]), a[2] === 'c' || a[2] === 'a' ? a[2] : 'i'); },
  build: function (me, a) { return CB.build(me, prov(a[1]), String(a[2])); },
  invest: function (me, a) { return CB.invest(me, prov(a[1])); },
  raiseStab: function (me) { return CB.raiseStab(me); },
  takeLoan: function (me) { return CB.takeLoan(me); },
  repayLoan: function (me) { return CB.repayLoan(me); },
  colonize: function (me, a) { return CB.colonize(me, prov(a[1])); },
  startEnvoy: function (me, a) { return CB.startEnvoy(me, String(a[1]), nat(a[2]), a[3] === undefined ? undefined : prov(a[3])); },
  stopEnvoy: function (me, a) { return CB.stopEnvoy(me, a[1] | 0); },
  sendGift: function (me, a) { return CB.sendGift(me, nat(a[1]), Math.max(0, a[2] | 0)); },
  offerAlliance: function (me, a) { var r = CB.offerAlliance(me, nat(a[1])); return r.ok ? (r.pending ? { ok: true, txt: 'Our offer was sent.' } : { ok: true, txt: CB.NS[a[1]].n + ' is now our ally!' }) : r; },
  breakAlliance: function (me, a) { CB.breakAlliance(me, nat(a[1])); return { ok: true }; },
  royalMarriage: function (me, a) { var r = CB.royalMarriage(me, nat(a[1])); return r.ok ? { ok: true, txt: 'Our royal families are now joined by marriage.' } : r; },
  offerVassal: function (me, a) { var r = CB.offerVassal(me, nat(a[1])); return r.ok ? { ok: true, txt: CB.NS[a[1]].n + ' is now our vassal.' } : r; },
  declareWar: function (me, a) { var w = CB.declareWar(me, nat(a[1])); return w ? { ok: true } : { ok: false, why: 'We could not declare that war.' }; },
  declareHolyWar: function (me, a) { var w = CB.declareHolyWar(me, nat(a[1])); return w ? { ok: true } : { ok: false, why: 'We could not call that holy war.' }; },
  joinHolyWar: function (me, a) { var w = warOfId(a[1]); return w ? CB.joinHolyWar(me, w) : null; },
  leaveWar: function (me, a) { var w = warOfId(a[1]); if (w) CB.leaveWar(me, w); return { ok: true }; },
  proposePeace: function (me, a) { var w = warOfId(a[1]); return w ? CB.proposePeace(me, w, a[2] === 'A' ? 'A' : 'D', cleanTerms(a[3]), !!a[4]) : null; },
  educateHeir: function (me) { return CB.educateHeir(me); },
  hireLeader: function (me, a) { var r = CB.hireLeader(me, a[1] === 'a' ? 'a' : 'g'); return r.ok ? { ok: true, txt: r.l.n + ' (skill ' + r.l.sk + ') joined us.' } : r; },
  assignLeader: function (me, a) { var l = CB.leaderById(a[0]); return l && l.o === me ? CB.assignLeader(a[0], a[1]) : null; },
  hireMercs: function (me, a) { var r = CB.hireMercs(me, clampI(a[1], 3)); return r.ok ? { ok: true, txt: r.txt } : r; },
  startSpy: function (me, a) { return CB.startSpy(me, nat(a[1])); },
  stopSpy: function (me) { CB.stopSpy(me); return { ok: true }; },
  spyAct: function (me, a) { var r = CB.spyAct(me, String(a[1])); return r.ok ? { ok: !r.caught, txt: '🕵️ ' + r.txt } : r; },
  startRoute: function (me, a) { var r = CB.startRoute(me, prov(a[1])); return r.ok ? { ok: true, txt: 'A new trade route earns +' + r.v.toFixed(1) + ' gold a month.' } : r; },
  endRoute: function (me, a) { CB.endRoute(me, prov(a[1])); return { ok: true }; },
  convertFaith: function (me, a) { return CB.convertFaith(me, String(a[1])); },
  formNation: function (me, a) { return CB.formNation(me, String(a[1])); },
  sendExplorer: function (me, a) { var r = CB.sendExplorer(me, prov(a[1])); return r.ok ? { ok: true, txt: 'Our explorers set out.' } : r; },
  buildShips: function (me, a) { var r = CB.buildShips(me, prov(a[1]), a[2] === 'w' ? 'w' : 'l', clampI(a[3], 11)); return r.ok ? { ok: true, txt: 'Building ' + r.n + ' ships.' } : r; },
  buildShip: function (me, a) { return CB.buildShip(me, prov(a[1]), a[2] === 'w' ? 'w' : 'l'); },
  moveFleet: function (me, a) { var f = fleetOf(me, a[0]); return f ? { ok: CB.moveFleet(f, prov(a[1])) } : null; },
  stopFleet: function (me, a) { var f = fleetOf(me, a[0]); return f && CB.stopFleet(f); },
  fleetHome: function (me, a) { var f = fleetOf(me, a[0]); return f ? { ok: CB.fleetHome(f) } : null; },
  splitFleet: function (me, a) { var f = fleetOf(me, a[0]); if (f) CB.splitFleet(f); return { ok: true }; },
  mergeFleets: function (me, a) { var f = fleetOf(me, a[0]); if (f) CB.mergeFleets(f, (a[1] || []).map(function (i) { return fleetOf(me, i); }).filter(Boolean)); return { ok: true }; },
  scrapFleet: function (me, a) { var f = fleetOf(me, a[0]); if (f) CB.scrapFleet(f); return { ok: true }; }
};
function cleanTerms(t) { t = t || {}; return { white: !!t.white, provs: (t.provs || []).map(prov).filter(function (p) { return p >= 0; }).slice(0, 60), gold: Math.max(0, Math.min(5000, t.gold | 0)), vassal: !!t.vassal }; }
function runCmd(me, d) {
  var f = CMDS[d.f]; if (!f || !Array.isArray(d.a)) return null;
  // the nation a command names must be the sender's own
  if (typeof d.a[0] === 'string' && CB.S.N[d.a[0]] && d.a[0] !== me) return { ok: false, why: 'That is not your nation.' };
  try { return f(me, d.a) || null; } catch (e) { if (window.console) console.error(e); return { ok: false, why: 'That did not work.' }; }
}
// pictures: a full one now and then, a lighter one (no computer nations) in between
var picT = 0, picN = 0, picId = 0;
function sendPicture(c, full) {
  var r = N.roster.find(function (x) { return x.peer === c.peer; }); if (!r || !r.nat) return;
  var o = picture(r.nat, full || c.needFull);
  c.needFull = false;
  var msgs = (CB.S.msgs || []).filter(function (m) { return m.o === r.nat && m.d >= (c.msgDay || 0); });
  o.msgs = msgs; c.msgDay = CB.S.day + 1;
  var id = ++picId;
  zip(JSON.stringify(o)).then(function (z) { c.sendBig(chunks(id, z.z, z.d)); });
}
N.tickHost = function () {
  if (N.role !== 'host' || !N.lobby.started) return;
  var now = performance.now(); if (now - picT < 2000) return; picT = now; picN++;
  for (var k in N.conns) { var c = N.conns[k]; if (c.full) sendPicture(c, picN % 6 === 0); }
};
N.clockChanged = function () { if (N.role !== 'host') return; var m = { k: 'clock', paused: CB.S.paused, speed: CB.S.speed }; for (var k in N.conns) if (N.conns[k].full) N.conns[k].send(m); };
// events, peace offers and alliance asks for a friend: they choose on their screen, the host applies it
var pending = {}, pendN = 0;
function toPeer(nat) { var r = N.roster.find(function (x) { return x.nat === nat && x.on; }); return r && N.conns[r.peer]; }
N.forwardEvent = function (id, ev, text, ctx) { var c = toPeer(id); if (!c) { CB.applyEvent(ev, 0, ctx, id); return; } var t = 'e' + (++pendN); pending[t] = { kind: 'ev', to: id, ev: ev, ctx: ctx, at: Date.now() }; c.send({ k: 'ev', t: t, title: ev.t, e: ev.e, text: text, o: ev.o.map(function (x) { return x.t; }) }); };
N.forwardPeace = function (to, w, side, terms, from, concession) { var c = toPeer(to); if (!c) return; var t = 'e' + (++pendN); pending[t] = { kind: 'peace', to: to, w: w, side: side, terms: terms, from: from, at: Date.now() }; c.send({ k: 'peace', t: t, w: w.id, side: side, terms: terms, from: from, conc: !!concession }); };
N.forwardAsk = function (to, kind, from) { var c = toPeer(to); if (!c) return; var t = 'e' + (++pendN); pending[t] = { kind: 'ask', to: to, from: from, at: Date.now() }; c.send({ k: 'ask', t: t, kind: kind, from: from }); };
// a friend who does not answer within two minutes gets the first choice
setInterval(function () { var now = Date.now(); Object.keys(pending).forEach(function (t) { var p = pending[t]; if (now - p.at > 120000) { delete pending[t]; if (p.kind === 'ev' && CB.S) CB.applyEvent(p.ev, 0, p.ctx, p.to); } }); }, 5000);
N.startGame = function () {
  var hostR = N.roster[0]; if (!hostR.nat) return 'Pick your own nation first.';
  var hs = N.roster.filter(function (r) { return r.nat; }).map(function (r) { return r.nat; });
  N.lobby.started = true;
  CB.UI.startGame(hostR.nat, { humans: hs, start: N.lobby.start, fog: N.lobby.fog, mp: 1, diff: N.lobby.diff });
  N.roster.forEach(function (r) { if (!r.nat) r.on = r.on; });
  N.lobbyChanged();
  for (var k in N.conns) { var c = N.conns[k]; if (c.full) { c.msgDay = 0; sendPicture(c, true); } }
  return '';
};

// ---------- friend ----------
N.join = function (code, name, onWelcome, onErr) {
  code = N.cleanCode(code);
  if (code.length !== 5) { onErr('Room codes have 5 letters and numbers.'); return; }
  var p = new Peer(), done = false;
  N.role = 'guest'; N.code = code; N.peer = p; N.myName = name;
  var fail = setTimeout(function () { if (!done) { done = true; onErr('The room didn\'t answer. Check the code, and make sure the host still has the game open.'); N.leave(); } }, 20000);
  p.on('error', function (e) { if (!done) { done = true; clearTimeout(fail); onErr(N.errText(e.type)); N.leave(); } });
  p.on('open', function () {
    var c = N.hostC = p.connect(roomId(code));
    c.on('open', function () { c.send({ k: 'hi', v: VER, name: name }); });
    c.on('data', function (d) {
      if (!d || typeof d !== 'object') return;
      if (d.k === 'welcome' && !done) { done = true; clearTimeout(fail); N.myName = d.name; onWelcome(d); return; }
      if (d.k === 'bye') {
        var txt = d.why === 'full' ? 'That room is full (4 players).' : d.why === 'old' ? 'Your game is a different version. Reload the page and try again.' : d.why === 'name' ? 'Someone in that room already uses that name. Pick another.' : d.why === 'started' ? 'That game has already started.' : 'The host left, so the game ended.';
        if (!done) { done = true; clearTimeout(fail); onErr(txt); } else if (N.onLost) N.onLost(txt);
        N.leave(); return;
      }
      guestGot(d);
    });
    c.on('close', function () { if (done && N.role === 'guest') { if (N.onLost) N.onLost('The host left, so the game ended.'); } else if (!done) { done = true; clearTimeout(fail); onErr('The room didn\'t answer.'); } N.leave(); });
  });
  p.on('disconnected', function () { if (N.role === 'guest' && N.onLost) N.onLost('Lost the connection to the host.'); N.leave(); });
};
N.send = function (d) { if (N.role === 'guest' && N.hostC) N.hostC.send(d); };
N.pick = function (nat) { N.send({ k: 'pick', nat: nat }); };
N.cmdClock = function (o) { var d = { k: 'clock' }; for (var k in o) d[k] = o[k]; N.send(d); };
N.chat = function (t) { if (N.role === 'guest') N.send({ k: 'chat', t: t }); else if (N.role === 'host') { var m = { k: 'chat', from: N.roster[0].name, t: t }; for (var k in N.conns) N.conns[k].send(m); } };
var parts = {}, lastApplied = 0;
function guestGot(d) {
  if (d.k === 'lobby') { N.roster = d.roster; N.lobby.start = d.start; N.lobby.fog = d.fog; N.lobby.diff = d.diff; N.lobby.started = d.started; var mine = d.roster.find(function (r) { return r.name === N.myName; }); N.me = mine ? mine.nat : null; N.onLobby(); return; }
  if (d.k === 'p') {
    var P2 = parts[d.id] = parts[d.id] || { n: d.n, got: 0, d: [], z: d.z };
    if (P2.d[d.i] === undefined) { P2.d[d.i] = d.d; P2.got++; }
    Object.keys(parts).forEach(function (k) { if (+k < d.id - 3) delete parts[k]; });
    if (P2.got === P2.n) { var id = d.id; delete parts[id]; unzip(P2.z, P2.d.join('')).then(function (txt) { if (id < lastApplied) return; lastApplied = id; applyPicture(JSON.parse(txt)); }).catch(function (e) { if (window.console) console.error(e); }); }
    return;
  }
  if (d.k === 'res') { if (CB.UI && (d.why || d.txt)) CB.UI.toast(d.why || d.txt, d.ok ? 'good' : 'info'); return; }
  if (d.k === 'clock') { if (CB.S) { CB.S.paused = d.paused; CB.S.speed = d.speed; CB.UI.hud(); } return; }
  if (d.k === 'chat') { CB.UI.toast('💬 ' + d.from + ': ' + d.t, 'info'); return; }
  if (d.k === 'ev') { var ev = { t: d.title, e: d.e, o: d.o.map(function (t) { return { t: t }; }), remote: function (k) { N.send({ k: 'evc', t: d.t, c: k }); return ''; } }; CB.UI.showEvent(ev, d.text, {}); return; }
  if (d.k === 'peace') { showRemotePeace(d); return; }
  if (d.k === 'ask') { showRemoteAsk(d); return; }
}
function showRemotePeace(d) {
  var S = CB.S, w = S.wars.find(function (x) { return x.id === d.w; }); if (!w) return;
  var me = N.me, meWins = (d.side === 'A' ? w.A : w.D).indexOf(me) >= 0, esc = CB.UI.esc, t = d.terms;
  var tt = t.white ? 'No one gives anything up.' : [(t.provs || []).length ? 'Provinces: ' + t.provs.map(function (p) { return CB.P[p].n; }).join(', ') : '', t.gold ? 'Gold: ' + t.gold : '', t.vassal ? 'Become a vassal' : ''].filter(Boolean).join('. ');
  CB.UI.modal('<h2>🕊️ ' + esc(CB.NS[d.from].n) + ' wants peace</h2><p>' + (t.white ? 'They offer a white peace: the war ends and nothing changes.' : meWins ? 'They offer to give us: <b>' + esc(tt) + '</b>.' : 'They demand: <b>' + esc(tt) + '</b>.') + '</p><div class="opts"><button type="button" class="gold" id="mYes">Accept peace</button><button type="button" id="mNo">Refuse and keep fighting</button></div>');
  document.getElementById('mYes').onclick = function () { CB.UI.closeModal(); N.send({ k: 'evc', t: d.t, c: 0 }); };
  document.getElementById('mNo').onclick = function () { CB.UI.closeModal(); N.send({ k: 'evc', t: d.t, c: 1 }); };
}
function showRemoteAsk(d) {
  var esc = CB.UI.esc;
  CB.UI.modal('<h2>🤝 ' + esc(CB.NS[d.from].n) + ' asks for an alliance</h2><p>Allies join each other\'s defensive wars and can be called into your wars.</p><div class="opts"><button type="button" class="gold" id="mYes">Accept the alliance</button><button type="button" id="mNo">Decline politely</button></div>');
  document.getElementById('mYes').onclick = function () { CB.UI.closeModal(); N.send({ k: 'evc', t: d.t, c: 0 }); };
  document.getElementById('mNo').onclick = function () { CB.UI.closeModal(); N.send({ k: 'evc', t: d.t, c: 1 }); };
}
var firstPic = true;
function applyPicture(o) {
  var S = CB.S, oldOwn = S && S.pv ? S.pv.map(function (p) { return p.o + '/' + p.c; }).join() : '';
  var keepN = S && S.N ? S.N : null, keepMsgs = S && S.msgs && !firstPic ? S.msgs : [];
  var st = { v: 1, sy: o.sy, day: o.day, player: N.me, humans: o.humans, diff: o.diff, speed: o.speed, paused: o.paused, pv: o.pv, A: o.A, F: o.F, FQ: o.FQ, battles: o.battles, sieges: o.sieges, wars: o.wars, sub: o.sub, coal: o.coal, queue: o.queue, TR: o.TR, L: o.L, EX: o.EX, formed: o.formed, flags: o.flags, ren: o.ren, cus: o.cus, fog: o.fog, kn: o.kn, nextId: o.nextId, ended: o.ended, mp: 1, mpY: o.mpY, startSize: o.startSize, seen: {}, msgs: keepMsgs, rebN: 0 };
  if (o.N) st.N = o.N; else if (keepN) { st.N = keepN; Object.keys(o.Nh || {}).forEach(function (h) { st.N[h] = o.Nh[h]; }); } else return;
  CB.adopt(st);
  (o.msgs || []).forEach(function (m) { st.msgs.push(m); if (CB.onMsg) CB.onMsg(m); });
  if (st.msgs.length > 120) st.msgs.splice(0, st.msgs.length - 120);
  var own = st.pv.map(function (p) { return p.o + '/' + p.c; }).join();
  if (firstPic) { firstPic = false; if (N.onStart) N.onStart(); }
  if (own !== oldOwn) CB.R.mapChanged(); else CB.R.dirty = true;
  CB.UI.hud(); CB.UI.refreshPanel(true);
}
// on a friend's device, actions go to the host; quick ones also show at once
var QUICK = { moveArmy: 1, stopArmy: 1, setAuto: 1, setAllAuto: 1, setFocus: 1, joinArmies: 1, joinStacks: 1, splitArmy: 1, disband: 1, moveFleet: 1, stopFleet: 1, assignLeader: 1, endRoute: 1, stopSpy: 1, stopEnvoy: 1, mergeFleets: 1, splitFleet: 1, fleetHome: 1, scrapFleet: 1, marchTogether: 1, dismissMercs: 1 };
function wire(v) {
  if (v && typeof v === 'object') {
    if (Array.isArray(v)) return v.map(wire);
    if (v.regs) return v.id; if (v.ships) return v.id; if (v.la && v.ld && v.A) return v.id;
    return JSON.parse(JSON.stringify(v));
  }
  return v;
}
var real = {}, depth = 0;
function proxy(name) {
  real[name] = CB[name];
  CB[name] = function () {
    var args = [].slice.call(arguments);
    if (N.role !== 'guest' || depth > 0) return real[name].apply(CB, args);
    var a = args.map(wire);
    // functions that take a nation first: the friend's own nation goes first, as the host expects
    N.send({ k: 'cmd', f: name, a: a });
    if (QUICK[name]) { depth++; try { return real[name].apply(CB, args); } catch (e) { return { ok: true }; } finally { depth--; } }
    return { ok: false, pending: true };
  };
}
Object.keys(CMDS).forEach(function (k) { if (typeof CB[k] === 'function') proxy(k); });
N.wrapLate = function () { Object.keys(CMDS).forEach(function (k) { if (typeof CB[k] === 'function' && !real[k]) proxy(k); }); };
N.leave = function () {
  if (N.role === 'host') { for (var k in N.conns) N.conns[k].send({ k: 'bye', why: 'end' }); }
  var p = N.peer, wasHost = N.role === 'host'; N.peer = null; N.role = ''; N.conns = {}; N.hostC = null; N.roster = []; N.lobby.started = false; N.me = null; firstPic = true; lastApplied = 0; parts = {};
  if (p) { if (wasHost) try { p._flush(); } catch (e) {} setTimeout(function () { p.destroy(); }, wasHost ? 400 : 0); }
};
addEventListener('pagehide', function () { if (N.peer) { if (N.role === 'host') for (var k in N.conns) N.conns[k].send({ k: 'bye', why: 'end' }); try { N.peer._flush(); } catch (e) {} N.peer.destroy(); } });
})();

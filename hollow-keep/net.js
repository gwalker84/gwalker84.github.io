/* Hollow Keep: playing with friends. The host's device runs the game; friends send what they do and get
   a picture of the game several times a second. Messages go through the same free Firebase Realtime Database
   as Thistlereach (only small messages, deleted as soon as they are read). Based on Thistlereach's fbnet.js. */
(function () {
'use strict';
var HK = window.HK;

/* ---------- the database link (a small copy of the part of PeerJS the game needs) ---------- */
function dbURL() {
  var q = /[?&]fbhost=(localhost|127\.0\.0\.1):(\d{2,5})/.exec(location.search);
  if (q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return 'http://' + q[1] + ':' + q[2];
  var c = window.HK_FIREBASE, u = c && typeof c.databaseURL === 'string' ? c.databaseURL.trim().replace(/\/+$/, '') : '';
  return /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)$/i.test(u) ? u : '';
}
HK.fbURL = dbURL();
function Emitter() { this._h = {}; }
Emitter.prototype.on = function (k, f) { (this._h[k] = this._h[k] || []).push(f); return this; };
Emitter.prototype.emit = function (k) { var a = [].slice.call(arguments, 1), self = this; (this._h[k] || []).slice().forEach(function (f) { try { f.apply(self, a); } catch (e) { setTimeout(function () { throw e; }); } }); };
var seq = 0, lastT = 0;
function key() { var t = Date.now(); if (t === lastT) seq++; else { seq = 0; lastT = t; } return ('00000000' + t.toString(36)).slice(-9) + ('000' + seq.toString(36)).slice(-3) + Math.random().toString(36).slice(2, 6); }
function rid() { return 'hk' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6); }
var FRESH = 30000, FLUSH = 140, QUIET = 15000;

function Conn(peer, remote) { Emitter.call(this); this.peer = remote; this._p = peer; this.open = false; this.last = Date.now(); this.q = []; this.slot = {}; }
Conn.prototype = Object.create(Emitter.prototype);
Conn.prototype.send = function (d) { if (this.open) this.q.push(d); };
/* keep only the newest message of a kind (like the game picture), so a slow link never piles them up */
Conn.prototype.sendLatest = function (k, d, merge) { if (!this.open) return; var old = this.slot[k]; if (old && merge) merge(old, d); this.slot[k] = d; };
Conn.prototype.close = function () { if (this.closed) return; this.closed = true; this.open = false; this._p._ctl(this.peer, 'x'); delete this._p.conns[this.peer]; this.emit('close'); };

function Peer(id) {
  Emitter.call(this);
  this.base = HK.fbURL; this.fixed = !!id; this.id = id || rid(); this.conns = {}; this.ctl = []; this.done = []; this.seen = {}; this.destroyed = false;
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
    var list = c.q.splice(0); for (var s in c.slot) list.push(c.slot[s]); c.slot = {};
    if (!list.length) return;
    var m = JSON.stringify(list);
    if (m.length > 59000) { /* too big for one message: drop the fx of game pictures and try again */
      list.forEach(function (d) { if (d && d.fx) d.fx = []; }); m = JSON.stringify(list); if (m.length > 59000) return;
    }
    up['in/' + k + '/' + key()] = { f: me, k: 'd', m: m }; n++;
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
HK.Peer = Peer;
HK.fbCheck = function () {
  if (!HK.fbURL) return Promise.resolve('none');
  return fetch(HK.fbURL + '/tr/peers/check.json', { cache: 'no-store' }).then(function (r) { return r.status === 401 || r.status === 403 ? 'rules' : r.ok ? 'ok' : 'bad'; }, function () { return 'net'; });
};

/* ---------- rooms ---------- */
var N = HK.net = { peer: null, conns: {}, role: '', code: '' };
var CODE_CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode() { var s = ''; for (var i = 0; i < 5; i++) s += CODE_CH[Math.floor(Math.random() * CODE_CH.length)]; return s; }
function roomId(code) { return 'hollowkeep-room-' + code; }
N.cleanCode = function (s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); };
var M_IDX = Object.keys(HK.M), D_IDX = Object.keys(HK.D), B_IDX = Object.keys(HK.B);
function r1(v) { return Math.round(v * 20) / 20; }
N.errText = function (type) {
  return type === 'unavailable-id' ? 'That room code is in use.' :
    type === 'peer-unavailable' ? 'No room has that code. Check the code, and make sure the host still has the game open.' :
    type === 'fb-rules' ? 'The game server said no (F-RULES). Ask Mr. Walker to check the database rules.' :
    type === 'no-db' ? 'Playing with friends isn\'t set up yet.' :
    'Couldn\'t reach the game server (F-NET). Check the internet, or try Chrome instead of an app\'s built-in browser.';
};

/* host: open a room around the game that is already running */
N.host = function (onOpen, onErr, tries) {
  tries = tries || 0;
  var code = newCode(), p = new Peer(roomId(code));
  N.role = 'host'; N.code = code; N.peer = p; N.conns = {};
  p.on('open', function () { onOpen(code); });
  p.on('error', function (e) {
    if (e.type === 'unavailable-id' && tries < 4) { p.destroy(); N.host(onOpen, onErr, tries + 1); return; }
    onErr(N.errText(e.type));
  });
  p.on('connection', function (c) {
    c.on('data', function (d) { hostGot(c, d); });
    c.on('close', function () { var pid = c.pid; delete N.conns[c.peer]; if (pid && HK.G.S && HK.G.S.h[pid]) { var nm = HK.G.S.h[pid].name; delete HK.G.S.h[pid]; HK.ui.toast(nm + ' left the game.'); broadcast({ k: 'say', from: nm, txt: 'left the game' }); } HK.ui.players(); });
  });
};
function hostGot(c, d) {
  var S = HK.G.S; if (!S || !d || typeof d !== 'object') return;
  if (d.k === 'hi') {
    if (d.v !== HK.VER) { c.send({ k: 'bye', why: 'old' }); return; }
    var n = 0; for (var k in S.h) n++;
    if (n >= HK.MAX_PLAYERS) { c.send({ k: 'bye', why: 'full' }); return; }
    var name = HK.NAMES.indexOf(d.name) >= 0 ? d.name : 'Friend';
    var used = {}; for (k in S.h) used[S.h[k].col] = 1;
    var col = HK.COLORS.filter(function (x) { return !used[x]; })[0] || HK.COLORS[1];
    var pid = 'p' + Math.random().toString(36).slice(2, 8);
    c.pid = pid; N.conns[c.peer] = c;
    HK.addHero(S, pid, d.cls, name, col);
    c.send({ k: 'welcome', pid: pid, map: S.mapId, diff: S.diff, code: N.code });
    c.full = true;
    HK.ui.toast(name + ' joined the game.'); HK.sfx.play('join');
    broadcast({ k: 'say', from: name, txt: 'joined the game' }, c);
    HK.ui.players();
    return;
  }
  var h = c.pid && S.h[c.pid]; if (!h) return;
  if (d.k === 'in') {
    if (!h.dead && typeof d.x === 'number' && typeof d.y === 'number' && isFinite(d.x) && isFinite(d.y) && d.tp === h.tp) {
      h.x = Math.max(0.3, Math.min(HK.W - 0.3, d.x)); h.y = Math.max(0.3, Math.min(HK.H - 0.3, d.y)); h.face = d.f < 0 ? -1 : 1; h.walk = d.w || 0;
    }
  } else if (d.k === 'act' && d.a && typeof d.a === 'object') {
    if (d.a.a === 'night' || d.a.a === 'endless') { c.send({ k: 'msg', txt: 'Only the host can start the night.' }); return; }
    var why = HK.act(S, c.pid, d.a);
    if (why) c.send({ k: 'msg', txt: why });
  } else if (d.k === 'say' && typeof d.i === 'number' && HK.PHRASES[d.i]) {
    var m = { k: 'say', from: h.name, col: h.col, txt: HK.PHRASES[d.i] };
    HK.ui.say(m); broadcast(m, c); /* sender shows its own */
  }
}
function broadcast(m, except) { for (var k in N.conns) { var c = N.conns[k]; if (c !== except && c.full) c.send(m); } }
N.broadcast = broadcast;

/* the game picture the host sends */
var lastB = 0, bTick = 0;
N.snapshot = function (S, fxList) {
  var o = { k: 's', ph: S.ph, tm: Math.round(S.timer * 10) / 10, w: S.wave, g: S.gold, kh: Math.round(S.keep.hp), km: S.keep.max, end: S.endless ? 1 : 0, wf: S.keep.flash > 0 ? 1 : 0 };
  o.m = S.m.map(function (m) { return [m.id, M_IDX.indexOf(m.t), r1(m.x), r1(m.y), Math.max(1, Math.round(100 * m.hp / m.max)), (m.slow ? 1 : 0) | (m.stun > 0 ? 2 : 0) | (m.flash > 0 ? 4 : 0) | (m.atk ? 8 : 0)]; });
  var hs = []; for (var k in S.h) { var h = S.h[k]; hs.push([h.id, h.cls, r1(h.x), r1(h.y), Math.round(h.hp), h.max, h.dead ? Math.ceil(h.respawn) || 1 : 0, h.col, h.name, Math.ceil(h.ab), h.tp, h.face, h.swing ? 1 : 0, h.fixing ? 1 : 0]); }
  o.h = hs;
  o.d = S.d.map(function (d) { return [d.id, D_IDX.indexOf(d.k), r1(d.x), r1(d.y), Math.round(100 * d.hp / d.max), d.face || 1, d.swing ? 1 : 0, d.bid]; });
  bTick++;
  if (S.bv !== lastB || bTick % 3 === 0) {
    lastB = S.bv; var bs = [];
    for (k in S.b) { var b = S.b[k]; bs.push([b.id, B_IDX.indexOf(b.t), b.x, b.y, b.lv, Math.round(b.hp), b.max, b.spent, b.aim ? Math.round(b.aim * 100) / 100 : 0, b.flash > 0 ? 1 : 0]); }
    o.b = bs;
  }
  o.fx = fxList;
  return o;
};
function mergeSnap(old, nw) { if (old.fx && old.fx.length) nw.fx = old.fx.concat(nw.fx || []).slice(-160); if (old.b && !nw.b) nw.b = old.b; }
N.sendSnapshots = function (S, fxList) {
  var any = false; for (var k in N.conns) if (N.conns[k].full) { any = true; break; }
  if (!any) return;
  var snap = N.snapshot(S, fxList);
  for (k in N.conns) { var c = N.conns[k]; if (c.full) c.sendLatest('s', JSON.parse(JSON.stringify(snap)), mergeSnap); }
};

/* friend: join a room */
N.join = function (code, cls, name, onWelcome, onErr) {
  code = N.cleanCode(code);
  if (code.length !== 5) { onErr('Room codes have 5 letters and numbers.'); return; }
  var p = new Peer(), done = false;
  N.role = 'client'; N.code = code; N.peer = p;
  var fail = setTimeout(function () { if (!done) { done = true; onErr('The room didn\'t answer. Check the code, and make sure the host still has the game open.'); N.leave(); } }, 20000);
  p.on('error', function (e) { if (!done) { done = true; clearTimeout(fail); onErr(N.errText(e.type)); N.leave(); } });
  p.on('open', function () {
    var c = N.host_c = p.connect(roomId(code));
    c.on('open', function () { c.send({ k: 'hi', v: HK.VER, cls: cls, name: name }); });
    c.on('data', function (d) {
      if (!d || typeof d !== 'object') return;
      if (d.k === 'welcome' && !done) { done = true; clearTimeout(fail); onWelcome(d); return; }
      if (d.k === 'bye') {
        var txt = d.why === 'full' ? 'That room is full (4 players).' : d.why === 'old' ? 'Your game is a different version. Reload the page and try again.' : 'The host left, so the game ended.';
        if (!done) { done = true; clearTimeout(fail); onErr(txt); } else HK.ui.lost(txt);
        N.leave(); return;
      }
      HK.client.got(d);
    });
    c.on('close', function () { if (done && N.role === 'client') HK.ui.lost('The host left, so the game ended.'); else if (!done) { done = true; clearTimeout(fail); onErr('The room didn\'t answer.'); } N.leave(); });
  });
  p.on('disconnected', function () { if (N.role === 'client') HK.ui.lost('Lost the connection to the host.'); N.leave(); });
};
N.send = function (d) { if (N.role === 'client' && N.host_c) N.host_c.send(d); };
N.sendIn = function (d) { if (N.role === 'client' && N.host_c) N.host_c.sendLatest('in', d); };
N.leave = function () {
  if (N.role === 'host') broadcast({ k: 'bye', why: 'end' });
  var p = N.peer, wasHost = N.role === 'host'; N.peer = null; N.role = ''; N.conns = {}; N.host_c = null;
  if (p) { if (wasHost) try { p._flush(); } catch (e) {} setTimeout(function () { p.destroy(); }, wasHost ? 400 : 0); }
};
N.count = function () { var n = 0; for (var k in N.conns) if (N.conns[k].full) n++; return n; };
addEventListener('pagehide', function () { if (N.peer) { if (N.role === 'host') broadcast({ k: 'bye', why: 'end' }); try { N.peer._flush(); } catch (e) {} N.peer.destroy(); } });

/* ---------- the friend's side: turn pictures into a game to draw ---------- */
var C = HK.client = {};
C.start = function (welcome, cls, name) {
  var S = HK.newGame(welcome.map, welcome.diff);
  S.mirror = true; S.h = {};
  HK.addHero(S, welcome.pid, cls, name, '#888');
  HK.G.me = welcome.pid;
  return S;
};
C.got = function (d) {
  var S = HK.G.S; if (!S || !S.mirror) return;
  if (d.k === 's') {
    var oldPh = S.ph;
    S.ph = d.ph; S.timer = d.tm; S.wave = d.w; S.gold = d.g; S.keep.hp = d.kh; S.keep.max = d.km; S.endless = !!d.end; S.keep.flash = d.wf ? 0.15 : 0;
    if (oldPh !== S.ph && (S.ph === 'won' || S.ph === 'lost')) HK.ui.over();
    var seen = {}, byId = {};
    S.m.forEach(function (m) { byId[m.id] = m; });
    S.m = (d.m || []).map(function (a) {
      var m = byId[a[0]];
      if (!m) m = { id: a[0], t: M_IDX[a[1]] || 'gloom', x: a[2], y: a[3], tx: a[2], ty: a[3], max: 100, walk: 0, face: 1 };
      m.tx = a[2]; m.ty = a[3]; m.hp = a[4]; m.max = 100; m.slow = a[5] & 1 ? 0.3 : 0; m.stun = a[5] & 2 ? 1 : 0; m.flash = a[5] & 4 ? 0.1 : 0; m.atk = a[5] & 8 ? 0.2 : 0;
      seen[m.id] = 1; return m;
    });
    var me = HK.G.me, hs = {};
    (d.h || []).forEach(function (a) {
      var h = S.h[a[0]] || { id: a[0], x: a[2], y: a[3], walk: 0 };
      h.cls = a[1]; h.hp = a[4]; h.max = a[5]; h.dead = !!a[6]; h.respawn = a[6]; h.col = a[7]; h.name = a[8]; h.ab = a[9]; h.swing = a[12] ? 0.2 : 0; h.fixing = a[13];
      if (a[0] === me) { if (h.tp !== a[10]) { h.x = a[2]; h.y = a[3]; h.tp = a[10]; } }
      else { h.tx = a[2]; h.ty = a[3]; h.face = a[11]; if (h.tp !== a[10]) { h.x = a[2]; h.y = a[3]; h.tp = a[10]; } }
      hs[a[0]] = h;
    });
    S.h = hs;
    var dById = {}; S.d.forEach(function (o) { dById[o.id] = o; });
    S.d = (d.d || []).map(function (a) { var o = dById[a[0]] || { id: a[0], x: a[2], y: a[3], walk: 0 }; o.k = D_IDX[a[1]]; o.tx = a[2]; o.ty = a[3]; o.hp = a[4]; o.max = 100; o.face = a[5]; o.swing = a[6] ? 0.2 : 0; o.bid = a[7]; return o; });
    if (d.b) {
      var nb = {}, occ = S.occ;
      for (var i = 0; i < occ.length; i++) if (occ[i] > 0) occ[i] = 0;
      d.b.forEach(function (a) { var b = S.b[a[0]] || {}; b.id = a[0]; b.t = B_IDX[a[1]]; b.x = a[2]; b.y = a[3]; b.lv = a[4]; b.hp = a[5]; b.max = a[6]; b.spent = a[7]; b.aim = a[8]; b.flash = a[9] ? 0.1 : 0; nb[b.id] = b; occ[HK.idx(b.x, b.y)] = b.id; });
      S.b = nb; S.flowDirty = true;
    }
    (d.fx || []).forEach(function (f) { HK.G.fxIn.push(f); });
    HK.G.lastSnap = performance.now();
  } else if (d.k === 'msg') HK.ui.toast(d.txt);
  else if (d.k === 'say') HK.ui.say(d);
};
/* smooth movement between pictures */
C.tick = function (S, dt) {
  var a = Math.min(1, dt * 9);
  S.m.forEach(function (m) { var dx = m.tx - m.x, dy = m.ty - m.y; if (Math.abs(dx) > 3 || Math.abs(dy) > 3) { m.x = m.tx; m.y = m.ty; } else { m.x += dx * a; m.y += dy * a; } if (Math.abs(dx) > 0.01) m.face = dx < 0 ? -1 : 1; if (Math.abs(dx) + Math.abs(dy) > 0.01) m.walk += dt; if (m.flash) m.flash = Math.max(0, m.flash - dt); });
  S.d.forEach(function (o) { var dx = o.tx - o.x, dy = o.ty - o.y; o.x += dx * a; o.y += dy * a; if (Math.abs(dx) + Math.abs(dy) > 0.02) o.walk += dt; });
  for (var k in S.h) { if (k === HK.G.me) continue; var h = S.h[k]; if (h.tx === undefined) continue; var dx = h.tx - h.x, dy = h.ty - h.y; h.x += dx * a; h.y += dy * a; if (Math.abs(dx) + Math.abs(dy) > 0.02) h.walk = (h.walk || 0) + dt; }
};
})();

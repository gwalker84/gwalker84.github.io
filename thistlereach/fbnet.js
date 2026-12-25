/* Thistlereach: playing with friends through a Firebase Realtime Database.
   Every device talks to the database over a normal web connection, so it works on home Wi-Fi, phone data
   and most school networks. It copies the small part of the PeerJS interface that net.js uses. */
(function () {
'use strict';
var TR = window.TR;

/* which database: the address in firebase-config.js, or a stand-in on this computer for testing */
function dbURL() {
  var q = /[?&]fbhost=(localhost|127\.0\.0\.1):(\d{2,5})/.exec(location.search);
  if (q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return 'http://' + q[1] + ':' + q[2];
  var c = window.TR_FIREBASE, u = c && typeof c.databaseURL === 'string' ? c.databaseURL.trim().replace(/\/+$/, '') : '';
  return /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)$/i.test(u) ? u : '';
}
TR.fbURL = dbURL();

function Emitter() { this._h = {}; }
Emitter.prototype.on = function (k, f) { (this._h[k] = this._h[k] || []).push(f); return this; };
Emitter.prototype.emit = function (k) { var a = [].slice.call(arguments, 1), self = this; (this._h[k] || []).slice().forEach(function (f) { try { f.apply(self, a); } catch (e) { setTimeout(function () { throw e; }); } }); };

var seq = 0, lastT = 0;
function key() { var t = Date.now(); if (t === lastT) seq++; else { seq = 0; lastT = t; } return ('00000000' + t.toString(36)).slice(-9) + ('000' + seq.toString(36)).slice(-3) + Math.random().toString(36).slice(2, 6); }
function rid() { return 'p' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6); }
var FRESH = 30000, FLUSH = 150, QUIET = 15000;

function FireConn(peer, remote) { Emitter.call(this); this.peer = remote; this._p = peer; this.open = false; this.last = Date.now(); this.q = []; }
FireConn.prototype = Object.create(Emitter.prototype);
FireConn.prototype.send = function (d) { if (!this.open) return; this.q.push(d); };
FireConn.prototype.close = function () { if (this.closed) return; this.closed = true; var was = this.open; this.open = false; this._p._ctl(this.peer, 'x'); delete this._p.conns[this.peer]; this.emit('close'); };

function FirePeer(id, opts) {
  Emitter.call(this);
  if (id && typeof id === 'object') id = null;
  this.base = TR.fbURL; this.fixed = !!id; this.id = id || rid(); this.conns = {}; this.ctl = []; this.done = []; this.seen = {}; this.destroyed = false;
  var self = this; setTimeout(function () { self._start(); }, 0);
}
FirePeer.prototype = Object.create(Emitter.prototype);
FirePeer.prototype._req = function (method, path, body) {
  return fetch(this.base + path + '.json', { method: method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' })
    .then(function (r) { if (r.status === 401 || r.status === 403) { var e = new Error('denied'); e.denied = 1; throw e; } if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
};
FirePeer.prototype._fail = function (type) { if (this.destroyed) return; this.emit('error', { type: type }); };
FirePeer.prototype._start = function () {
  var self = this;
  var check = this.fixed ? this._req('GET', '/tr/peers/' + this.id) : Promise.resolve(null);
  check.then(function (v) {
    if (self.destroyed) return;
    if (v && typeof v.ts === 'number' && Math.abs(Date.now() - v.ts) < FRESH) { self._fail('unavailable-id'); return; }
    return self._req('PUT', '/tr/peers/' + self.id, { ts: { '.sv': 'timestamp' } }).then(function () { self._listen(); });
  }).catch(function (e) { self._fail(e && e.denied ? 'fb-rules' : 'network'); });
};
FirePeer.prototype._listen = function () {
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
FirePeer.prototype._got = function (m) {
  if (!m || typeof m.f !== 'string' || typeof m.k !== 'string') return;
  var c = this.conns[m.f];
  if (m.k === 'c') {
    if (c) { c.open = false; c.closed = true; delete this.conns[m.f]; }
    c = this.conns[m.f] = new FireConn(this, m.f); c.open = true; this._ctl(m.f, 'a');
    this.emit('connection', c); var cc = c; setTimeout(function () { cc.emit('open'); }, 0); return;
  }
  if (!c) return; c.last = Date.now();
  if (m.k === 'a') { if (!c.open && !c.closed) { c.open = true; clearTimeout(c.wait); c.emit('open'); } return; }
  if (m.k === 'x') { if (!c.closed) { c.closed = true; c.open = false; delete this.conns[m.f]; c.emit('close'); } return; }
  if (m.k === 'd' && typeof m.m === 'string') { var l; try { l = JSON.parse(m.m); } catch (x) { return; } if (Array.isArray(l)) l.forEach(function (d) { c.emit('data', d); }); }
};
FirePeer.prototype._ctl = function (to, k) { this.ctl.push([to, k]); };
FirePeer.prototype._quiet = function () { var now = Date.now(), self = this; Object.keys(this.conns).forEach(function (k) { var c = self.conns[k]; if (c.open && now - c.last > QUIET) { c.open = false; c.closed = true; delete self.conns[k]; c.emit('close'); } }); };
FirePeer.prototype._flush = function () {
  if (this.destroyed || this.busy) return;
  var up = {}, n = 0, self = this, me = this.id;
  this.ctl.splice(0).forEach(function (c) { up['in/' + c[0] + '/' + key()] = { f: me, k: c[1] }; n++; });
  Object.keys(this.conns).forEach(function (k) { var c = self.conns[k]; if (!c.open || !c.q.length) return; var m = JSON.stringify(c.q.splice(0)); if (m.length > 59000) return; up['in/' + k + '/' + key()] = { f: me, k: 'd', m: m }; n++; });
  if (this.done.length > 0 && (n || this.done.length > 40)) { this.done.splice(0).forEach(function (k) { up['in/' + me + '/' + k] = null; }); n++; }
  if (!n) return;
  this.busy = true;
  this._req('PATCH', '/tr', up).then(function () { self.busy = false; self.fails = 0; }, function () { self.busy = false; if (++self.fails > 20) self.emit('disconnected'); });
};
FirePeer.prototype.connect = function (remote) {
  var self = this, c = this.conns[remote] = new FireConn(this, remote);
  this._req('GET', '/tr/peers/' + remote).then(function (v) {
    if (self.destroyed || c.closed) return;
    if (!v || typeof v.ts !== 'number' || Math.abs(Date.now() - v.ts) > FRESH) { c.closed = true; delete self.conns[remote]; self._fail('peer-unavailable'); return; }
    self._ctl(remote, 'c');
    c.wait = setTimeout(function () { if (!c.open && !c.closed) { c.closed = true; delete self.conns[remote]; c.emit('close'); } }, 12000);
  }).catch(function (e) { self._fail(e && e.denied ? 'fb-rules' : 'network'); });
  return c;
};
FirePeer.prototype.reconnect = function () {};
FirePeer.prototype.destroy = function () {
  if (this.destroyed) return; var self = this;
  Object.keys(this.conns).forEach(function (k) { var c = self.conns[k]; if (c.open) self.ctl.push([k, 'x']); });
  this.conns = {};
  var up = {}; this.ctl.splice(0).forEach(function (c) { up['in/' + c[0] + '/' + key()] = { f: self.id, k: c[1] }; });
  up['in/' + this.id] = null; up['peers/' + this.id] = null;
  try { fetch(this.base + '/tr.json', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(up), keepalive: true }).catch(function () {}); } catch (x) {}
  this.destroyed = true; clearInterval(this.flushT); clearInterval(this.beatT); if (this.es) this.es.close();
};
TR.FirePeer = FirePeer;

/* one-device check that the database answers */
TR.fbCheck = function () {
  if (!TR.fbURL) return Promise.resolve('none');
  return fetch(TR.fbURL + '/tr/peers/check.json', { cache: 'no-store' }).then(function (r) { return r.status === 401 || r.status === 403 ? 'rules' : r.ok ? 'ok' : 'bad'; }, function () { return 'net'; });
};
})();

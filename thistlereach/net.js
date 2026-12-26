/* Thistlereach: play with friends.
   Browsers link to each other directly (PeerJS). One player opens a room and gets a 6-character code;
   friends type the code to join, up to 8 players. Each character still saves on its own device.
   Players talk only with set phrases and emotes. */
(function () {
'use strict';
var TR = window.TR, G = TR.G;
var VER = 'tr1', MAX = 8, PREFIX = 'thistlereach-room-';
var PHRASES = ['Hi!', 'Follow me!', 'Wait for me!', 'Help!', 'Over here!', 'Let\'s go!', 'Ready?', 'Yes', 'No', 'Thanks!', 'Good job!', 'Want to trade?', 'Watch out!', 'Bye!'];
var EMOTES = ['👋', '😀', '😂', '😮', '👍', '❤️', '🎉', '😢'];
TR.PHRASES = PHRASES; TR.EMOTES = EMOTES;
var N = TR.net = { on: false, host: false, connecting: false, code: '', me: '', order: 0, own: true, remotes: {}, status: '', err: '', offerIn: null, mySay: null, rx: {} };
var peer = null, conns = {}, hostConn = null, stT = 0, mobT = 0, batchT = 0, nidN = 0, orderN = 1, leaving = false, lastSay = 0, offers = {}, hostTries = 0, joinTimer = null;

function dirty() { if (TR.ui) { TR.ui.dirty(); if (TR.ui.isOpen && TR.ui.isOpen()) TR.ui.render(); } hud(); }
function msg(t, k) { TR.msg(t, k || 'info'); }
function r2(v) { return Math.round(v * 100) / 100; }
function clean(s, n) { return String(s == null ? '' : s).replace(/[^A-Za-z0-9 '\-]/g, '').replace(/\s+/g, ' ').slice(0, n || 16).trim() || 'Friend'; }
function code6() { var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
/* A relay for when two devices can't link straight to each other (different networks, school or phone networks).
   It uses the Open Relay Project's free public relay with its published shared key; the link stays encrypted end to end. */
var OPEN_RELAY = true;
function makeRelay() {
  if (!OPEN_RELAY || !(window.crypto && crypto.subtle && window.TextEncoder)) return;
  var user = Math.floor(Date.now() / 1000 + 24 * 3600) + ':thistlereach', enc = new TextEncoder();
  crypto.subtle.importKey('raw', enc.encode('openrelayprojectsecret'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']).then(function (k) { return crypto.subtle.sign('HMAC', k, enc.encode(user)); }).then(function (sig) {
    var b = new Uint8Array(sig), t = ''; for (var i = 0; i < b.length; i++) t += String.fromCharCode(b[i]);
    var h = 'staticauth.openrelay.metered.ca';
    N.relay = { urls: ['turn:' + h + ':80', 'turn:' + h + ':80?transport=tcp', 'turn:' + h + ':443', 'turns:' + h + ':443?transport=tcp'], username: user, credential: btoa(t) };
    N.relayAt = Date.now();
  }).catch(function () {});
}
makeRelay(); setInterval(function () { if (!N.relayAt || Date.now() - N.relayAt > 12 * 3600 * 1000) makeRelay(); }, 600000);
/* Firebase when its address is set in firebase-config.js, otherwise direct links */
function PeerCls() { return TR.fbURL && TR.FirePeer ? TR.FirePeer : window.Peer; }
N.mode = function () { return TR.fbURL && TR.FirePeer ? 'firebase' : 'direct'; };
function peerOpts() {
  var o = { debug: 0 };
  // test hook: a local connection server, only when the page itself runs on this computer
  var q = /[?&]peerhost=(localhost|127\.0\.0\.1):(\d{2,5})/.exec(location.search);
  if (q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { o.host = q[1]; o.port = +q[2]; o.path = '/'; o.secure = false; o.config = { iceServers: [] }; return o; }
  // finding a path between two devices: public address lookups, then the free PeerJS relay (normal and TCP, for networks that block the normal way)
  o.config = { iceServers: [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] },
    { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }
  ], sdpSemantics: 'unified-plan', iceCandidatePoolSize: 2 };
  if (N.relay) o.config.iceServers.push(N.relay);
  return o;
}
var T_SERVER = 'I couldn\'t reach the connection server. The network you are on may be blocking it. You can still play on your own.';
// games opened from a link inside Messenger, Facebook, Instagram and similar apps run in that app's own small browser, which often blocks linking to friends
var UA = navigator.userAgent || '';
N.inApp = /FBAN|FBAV|FB_IAB|FBIOS|FB4A|Messenger|Instagram|Snapchat|TikTok|musical_ly|BytedanceWebview|Line\/|; wv\)/.test(UA);
N.appName = /Messenger|Orca/.test(UA) ? 'Messenger' : /Instagram/.test(UA) ? 'Instagram' : /FBAN|FBAV|FB_IAB|FB4A|FBIOS/.test(UA) ? 'Facebook' : /Snapchat/.test(UA) ? 'Snapchat' : /TikTok|musical_ly|Bytedance/.test(UA) ? 'TikTok' : 'another app';
N.inAppText = function () { return 'You opened the game inside ' + N.appName + ', and its built-in browser often blocks linking to friends. Tap the ⋯ menu at the top and choose Open in Chrome (or Open in browser), then try again. Characters you made in here stay in here, because each browser keeps its own saves.'; };
var T_LINK0 = 'I found your friend\'s room but couldn\'t link the two devices, even through the relay. Putting both devices on the same Wi-Fi usually works. If it keeps happening, tap Check my connection below on both devices.';
var T_LINK = T_LINK0;
if (N.inApp) T_LINK = 'I found the room but couldn\'t link to it. ' + N.inAppText();
function errText(e) {
  var t = e && e.type;
  if (t === 'peer-unavailable') return 'No open room has that code right now. Check the code, and make sure your friend still has the game open on their screen. A phone closes the room when the game goes into the background or the screen turns off.';
  if (t === 'fb-rules') return 'The game\'s database turned the game away. Its rules may not be published yet. (Code: F-RULES)';
  if (t === 'browser-incompatible') return 'This browser can\'t make direct links. Try Chrome, Edge or Safari.';
  if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed') return T_SERVER;
  return T_LINK;
}
function fail(text) {
  clearTimeout(joinTimer); clearInterval(N.tickT); N.connecting = false; N.status = ''; N.err = text; msg(text, 'warn');
  if (TR.ui) { TR.ui.toast(N.wasJoin ? 'Couldn\'t join the room' : 'Couldn\'t open a room'); if (!TR.ui.isOpen() || TR.ui.current && TR.ui.current() !== 'mp') TR.ui.open('mp'); }
  if (peer) { try { peer.destroy(); } catch (x) {} } peer = null; hostConn = null; dirty();
}
function send(d) {
  if (!N.on && d.t !== 'hello') return;
  if (N.host) route(d, N.me); else if (hostConn && hostConn.open) { try { hostConn.send(d); } catch (x) {} }
}
function sendTo(conn, d) { if (conn && conn.open) { try { conn.send(d); } catch (x) {} } }

/* ---------- open a room ---------- */
N.start = function () {
  if (N.on || N.connecting) return;
  if (!PeerCls()) { fail('The part of the game that links players did not load. Refresh the page and try again.'); return; }
  hostTries = 0; N.err = ''; openRoom();
};
function openRoom() {
  N.wasJoin = false; var c = code6(); N.connecting = true; N.status = 'Opening a room...'; dirty();
  peer = new (PeerCls())(PREFIX + c, peerOpts());
  clearTimeout(joinTimer); joinTimer = setTimeout(function () { if (!N.on) fail(T_SERVER); }, 15000);
  peer.on('open', function (id) {
    clearTimeout(joinTimer); N.on = true; N.host = true; N.connecting = false; N.code = c; N.me = id; N.order = 0; N.own = true; N.status = ''; N.err = ''; N.remotes = {};
    msg('Your room is open. The room code is ' + c + '. Share it only with people you know.', 'quest'); TR.ui && TR.ui.toast('Room code: ' + c); dirty();
  });
  peer.on('error', function (e) {
    if (e.type === 'unavailable-id' && !N.on && hostTries++ < 3) { try { peer.destroy(); } catch (x) {} openRoom(); return; }
    if (!N.on) { clearTimeout(joinTimer); fail(errText(e)); return; }
    if (N.host && (e.type === 'unavailable-id' || e.type === 'network' || e.type === 'server-error')) { msg('Your room lost its link to the connection server, so friends can\'t join right now. Leave the room and open a new one.', 'warn'); TR.ui && TR.ui.toast('Your room needs reopening'); }
  });
  peer.on('connection', onHostConn);
  peer.on('disconnected', function () { if (N.on && !leaving && peer && !peer.destroyed) { try { peer.reconnect(); } catch (x) {} } });
}
function clientCount() { return Object.keys(conns).length; }
function onHostConn(conn) {
  conn.on('data', function (d) { hostRecv(conn, d); });
  conn.on('close', function () { dropClient(conn.peer); });
  conn.on('error', function () { dropClient(conn.peer); });
}
function hostRecv(conn, d) {
  if (!d || typeof d !== 'object' || typeof d.t !== 'string') return;
  var id = conn.peer;
  if (!conns[id]) {
    if (d.t !== 'hello') return;
    if (d.ver !== VER) { sendTo(conn, { t: 'nope', why: 'old' }); setTimeout(function () { conn.close(); }, 300); return; }
    if (clientCount() >= MAX - 1) { sendTo(conn, { t: 'nope', why: 'full' }); setTimeout(function () { conn.close(); }, 300); return; }
    conns[id] = conn; conn.order = orderN++;
    sendTo(conn, { t: 'welcome', you: id, order: conn.order, code: N.code });
    return;
  }
  if (d.t === 'bye') { dropClient(id); return; }
  d.from = id; route(d, id);
}
function dropClient(id) {
  if (!conns[id]) return; var c = conns[id]; delete conns[id]; try { c.close(); } catch (x) {}
  var r = N.remotes[id]; if (r) { msg(r.n + ' left the room.', 'info'); delete N.remotes[id]; }
  route({ t: 'left', id: id, from: N.me }, N.me); dirty();
}
// the host passes every message on: to one player, to the players on one map, or to everyone
function route(d, fromId) {
  d.from = fromId;
  if (d.t === 'st') { if (fromId !== N.me) handle(d); return; }   // states go out in batches
  if (d.to) { if (d.to === N.me) handle(d); else sendTo(conns[d.to], d); return; }
  Object.keys(conns).forEach(function (cid) {
    if (cid === fromId) return;
    if (d.t === 'mobs') { var r = N.remotes[cid]; if (!r || r.map !== d.map) return; }
    sendTo(conns[cid], d);
  });
  if (fromId !== N.me) handle(d);
}

/* ---------- join a room ---------- */
N.join = function (code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (N.on) { N.err = N.host ? 'You have your own room open. Leave it first, then type your friend\'s code.' : 'You are already in a room. Leave it first.'; msg(N.err, 'warn'); dirty(); return; }
  if (N.connecting) { try { if (peer) peer.destroy(); } catch (x) {} peer = null; hostConn = null; N.connecting = false; }
  if (code.length !== 6) { N.err = code.length ? 'Room codes have 6 letters and numbers. You typed ' + code.length + '.' : 'Type the 6-letter room code first.'; msg(N.err, 'warn'); dirty(); return; }
  if (/[OI01]/.test(code)) { N.err = 'Room codes never use the letters O or I or the numbers 0 or 1. Check the code again.'; msg(N.err, 'warn'); dirty(); return; }
  N.wasJoin = true;
  if (!PeerCls()) { fail('The part of the game that links players did not load. Refresh the page and try again.'); return; }
  N.connecting = true; N.err = ''; N.status = 'Reaching the connection server...'; dirty();
  var t0 = Date.now(), stage = 'server'; clearInterval(N.tickT); N.tickT = setInterval(function () { if (!N.connecting) { clearInterval(N.tickT); return; } N.status = (stage === 'server' ? 'Reaching the connection server' : 'Linking to room ' + code) + '... ' + Math.round((Date.now() - t0) / 1000) + 's'; dirty(); }, 1000);
  peer = new (PeerCls())(peerOpts());
  clearTimeout(joinTimer); joinTimer = setTimeout(function () { if (N.on) return; if (stage === 'server') fail(T_SERVER + ' (Code: J-SERVER)'); else linkFail('TIME'); }, 20000);
  peer.on('open', function (id) {
    N.me = id; stage = 'link'; N.status = 'Linking to room ' + code + '...'; dirty();
    hostConn = peer.connect(PREFIX + code, { reliable: true });
    hostConn.on('iceStateChanged', function (s) { if ((s === 'failed' || s === 'closed') && !N.on && N.connecting) linkFail('ICE'); });
    hostConn.on('open', function () { sendTo(hostConn, { t: 'hello', ver: VER }); });
    hostConn.on('data', clientRecv);
    hostConn.on('close', hostGone); hostConn.on('error', hostGone);
  });
  peer.on('error', function (e) { if (!N.on) { clearTimeout(joinTimer); var t = e && e.type; if (t === 'peer-unavailable') fail(errText(e) + ' (Code: J-NOROOM)'); else if (stage === 'link' && !/network|server-error|socket/.test(t || '')) linkFail('ERR'); else fail(errText(e) + ' (Code: J-' + (stage === 'server' ? 'SERVER' : 'LINK') + '-' + String(t || 'x').slice(0, 12) + ')'); } });
  peer.on('disconnected', function () { if (N.on && !leaving && peer && !peer.destroyed) { try { peer.reconnect(); } catch (x) {} } });
};
/* when the two devices found each other but couldn't link: say which part broke, with a short code to pass on */
function iceCounts(pc) {
  if (!pc || !pc.getStats) return Promise.resolve(null);
  return pc.getStats().then(function (st) {
    var c = { lh: 0, ls: 0, lr: 0, rh: 0, rs: 0, rr: 0 };
    st.forEach(function (r) {
      if (r.type !== 'local-candidate' && r.type !== 'remote-candidate') return;
      var k = (r.type === 'local-candidate' ? 'l' : 'r') + ({ host: 'h', srflx: 's', prflx: 's', relay: 'r' }[r.candidateType] || 'h'); c[k]++;
    });
    return c;
  }).catch(function () { return null; });
}
function linkFail(why) {
  if (!N.connecting) return; var pc = hostConn && hostConn.peerConnection; clearTimeout(joinTimer); N.connecting = false;
  iceCounts(pc).then(function (c) {
    N.connecting = true; // let fail() finish its cleanup
    if (N.mode() === 'firebase') { fail('Your friend\'s room didn\'t answer. Make sure your friend still has the game open on their screen, then try again. (Code: F-' + why + ')'); return; }
    if (N.inApp) { fail('I found the room but couldn\'t link to it. ' + N.inAppText() + ' (Code: J-INAPP)'); return; }
    var code = 'J-' + why + (c ? '-' + c.lh + c.ls + c.lr + '-' + c.rh + c.rs + c.rr : '');
    var why2 = !c ? '' : !c.lr ? ' The relay didn\'t answer this device, so its network may be blocking it.' : !c.rh && !c.rs && !c.rr ? ' Your friend\'s device didn\'t send its address back. Your friend\'s game may need a refresh.' : !c.rr ? ' The relay answered this device but not your friend\'s, so your friend\'s network may be blocking it.' : ' Both devices reached the relay, but the link still didn\'t open.';
    fail(T_LINK0.replace(' If it keeps happening', why2 + ' If it keeps happening') + ' (Code: ' + code + ')');
  });
}
/* Check my connection: tests this device alone, no friend needed */
N._lf = linkFail; // for tests
N.selfTest = function () {
  if (N.testing) return;
  if (N.mode() === 'firebase') { N.testing = true; N.testOut = 'Checking...'; dirty(); TR.fbCheck().then(function (r) { N.testing = false; N.testOut = r === 'ok' ? '✅ This device reached the game\'s database, so it can play with friends. (Code: F-OK)' : r === 'rules' ? '❌ The database turned this device away. Its rules may not be published yet. (Code: F-RULES)' : '❌ This device couldn\'t reach the game\'s database. This network may be blocking it. (Code: F-NET)'; dirty(); }); return; } N.testing = true; N.testOut = 'Checking... this takes up to 10 seconds.'; dirty();
  var cfg = peerOpts().config || {}, pc, c = { h: 0, s: 0, r: 0 }, done = false;
  function finish() {
    if (done) return; done = true; try { pc.close(); } catch (x) {} N.testing = false;
    N.testOut = (c.h ? '✅ This device can make links.' : '❌ This device couldn\'t make any links.') + ' ' + (c.s ? '✅ It can link across the internet.' : '⚠️ It couldn\'t find its internet address, so it may only link on the same Wi-Fi.') + ' ' + (c.r ? '✅ The relay answered.' : '❌ The relay didn\'t answer, so this network may block it.') + ' (Code: T-' + c.h + c.s + c.r + (N.relay ? '' : '-NOKEY') + ')';
    dirty();
  }
  try {
    pc = new RTCPeerConnection({ iceServers: cfg.iceServers || [] });
    pc.createDataChannel('t');
    pc.onicecandidate = function (e) { if (!e.candidate) { finish(); return; } var m = / typ (host|srflx|prflx|relay)/.exec(e.candidate.candidate || ''); if (m) c[m[1] === 'host' ? 'h' : m[1] === 'relay' ? 'r' : 's']++; };
    pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).catch(function () { finish(); });
    setTimeout(finish, 10000);
  } catch (x) { N.testing = false; N.testOut = 'This browser can\'t make links. Try Chrome. (Code: T-NORTC)'; dirty(); }
};
function clientRecv(d) {
  if (!d || typeof d !== 'object' || typeof d.t !== 'string') return;
  if (d.t === 'welcome') {
    clearTimeout(joinTimer); N.on = true; N.host = false; N.connecting = false; N.code = String(d.code).slice(0, 6); N.order = +d.order || 1; N.status = ''; N.err = ''; N.remotes = {};
    N.own = !N.willMirror(G.map.id); msg('You joined room ' + N.code + '. Say hi with the 💬 button.', 'quest'); TR.ui && TR.ui.toast('Joined room ' + N.code); dirty(); return;
  }
  if (d.t === 'nope') { fail(d.why === 'full' ? 'That room is full. A room holds up to ' + MAX + ' players.' : 'Your game is older than the room\'s game. Refresh the page, then try again.'); return; }
  if (d.t === 'S') { (d.l || []).forEach(function (s) { if (s && s.id && s.id !== N.me) { s.from = s.id; handle(s); } }); return; }
  handle(d);
}
function hostGone() {
  if (leaving) return;
  if (N.on) { msg('The room closed because the player who opened it left. You can keep playing on your own.', 'warn'); TR.ui && TR.ui.toast('The room closed'); endRoom(); }
  else if (N.connecting) linkFail('CLOSED');
}

/* ---------- leave ---------- */
N.escrow = function () { return Object.keys(offers).map(function (k) { return offers[k].it; }); };
N.leave = function () {
  if (!N.on && !N.connecting) return;
  leaving = true;
  if (!N.host && hostConn && hostConn.open) sendTo(hostConn, { t: 'bye' });
  setTimeout(function () { endRoom(); leaving = false; msg('You left the room.', 'info'); dirty(); }, 150);
};
function endRoom() {
  clearTimeout(joinTimer);
  Object.keys(offers).forEach(function (k) { TR.addItem(G.p.pack, offers[k].it); }); offers = {};
  if (N.offerIn) { N.offerIn = null; offerBox(); }
  if (G.map) G.map.mobs = G.map.mobs.filter(function (e) { return !e.duel; });
  if (G.map) G.map.mobs.forEach(function (e) { if (e.net) { delete e.net; e.st = 'idle'; e.angry = false; if (e.hp <= 0.5) e.hp = 1; } });
  try { if (peer) peer.destroy(); } catch (x) {}
  peer = null; hostConn = null; conns = {}; N.on = false; N.host = false; N.connecting = false; N.code = ''; N.remotes = {}; N.own = true; N.status = '';
  dirty();
}

/* ---------- who simulates the monsters on a map ---------- */
function remotesOn(mapId) { var out = []; for (var k in N.remotes) { var r = N.remotes[k]; if (r.map === mapId) out.push(r); } return out; }
N.remotesOn = remotesOn;
N.sendMsg = function (d) { send(d); };
N.mirror = function () { return N.on && !N.own; };
N.willMirror = function (mapId) { return N.on && remotesOn(mapId).some(function (r) { return r.own; }); };
N.entered = function (mapId, mir) { if (!N.on) return; N.own = !mir; stT = 0; };
function becomeMirror() { N.own = false; G.map.mobs = G.map.mobs.filter(function (e) { return e.pet; }); G.proj = G.proj.filter(function (q) { return q.kind !== 'mob'; }); if (G.target && !G.target.pet) G.target = null; G.p.engage = null; }
function becomeOwner() { N.own = true; G.map.mobs.forEach(function (e) { if (e.net && !e.duel) { delete e.net; e.x = e.tx; e.y = e.ty; e.cd = 1; if (e.st === 'chase') e.angry = true; if (e.hp <= 0.5) e.hp = 1; } }); }
// the nearest living player to a monster: you, or a friend on the same map
N.closest = function (e, m) {
  var p = G.p, best = p, bd = p.dead || p.hidden ? 1e9 : dist(e, p);
  if (!N.on) return p;
  remotesOn(m.id).forEach(function (r) { if (r.dead || r.hd) return; var d = dist(e, r); if (d < bd) { bd = d; best = r; } });
  return best;
};
N.spawnCenter = function () { if (!N.on) return G.p; var c = [G.p].concat(remotesOn(G.map.id).filter(function (r) { return !r.dead; })); return c[Math.floor(Math.random() * c.length)]; };

/* ---------- monster sync ---------- */
function mobList() {
  var m = G.map, players = [G.p].concat(remotesOn(m.id)), l = [];
  m.mobs.forEach(function (e) {
    if (e.pet || e.hp <= 0 || e.net) return;
    if (!players.some(function (q) { return dist(q, e) < 34; })) return;
    if (!e.nid) e.nid = N.me.slice(-5) + '.' + (++nidN);
    l.push([e.nid, e.id, r2(e.x), r2(e.y), Math.ceil(e.hp), e.max, e.dir, r2(e.step), e.st === 'chase' ? 1 : 0, r2(e.sx), r2(e.sy)]);
  });
  return l;
}
function findNid(nid) { var ms = G.map.mobs; for (var i = 0; i < ms.length; i++) if (ms[i].nid === nid && !ms[i].pet) return ms[i]; return null; }
function applyMobs(d) {
  if (d.map !== G.map.id || N.own || !Array.isArray(d.l)) return;
  var m = G.map, seen = {};
  d.l.forEach(function (q) {
    if (!Array.isArray(q) || q.length < 11) return; var M = TR.MONSTERS[q[1]]; if (!M) return;
    var nid = String(q[0]).slice(0, 24); seen[nid] = 1;
    var e = findNid(nid), x = +q[2], y = +q[3]; if (!isFinite(x) || !isFinite(y)) return;
    if (!e) { e = { id: q[1], M: M, x: x, y: y, sx: +q[9], sy: +q[10], hp: +q[4], max: +q[5], cd: 1, st: 'idle', wt: 2, dir: q[6] < 0 ? -1 : 1, step: +q[7], slowT: 0, poisonT: 0, hurtT: 0, special: G.now + 6, summonT: G.now + 10, net: true, nid: nid }; m.mobs.push(e); }
    if (!e.net) return;
    e.tx = x; e.ty = y; if (dist(e, { x: x, y: y }) > 4) { e.x = x; e.y = y; }
    if (!e.dying) e.hp = Math.max(0.5, +q[4]); e.max = +q[5] || e.max; e.dir = q[6] < 0 ? -1 : 1; e.step = +q[7]; e.st = q[8] ? 'chase' : 'idle'; e.sx = +q[9]; e.sy = +q[10];
  });
  for (var i = m.mobs.length - 1; i >= 0; i--) { var e2 = m.mobs[i]; if (e2.net && !e2.duel && !seen[e2.nid]) { e2.hp = 0; m.mobs.splice(i, 1); if (G.target === e2) G.target = null; } }
}
N.lerpMob = function (e, dt) { if (e.tx === undefined) return; var k = Math.min(1, dt * 10); e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; };
// you hit a monster that a friend's game is running
N.hit = function (e, dmg) {
  send({ t: 'hit', map: G.map.id, nid: e.nid, dmg: Math.max(0, Math.min(999, Math.round(dmg))), po: e.poisonT > 0 ? 1 : 0, sl: e.slowT > 0 ? 1 : 0 });
  e.poisonT = 0; e.slowT = 0;
};
// a monster you are running hurts a friend
N.hurt = function (r, e, ub, dmg) { var M = e.M; send({ t: 'hurt', to: r.id, mid: e.id, dmg: dmg || TR.rint(M.dmg[0], M.dmg[1]), ub: ub ? 1 : 0, rg: e.rangedHit ? 1 : 0 }); };
// a monster you ran was defeated (by you, or by a friend's hit)
N.dead = function (e, by) { send({ t: 'dead', map: G.map.id, nid: e.nid || '', id: e.id, by: by || N.me, x: r2(e.x), y: r2(e.y), sx: r2(e.sx || e.x), sy: r2(e.sy || e.y) }); };
N.tamed = function (e) { if (e.nid) send({ t: 'tamed', map: G.map.id, nid: e.nid }); };
N.spawnReq = function (id, x, y, sx, sy) { send({ t: 'spawn', map: G.map.id, id: id, x: r2(x), y: r2(y), sx: sx, sy: sy }); };
function unlockNear(x, y) { var m = G.map; for (var k in m.objs) { var o = m.objs[k]; if (o.k === 'tchest' && o.locked) { var ox = k % m.w, oy = Math.floor(k / m.w); if (Math.hypot(ox + 0.5 - x, oy + 0.5 - y) < 3) { o.locked = 0; msg('The guardian crumbles. The treasure chest is open!', 'quest'); } } } }
function partyCredit(mobId, x, y) { var p = G.p; if (p.dead || Math.hypot(p.x - x, p.y - y) > 14) return; if (TR.ex) TR.ex.onKill(mobId, false); if (TR.bountyKill) TR.bountyKill(mobId); if (TR.tqOnKill) TR.tqOnKill({ id: mobId, M: TR.MONSTERS[mobId] }, true); }
function puff(x, y, M) { G.fx.push({ k: 'puff', x: x, y: y, c: M && M.c1 && M.c1.length === 7 ? M.c1 : '#cccccc', life: 0.6, max: 0.6, r0: Math.random() * 6 }); }

/* ---------- messages ---------- */
function okColor(c) { return typeof c === 'string' && /^#[0-9a-fA-F]{3,6}$/.test(c) ? c : undefined; }
function readLook(lk) {
  lk = lk || {}; var o = { skin: okColor(lk.skin) || '#e0b48a', hair: okColor(lk.hair) || '#4a2a14', tunic: okColor(lk.tunic) || '#3a6abf', legs: okColor(lk.legs), boots: okColor(lk.boots), armor: okColor(lk.armor), helm: okColor(lk.helm), hat: okColor(lk.hat), wcol: okColor(lk.wcol), shield: okColor(lk.shield), cloak: okColor(lk.cloak) };
  if (typeof lk.weapon === 'string' && TR.GEAR[lk.weapon]) o.weapon = lk.weapon;
  var LD = TR.LOOKDATA; if (LD) { if (LD.race[lk.race]) o.race = lk.race; if (LD.hair.some(function (h) { return h[0] === lk.hs; })) o.hs = lk.hs; if (LD.beard.some(function (h) { return h[0] === lk.beard; })) o.beard = lk.beard; o.eye = okColor(lk.eye); }
  return o;
}
var sayAt = {};
function handle(d) {
  var from = d.from, r; N.rx[d.t] = (N.rx[d.t] || 0) + 1;
  if (typeof d.t === 'string' && d.t.charAt(0) === 'x' && TR.ex) { if (from && from !== N.me) TR.ex.netMsg(d, from); return; }
  switch (d.t) {
    case 'st':
      if (!from || from === N.me) return;
      r = N.remotes[from]; var x = +d.x, y = +d.y; if (!isFinite(x) || !isFinite(y)) return;
      if (!r) { r = N.remotes[from] = { id: from, x: x, y: y, remote: true }; msg(clean(d.n) + ' is in the room.', 'info'); dirty(); }
      var wasMap = r.map;
      r.n = clean(d.n); r.sg = d.sg !== 0; r.ti = TR.ex && typeof d.ti === 'string' ? TR.ex.titleText(d.ti) : ''; r.map = String(d.map).slice(0, 16); r.tx = x; r.ty = y; if (wasMap !== r.map || dist(r, { x: x, y: y }) > 5) { r.x = x; r.y = y; }
      r.dir = d.d < 0 ? -1 : 1; r.back = !!d.b; r.step = +d.s || 0; r.mv = !!d.mv; r.swing = Math.min(1, +d.sw || 0); r.hurtT = Math.min(1, +d.h || 0); r.dead = !!d.dead;
      r.rd = !!d.rd; r.ct = typeof d.ct === 'number' && d.ct >= 1 && d.ct < 80 ? d.ct : 0; r.sl = [2, 3, 4].indexOf(d.sl) >= 0 ? d.sl : d.sl ? 1 : 0; r.hd = !!d.hd; r.hc = Array.isArray(d.hc) && /^#[0-9a-fA-F]{6}$/.test(d.hc[0]) && /^#[0-9a-fA-F]{6}$/.test(d.hc[1]) ? { c1: d.hc[0], c2: d.hc[1] } : null; r.hp = +d.hp || 0; r.mh = +d.mh || 1; r.inTown = !!d.town; r.own = !!d.own; r.o = +d.o || 0; r.seen = performance.now(); if (d.lk) r.lk = readLook(d.lk); if (TR.soc) TR.soc.stateIn(r, d.ex);
      r.pets = Array.isArray(d.pets) ? d.pets.slice(0, 2).filter(function (q) { return Array.isArray(q) && TR.MONSTERS[q[0]]; }).map(function (q) { return { id: q[0], x: +q[1], y: +q[2], dir: q[3] < 0 ? -1 : 1, step: +q[4] || 0, name: clean(q[5], 12) }; }) : [];
      return;
    case 'left': if (N.remotes[d.id]) { msg(N.remotes[d.id].n + ' left the room.', 'info'); delete N.remotes[d.id]; dirty(); } return;
    case 'mobs': applyMobs(d); return;
    case 'hit':
      if (!N.own || d.map !== G.map.id) return; var e = findNid(d.nid); if (!e || e.net || e.hp <= 0) return;
      var dmg = Math.max(0, Math.min(999, +d.dmg || 0)); e.hp -= dmg; e.hurtT = 0.6; TR.floatText(e.x, e.y - (e.M.size || 0.8) - 0.4, String(dmg), '#ffe066');
      if (d.po) e.poisonT = 6; if (d.sl) e.slowT = 3;
      if (e.M.ag !== 0) { e.angry = true; e.st = 'chase'; } else e.hurtBy = 1;
      if (e.hp <= 0) {
        e.hp = 0; puff(e.x, e.y, e.M); if (G.target === e) G.target = null; if (G.p.engage === e) G.p.engage = null;
        if (e.M.guard && e.chest) { e.chest.locked = 0; msg('The guardian crumbles. The treasure chest is open!', 'quest'); }
        if (e.M.boss) G.map.bossDeadAt = G.now;
        partyCredit(e.id, e.x, e.y); N.dead(e, from);
      }
      return;
    case 'dead':
      if (d.map !== G.map.id) return; var M = TR.MONSTERS[d.id]; if (!M) return;
      var e3 = d.nid ? findNid(d.nid) : null;
      if (d.by === N.me && e3 && e3.net) { delete e3.net; e3.netKill = true; e3.hp = 0; TR.killMob(e3); }
      else { if (e3) { e3.hp = 0; if (G.target === e3) G.target = null; } puff(+d.x, +d.y, M); if (d.by !== N.me) partyCredit(d.id, +d.x, +d.y); }
      if (M.guard) unlockNear(+d.sx, +d.sy);
      return;
    case 'tamed': if (N.own && d.map === G.map.id) { var e4 = findNid(d.nid); if (e4 && !e4.net && !e4.pet) { e4.hp = 0; if (G.target === e4) G.target = null; } } return;
    case 'spawn':
      if (!N.own || d.map !== G.map.id || !/^guardian[123]$/.test(d.id)) return;
      var g = TR.spawnMob(G.map, d.id, +d.x, +d.y); g.angry = true; g.st = 'chase'; g.sx = +d.sx; g.sy = +d.sy; return;
    case 'hurt':
      if (d.to !== N.me) return; var Mh = TR.MONSTERS[d.mid]; if (!Mh) return;
      TR.netHurt(Mh, Math.max(1, Math.min(200, +d.dmg || 1)), !!d.ub, !!d.rg); return;
    case 'say':
      r = N.remotes[from]; if (!r) return; var now = performance.now(); if (now - (sayAt[from] || 0) < 1000) return; sayAt[from] = now;
      var txt = d.k === 'e' ? EMOTES[d.i | 0] : PHRASES[d.i | 0]; if (!txt) return;
      r.say = { t: txt, emo: d.k === 'e', until: G.now + 4.5 }; msg(r.n + ': ' + txt, 'say'); return;
    case 'give': incomingOffer(d); return;
    case 'giveAns': offerAnswered(d); return;
  }
}

/* ---------- set phrases and emotes ---------- */
N.say = function (k, i) {
  if (!N.on) return; var now = performance.now(); if (now - lastSay < 1200) return; lastSay = now;
  var txt = k === 'e' ? EMOTES[i] : PHRASES[i]; if (!txt) return;
  N.mySay = { t: txt, emo: k === 'e', until: G.now + 4.5 }; msg('You: ' + txt, 'say'); send({ t: 'say', k: k === 'e' ? 'e' : 'p', i: i });
};

/* ---------- giving items ---------- */
var MODKEY = /^[a-zA-Z]{1,12}$/;
function readItem(it) {
  if (!it || typeof it !== 'object') return null;
  if (it.id) { var D = TR.ITEMS[it.id]; if (!D || D.t === 'quest') return null; var o = { id: it.id, n: Math.max(1, Math.min(999, Math.floor(+it.n || 1))) }; if (it.id === 'tmap') { ['tx', 'ty', 'tier', 'ox', 'oy'].forEach(function (k) { o[k] = Math.floor(+it[k] || 0); }); o.region = clean(it.region, 30); if (!TR.makeTreasureMap) return null; } return o; }
  if (it.g && TR.GEAR[it.g]) {
    var g = { g: it.g, mat: String(it.mat || '').slice(0, 16), uid: clean(it.uid, 24) + 'x' };
    if (!TR.matOf(g)) return null;
    if (it.mods && typeof it.mods === 'object') { g.mods = {}; Object.keys(it.mods).slice(0, 8).forEach(function (k) { var v = +it.mods[k]; if (MODKEY.test(k) && isFinite(v)) g.mods[k] = Math.max(-100, Math.min(100, Math.round(v))); }); }
    if (it.rar === 3) g.rar = 3; if (it.name) g.name = clean(it.name, 30); if (it.d) g.d = String(it.d).replace(/[<>]/g, '').slice(0, 140);
    return g;
  }
  return null;
}
N.readItem = readItem;
N.canGive = function (it) { return !(it.id && TR.ITEMS[it.id] && (TR.ITEMS[it.id].t === 'quest' || TR.ITEMS[it.id].bound)); };
N.nearby = function () { var p = G.p; return remotesOn(G.map.id).filter(function (r) { return !r.dead && dist(p, r) < 5; }); };
N.give = function (rid, idx) {
  var p = G.p, it = p.pack[idx], r = N.remotes[rid]; if (!it || !r || !N.canGive(it)) return;
  p.pack.splice(idx, 1); var oid = Math.random().toString(36).slice(2, 10);
  offers[oid] = { it: it, to: rid, at: G.now, name: r.n };
  send({ t: 'give', to: rid, oid: oid, it: it });
  msg('You offered ' + TR.itemName(it) + ' to ' + r.n + '. Waiting for an answer...', 'info'); TR.save(); dirty();
};
function incomingOffer(d) {
  var r = N.remotes[d.from], it = readItem(d.it), oid = String(d.oid || '').slice(0, 12);
  if (!r || !oid) return;
  if (!it || N.offerIn) { send({ t: 'giveAns', to: d.from, oid: oid, ok: 0 }); return; }
  N.offerIn = { oid: oid, from: d.from, name: r.n, it: it, until: G.now + 30 }; offerBox(); TR.sfx('coin');
}
N.answer = function (ok) {
  var o = N.offerIn; if (!o) return; N.offerIn = null; offerBox();
  if (ok) { TR.addItem(G.p.pack, o.it); msg('You took ' + TR.itemName(o.it) + ' from ' + o.name + '.', 'loot'); TR.save(); }
  send({ t: 'giveAns', to: o.from, oid: o.oid, ok: ok ? 1 : 0 }); dirty();
};
function offerAnswered(d) {
  var o = offers[d.oid]; if (!o || o.to !== d.from) return; delete offers[d.oid];
  if (d.ok) msg(o.name + ' took ' + TR.itemName(o.it) + '.', 'info');
  else { TR.addItem(G.p.pack, o.it); msg(o.name + ' said no thanks. ' + TR.itemName(o.it) + ' is back in your pack.', 'info'); }
  TR.save(); dirty();
}
var box = null;
function offerBox() {
  if (!box) { box = document.createElement('div'); box.id = 'mpOffer'; box.setAttribute('role', 'alertdialog'); box.style.cssText = 'position:fixed;z-index:6;left:50%;top:22%;transform:translateX(-50%);width:min(360px,92vw);background:#1f1a14f2;border:2px solid #f2b632;border-radius:14px;padding:12px 14px;box-shadow:0 8px 30px #000a;text-align:center'; document.body.appendChild(box); }
  var o = N.offerIn; box.hidden = !o; if (!o) return;
  box.innerHTML = '<p style="margin:0 0 8px"><b></b> wants to give you <b></b>.</p><div class="row" style="justify-content:center"><button data-a="1">Take it</button><button class="g" data-a="0">No thanks</button></div>';
  var bs = box.querySelectorAll('b'); bs[0].textContent = o.name; bs[1].textContent = TR.itemIcon(o.it) + ' ' + TR.itemName(o.it) + (o.it.n > 1 ? ' ×' + o.it.n : '');
  box.querySelectorAll('button').forEach(function (b) { b.onclick = function () { N.answer(b.dataset.a === '1'); }; });
}
N.goTo = function (rid) {
  var r = N.remotes[rid]; if (!r || G.p.dead) return;
  if (G.now - (G.p.lastHit || -99) < 5) { msg('You can\'t travel to a friend during a fight.', 'warn'); return; }
  TR.ui && TR.ui.close(); TR.enterMap(r.map, r.tx, r.ty + 0.6); msg('You travel to ' + r.n + '.', 'info');
};

/* ---------- small room bar on the screen ---------- */
var bar = null;
function hud() {
  if (!bar) {
    var st = document.getElementById('stats'); if (!st) return;
    bar = document.createElement('div'); bar.id = 'mpbar'; bar.style.cssText = 'display:flex;gap:6px;margin-top:6px';
    bar.innerHTML = '<button class="g sm" id="mpRoom" style="flex:1;min-height:34px;font-size:12px"></button><button class="sm" id="mpSay" aria-label="Say a phrase or show an emote (Q)" style="min-height:34px;font-size:15px">💬</button>';
    st.appendChild(bar);
    bar.querySelector('#mpRoom').onclick = function () { TR.ui.open('mp'); };
    bar.querySelector('#mpSay').onclick = function () { TR.ui.open('say'); };
  }
  bar.hidden = !N.on;
  if (N.on) bar.querySelector('#mpRoom').textContent = '👥 ' + N.code + ' · ' + (Object.keys(N.remotes).length + 1);
  if (N.on) bar.querySelector('#mpRoom').setAttribute('aria-label', 'Room ' + N.code + ', ' + (Object.keys(N.remotes).length + 1) + ' players. Open the room panel.');
}

/* ---------- every frame ---------- */
function myState() {
  var p = G.p, lk = TR.lookOf ? TR.lookOf(p) : {}, l = {};
  ['skin', 'hair', 'tunic', 'legs', 'boots', 'armor', 'helm', 'hat', 'wcol', 'shield', 'weapon', 'cloak', 'race', 'hs', 'beard', 'eye'].forEach(function (k) { if (lk[k]) l[k] = lk[k]; });
  return { t: 'st', id: N.me, n: clean(p.name), map: G.map.id, x: r2(p.x), y: r2(p.y), d: p.dir, b: p.back ? 1 : 0, s: r2(p.step), mv: G.keyMoved || p.path ? 1 : 0, sw: r2(p.swing || 0), h: r2(p.hurtT || 0), dead: p.dead ? 1 : 0, ti: p.title && TR.ex && TR.ex.titleText(p.title) ? p.title : undefined, hp: Math.round(p.hp), mh: TR.maxHp(), sg: G.opts.shareGold === false ? 0 : 1, town: G.inTown ? 1 : 0, own: N.own ? 1 : 0, o: N.order, lk: l,
    rd: p.riding ? 1 : 0, ct: TR.cartFx && TR.cartFx() ? 1 + Math.round(TR.cartFx().lift) : 0, sl: p.sailing && p.boat ? p.boat.sail : 0, hd: p.hidden ? 1 : 0, hc: p.riding && p.mount ? [String(p.mount.c1).slice(0, 7), String(p.mount.c2).slice(0, 7)] : 0,
    ex: TR.soc ? TR.soc.stateOut() : undefined,
    pets: TR.pets ? TR.pets().map(function (e) { return [e.id, r2(e.x), r2(e.y), e.dir, r2(e.step), e.petName]; }) : [] };
}
N.tick = function (dt) {
  if (!N.on || !G.p || !G.map) return;
  var now = performance.now();
  // smooth friends' movement, forget anyone silent for a long time
  for (var k in N.remotes) {
    var r = N.remotes[k]; if (now - (r.seen || now) > 9000) { msg(r.n + ' lost their link to the room.', 'warn'); delete N.remotes[k]; dirty(); continue; }
    var a = Math.min(1, dt * 12); r.x += (r.tx - r.x) * a; r.y += (r.ty - r.y) * a;
    if (r.mv) r.stepL = (r.stepL || 0) + dt * 12;
  }
  // pass monster running to the right player
  var others = remotesOn(G.map.id);
  if (N.own) { if (others.some(function (q) { return q.own && q.o < N.order; })) becomeMirror(); }
  else if (!others.some(function (q) { return q.own; })) { var lo = N.order; others.forEach(function (q) { lo = Math.min(lo, q.o); }); if (lo === N.order) becomeOwner(); }
  var RT = N.mode() === 'firebase' ? 0.15 : 0.12;
  stT -= dt; if (stT <= 0) { stT = RT; var s = myState(); if (N.host) N.hostState = s; else send(s); }
  if (N.own && others.length) { mobT -= dt; if (mobT <= 0) { mobT = RT * 1.6; send({ t: 'mobs', map: G.map.id, l: mobList() }); } }
  if (N.host) {
    batchT -= dt;
    if (batchT <= 0) {
      batchT = RT; var hs = N.hostState || myState();
      Object.keys(conns).forEach(function (cid) {
        var l = [hs]; for (var k2 in N.remotes) if (k2 !== cid) { var q = N.remotes[k2]; if (q.raw) l.push(q.raw); }
        sendTo(conns[cid], { t: 'S', l: l });
      });
    }
  }
  if (N.offerIn && G.now > N.offerIn.until) N.answer(false);
  Object.keys(offers).forEach(function (o) { if (G.now - offers[o].at > 40) { var of = offers[o]; delete offers[o]; TR.addItem(G.p.pack, of.it); msg(of.name + ' didn\'t answer. ' + TR.itemName(of.it) + ' is back in your pack.', 'info'); } });
};
// the host keeps each player's last state as it came, to pass on in batches
var baseHandle = handle;
handle = function (d) { if (d.t === 'st' && N.host && d.from && d.from !== N.me) { baseHandle(d); var r = N.remotes[d.from]; if (r) { d.id = d.from; delete d.from; r.raw = d; } return; } baseHandle(d); };
addEventListener('beforeunload', function () { if (N.on && !N.host && hostConn && hostConn.open) sendTo(hostConn, { t: 'bye' }); });
// with Firebase, close the room or seat right away so friends aren't left waiting on it
addEventListener('pagehide', function () { if (N.mode() === 'firebase' && peer) { try { if (!N.host && hostConn && hostConn.open) { hostConn.send({ t: 'bye' }); peer._flush && peer._flush(); } peer.destroy(); } catch (x) {} } });
})();

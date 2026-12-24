/* Thistlereach: save codes. A save code holds one character's whole saved game, so it can be
   brought back on any device. Everything happens on this device; nothing is sent anywhere. */
(function () {
'use strict';
var TR = window.TR, G = TR.G;
var C = TR.codes = {};
var PREFIX = 'TR1', KEY = 'thistle-reach-saves';
function slotKey(n) { return n === 1 ? 'thistlereach-save-1' : 'thistlereach-save-slot-' + n; }

/* bytes <-> text */
function utf8(s) { return new TextEncoder().encode(s); }
function unutf8(b) { return new TextDecoder().decode(b); }
function toB64u(b) { var s = ''; for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function fromB64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
/* a scramble so codes can't be read or changed by hand */
function scramble(b) { var out = new Uint8Array(b.length), k = 0; for (var i = 0; i < KEY.length; i++) k = (k * 31 + KEY.charCodeAt(i)) >>> 0; for (i = 0; i < b.length; i++) { k = (k * 1103515245 + 12345) >>> 0; out[i] = b[i] ^ ((k >>> 16) & 255); } return out; }
/* a check number: a single changed or missing letter makes it not match */
function check(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } for (i = 0; i < KEY.length; i++) { h ^= KEY.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8).toUpperCase(); }
function canZip() { return typeof CompressionStream === 'function' && typeof DecompressionStream === 'function'; }
function pipe(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (ab) { return new Uint8Array(ab); }); }

/* make a code from a saved character (a slot number), or from the character being played */
C.make = function (n) {
  return new Promise(function (resolve, reject) {
    if (n === TR.slot && G.p && TR.save) TR.save();
    var raw = null; try { raw = localStorage.getItem(slotKey(n)); } catch (e) {}
    if (!raw) { reject(new Error('That character has no saved game yet.')); return; }
    var body = utf8(JSON.stringify({ g: 'thistlereach', v: 1, at: Date.now(), c: JSON.parse(raw) }));
    var zipped = canZip() ? pipe(body, new CompressionStream('deflate-raw')) : Promise.resolve(null);
    zipped.then(function (z) {
      var flag = z ? 1 : 0, data = z || body, all = new Uint8Array(data.length + 1); all[0] = flag; all.set(data, 1);
      var txt = toB64u(scramble(all));
      resolve(PREFIX + '-' + txt + '-' + check(txt));
    }).catch(function () { reject(new Error('This browser couldn\'t make a code.')); });
  });
};

/* read a code back into a saved character */
var BAD = 'That save code didn\'t work. It may be missing some letters or have a typo. Copy the whole code again, from start to end, and paste it in.';
C.read = function (code) {
  return new Promise(function (resolve, reject) {
    var s = String(code || '').replace(/\s+/g, '');
    if (!s) { reject(new Error('Paste a save code first.')); return; }
    var m = /^TR1-([A-Za-z0-9_-]+)-([0-9A-Fa-f]{8})$/.exec(s);
    if (!m) { reject(new Error(/^TR1-/.test(s) ? BAD : 'That doesn\'t look like a Thistlereach save code. Save codes start with TR1-.')); return; }
    if (check(m[1]) !== m[2].toUpperCase()) { reject(new Error(BAD)); return; }
    var all; try { all = scramble(fromB64u(m[1])); } catch (e) { reject(new Error(BAD)); return; }
    var flag = all[0], data = all.subarray(1);
    var un = flag === 1 ? (canZip() ? pipe(data, new DecompressionStream('deflate-raw')) : Promise.reject(new Error('This browser can\'t open this code. Try a newer Chrome, Edge or Safari.'))) : Promise.resolve(data);
    un.then(function (b) {
      var o = JSON.parse(unutf8(b));
      if (!o || o.g !== 'thistlereach' || !o.c || typeof o.c.name !== 'string' || !o.c.skills || typeof o.c.skills !== 'object' || !Array.isArray(o.c.pack)) throw new Error(BAD);
      o.c.name = o.c.name.replace(/[<>&"]/g, '').slice(0, 20) || 'Traveler';
      resolve(o);
    }).catch(function (e) { reject(e && e.message && e.message !== 'Unexpected end of JSON input' && !/JSON|token/i.test(e.message) ? e : new Error(BAD)); });
  });
};

/* put a character from a code into the first empty slot */
C.restore = function (code) {
  return C.read(code).then(function (o) {
    var free = 0; for (var n = 1; n <= TR.CHAR_SLOTS; n++) { if (!TR.savedInfo(n)) { free = n; break; } }
    if (!free) throw new Error('All ' + TR.CHAR_SLOTS + ' character slots are full. Delete one, then paste the code again.');
    var c = o.c; c.savedAt = Date.now();
    try { localStorage.setItem(slotKey(free), JSON.stringify(c)); } catch (e) { throw new Error('This browser wouldn\'t let me save the character.'); }
    return { slot: free, name: c.name, at: o.at };
  });
};

/* copy, download and share */
C.copy = function (text, el) {
  function fallback() { if (el) { el.focus(); el.select(); el.setSelectionRange(0, text.length); } var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} return ok; }
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
  return Promise.resolve(fallback());
};
C.download = function (text, name) {
  var blob = new Blob(['Thistlereach save code for ' + name + '\r\nTo bring this character back, open Thistlereach, choose "Restore from a save code" and paste the whole code below.\r\n\r\n' + text + '\r\n'], { type: 'text/plain' });
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'thistlereach-' + name.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase() + '-save-code.txt';
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
};
C.canShare = function () { return !!navigator.share; };
C.share = function (text, name) { return navigator.share({ title: 'Thistlereach save code for ' + name, text: text }).catch(function () {}); };

/* the box that shows a code, used on the title screen and in the game menu */
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
C.viewHtml = function (name) {
  return '<p>This code holds <b>' + esc(name) + '</b>\'s whole saved game: skills, gear, gold, bank, home and pets. Paste it on any device with <b>Restore from a save code</b> to bring this character back.</p>' +
    '<p class="small mut">The code shows progress as of right now. Make a new one later to keep it up to date. Anyone with the code can make a copy of this character, so keep it somewhere safe.</p>' +
    '<textarea id="codebox" readonly rows="6" aria-label="Save code" spellcheck="false" style="width:100%;font:12px ui-monospace,Menlo,Consolas,monospace;word-break:break-all;background:#0f0c08;color:#f2e6c8;border:2px solid #5a4630;border-radius:10px;padding:8px;resize:vertical">Making your code...</textarea>' +
    '<p class="small mut" id="codeinfo"></p>' +
    '<div class="row"><button data-code="copy" disabled>📋 Copy code</button><button class="g" data-code="dl" disabled>⬇️ Download as a file</button>' + (C.canShare() ? '<button class="g" data-code="share" disabled>📤 Share</button>' : '') + '</div><p class="small" id="codemsg" role="status"></p>';
};
C.bindView = function (root, n, name) {
  var box = root.querySelector('#codebox'), info = root.querySelector('#codeinfo'), out = root.querySelector('#codemsg'), code = '';
  C.make(n).then(function (c) {
    code = c; box.value = c; info.textContent = 'The code is ' + c.length.toLocaleString() + ' letters long. Use Copy or Download rather than writing it down.';
    root.querySelectorAll('[data-code]').forEach(function (b) { b.disabled = false; });
  }, function (e) { box.value = ''; out.textContent = e.message; });
  root.querySelectorAll('[data-code]').forEach(function (b) {
    b.onclick = function () {
      var k = b.dataset.code; if (!code) return;
      if (k === 'copy') C.copy(code, box).then(function (ok) { out.textContent = ok ? 'Copied! Paste it somewhere safe, like a note or an email to yourself.' : 'Your browser didn\'t let me copy. Press and hold the code, choose Select all, then Copy.'; });
      else if (k === 'dl') { C.download(code, name); out.textContent = 'Saved a file with the code. Check your Downloads.'; }
      else if (k === 'share') C.share(code, name);
    };
  });
};
C.restoreHtml = function () {
  return '<p>Paste a save code to bring a character back on this device. It goes into an empty character slot.</p>' +
    '<textarea id="codein" rows="6" aria-label="Paste a save code here" placeholder="TR1-..." spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" style="width:100%;font:12px ui-monospace,Menlo,Consolas,monospace;word-break:break-all;background:#0f0c08;color:#f2e6c8;border:2px solid #5a4630;border-radius:10px;padding:8px;resize:vertical"></textarea>' +
    '<div class="row"><button data-code="restore">Restore character</button>' + (navigator.clipboard && navigator.clipboard.readText ? '<button class="g" data-code="paste">📋 Paste</button>' : '') + '<label class="g" style="display:inline-flex;align-items:center;cursor:pointer;padding:8px 12px;border-radius:10px;border:2px solid #5a4630">📄 Open a code file<input type="file" accept=".txt,text/plain" data-code="file" style="display:none"></label></div><p class="small" id="codemsg" role="status"></p>';
};
C.bindRestore = function (root, done) {
  var box = root.querySelector('#codein'), out = root.querySelector('#codemsg');
  function pull(text) { var t2 = String(text).replace(/\s+/g, ''), mm = /TR1-[A-Za-z0-9_-]+-[0-9A-Fa-f]{8}/.exec(t2); return mm ? mm[0] : t2; }
  root.querySelector('[data-code="restore"]').onclick = function () {
    out.textContent = 'Checking the code...';
    C.restore(pull(box.value)).then(function (r) { out.textContent = r.name + ' is back in slot ' + r.slot + '!'; done && done(r); }, function (e) { out.textContent = e.message; });
  };
  var pb = root.querySelector('[data-code="paste"]'); if (pb) pb.onclick = function () { navigator.clipboard.readText().then(function (t) { box.value = t; }, function () { out.textContent = 'Your browser didn\'t let me paste. Press and hold in the box, then choose Paste.'; }); };
  var fi = root.querySelector('[data-code="file"]'); if (fi) fi.onchange = function () { var f = fi.files && fi.files[0]; if (!f) return; if (f.size > 2000000) { out.textContent = 'That file is too big to be a save code.'; return; } f.text().then(function (t) { box.value = pull(t); out.textContent = 'Code loaded from the file. Press Restore character.'; }); };
};
})();

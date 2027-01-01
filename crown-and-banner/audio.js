/* Crown & Banner: music and sounds, made in the browser while you play (no recordings).
   Each age has its own sound: lute and drone for the Middle Ages, harpsichord for the Renaissance,
   strings for the age of kings and a brass band for the 1800s. Drums join in during wars. */
(function () {
'use strict';
var CB = window.CB;
var A = CB.Audio = { music: true, sfx: true, ctx: null };
var ctx = null, master = null, mus = null, fx = null, noiseBuf = null, timer = 0, nextT = 0, step = 0, piece = null, lastEra = -1, war = false;

function init() {
  if (ctx) return true;
  try { ctx = A.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  mus = ctx.createGain(); mus.gain.value = 0.0; mus.connect(master);
  fx = ctx.createGain(); fx.gain.value = 0.55; fx.connect(master);
  // a soft echo for the music
  var dl = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(); dl.delayTime.value = 0.32; fb.gain.value = 0.28; wet.gain.value = 0.22;
  mus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return true;
}
// browsers only allow sound after a tap
A.unlock = function () { if (!init()) return; if (ctx.state === 'suspended') ctx.resume(); if (A.music && !timer) start(); };
function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

// ---------- instruments ----------
function env(g, t, a, d, peak, sus, rel, len) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * sus), t + a + d); g.gain.setValueAtTime(Math.max(0.0001, peak * sus), t + len); g.gain.exponentialRampToValueAtTime(0.0001, t + len + rel); }
function osc(type, f, t, len, out) { var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(out); o.start(t); o.stop(t + len + 0.6); return o; }
function lp(f, q) { var b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q || 0.7; return b; }
var INST = {
  lute: function (m, t, len, v) { var g = ctx.createGain(), f = lp(2400); f.connect(g); g.connect(mus); env(g, t, 0.005, 0.35, 0.22 * v, 0.15, 0.25, Math.min(len, 0.4)); osc('triangle', hz(m), t, len, f); var o2 = osc('sawtooth', hz(m) * 1.002, t, len, f); o2.detune.value = 4; },
  harp: function (m, t, len, v) { var g = ctx.createGain(), f = lp(3800); f.connect(g); g.connect(mus); env(g, t, 0.003, 0.2, 0.15 * v, 0.2, 0.3, Math.min(len, 0.5)); osc('square', hz(m), t, len, f); osc('triangle', hz(m + 12), t, len, f); },
  str: function (m, t, len, v) { var g = ctx.createGain(), f = lp(1800); f.connect(g); g.connect(mus); env(g, t, 0.12, 0.3, 0.12 * v, 0.7, 0.35, len); var a = osc('sawtooth', hz(m), t, len, f), b = osc('sawtooth', hz(m), t, len, f); a.detune.value = -7; b.detune.value = 7; },
  brass: function (m, t, len, v) { var g = ctx.createGain(), f = lp(900, 2); f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2600, t + 0.06); f.frequency.linearRampToValueAtTime(1400, t + 0.3); f.connect(g); g.connect(mus); env(g, t, 0.03, 0.2, 0.14 * v, 0.6, 0.2, len); osc('sawtooth', hz(m), t, len, f); },
  flute: function (m, t, len, v) { var g = ctx.createGain(), f = lp(3000); f.connect(g); g.connect(mus); env(g, t, 0.06, 0.2, 0.1 * v, 0.8, 0.2, len); var o = osc('sine', hz(m), t, len, f); var lf = ctx.createOscillator(), lg = ctx.createGain(); lf.frequency.value = 5; lg.gain.value = 3; lf.connect(lg); lg.connect(o.frequency); lf.start(t); lf.stop(t + len + 0.5); },
  drone: function (m, t, len, v) { var g = ctx.createGain(), f = lp(600); f.connect(g); g.connect(mus); env(g, t, 0.6, 0.5, 0.07 * v, 0.8, 0.8, len); osc('sawtooth', hz(m), t, len, f); osc('sawtooth', hz(m + 7), t, len, f).detune.value = 3; },
  pad: function (m, t, len, v) { var g = ctx.createGain(), f = lp(1100); f.connect(g); g.connect(mus); env(g, t, 0.4, 0.4, 0.05 * v, 0.8, 0.6, len); osc('triangle', hz(m), t, len, f); osc('sawtooth', hz(m), t, len, f).detune.value = 9; },
  drum: function (m, t, len, v) { var g = ctx.createGain(); g.connect(mus); env(g, t, 0.002, 0.12, 0.35 * v, 0.01, 0.05, 0.12); var o = ctx.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.15); o.connect(g); o.start(t); o.stop(t + 0.3); },
  snare: function (m, t, len, v) { var s = ctx.createBufferSource(); s.buffer = noiseBuf; var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; var g = ctx.createGain(); s.connect(f); f.connect(g); g.connect(mus); env(g, t, 0.002, 0.08, 0.12 * v, 0.01, 0.04, 0.08); s.start(t); s.stop(t + 0.2); }
};

// ---------- composing ----------
// tiny seeded random so a piece can repeat with small changes
function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
var ERAS = [
  { y: 1300, n: 'medieval', tempo: 84, scale: [0, 2, 3, 5, 7, 9, 10], root: 50, lead: 'lute', alt: 'flute', bass: 'drone', chords: [[0, 7], [-2, 5], [0, 7], [3, 10]] },
  { y: 1500, n: 'renaissance', tempo: 96, scale: [0, 2, 3, 5, 7, 8, 10], root: 52, lead: 'harp', alt: 'flute', bass: 'str', chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]] },
  { y: 1650, n: 'baroque', tempo: 104, scale: [0, 2, 4, 5, 7, 9, 11], root: 53, lead: 'harp', alt: 'str', bass: 'str', chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]] },
  { y: 1780, n: 'classical', tempo: 100, scale: [0, 2, 4, 5, 7, 9, 11], root: 55, lead: 'str', alt: 'flute', bass: 'str', chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]] },
  { y: 1830, n: 'march', tempo: 112, scale: [0, 2, 4, 5, 7, 9, 11], root: 53, lead: 'brass', alt: 'flute', bass: 'brass', chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]] }
];
function eraIdx(y) { var k = 0; ERAS.forEach(function (e, i) { if (y >= e.y) k = i; }); return k; }
function compose(ei, seed) {
  var E = ERAS[ei], r = rng(seed), bars = 8, notes = [], deg = 0;
  var rhythms = [[1, 1, 1, 1], [1.5, 0.5, 1, 1], [2, 1, 1], [1, 1, 2], [0.5, 0.5, 1, 1, 1], [3, 1], [1, 0.5, 0.5, 2]];
  var motif = []; for (var k = 0; k < 2; k++) motif.push(rhythms[Math.floor(r() * rhythms.length)]);
  for (var b = 0; b < bars; b++) {
    var rh = b % 4 === 3 ? [2, 2] : motif[b % 2];
    var t = 0;
    rh.forEach(function (d, i) {
      var ch = E.chords[b % 4];
      if (i === 0) { var tone = ch[Math.floor(r() * ch.length)]; deg = nearestDeg(E, tone); }
      else { deg += Math.floor(r() * 5) - 2; if (deg < -2) deg = -1; if (deg > 9) deg = 8; }
      if (b === bars - 1 && i === rh.length - 1) deg = 0;
      notes.push({ b: b, t: t, d: d, m: E.root + 12 + degSemi(E, deg), i: b >= 4 && r() < 0.35 ? E.alt : E.lead });
      t += d;
    });
  }
  return { ei: ei, bars: bars, notes: notes, beat: 60 / E.tempo };
}
function degSemi(E, d) { var o = Math.floor(d / 7), k = ((d % 7) + 7) % 7; return E.scale[k] + o * 12; }
function nearestDeg(E, semi) { var best = 0, bd = 99; for (var d = -3; d < 10; d++) { var v = Math.abs(degSemi(E, d) - semi); if (v < bd) { bd = v; best = d; } } return best; }

function schedule() {
  if (!ctx || !A.music) return;
  var y = CB.S ? CB.year() : 1300, ei = eraIdx(y);
  war = !!(CB.S && CB.S.player && CB.inWar && CB.S.N[CB.S.player] && CB.S.N[CB.S.player].alive && CB.inWar(CB.S.player));
  while (nextT < ctx.currentTime + 0.5) {
    if (!piece || step >= piece.bars * 4) {
      if (ei !== lastEra) { lastEra = ei; }
      piece = compose(ei, (y / 20 | 0) * 97 + Math.floor(Math.random() * 3) + (war ? 500 : 0)); step = 0;
      // a short rest between pieces
      nextT += piece.beat * 2;
    }
    var E = ERAS[piece.ei], beat = piece.beat * (war ? 0.88 : 1), bar = Math.floor(step / 4), bt = step % 4;
    var t0 = nextT;
    piece.notes.forEach(function (n) { if (n.b === bar && n.t >= bt && n.t < bt + 1) INST[n.i](n.m, t0 + (n.t - bt) * beat, n.d * beat * 0.92, 1); });
    if (bt === 0) { var ch = E.chords[bar % 4]; INST[E.bass](E.root - 12 + ch[0], t0, beat * 3.8, 1); if (E.n !== 'medieval') ch.slice(1).forEach(function (c) { INST.pad(E.root + c, t0, beat * 3.8, 1); }); }
    if (war || E.n === 'march') { INST.drum(0, t0, 0, bt === 0 ? 1 : 0.55); if (bt === 1 || bt === 3) INST.snare(0, t0 + beat * 0.5, 0, 0.9); }
    nextT += beat; step++;
  }
}
function start() { if (timer || !ctx) return; nextT = ctx.currentTime + 0.1; piece = null; mus.gain.cancelScheduledValues(ctx.currentTime); mus.gain.setValueAtTime(0.0001, ctx.currentTime); mus.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 2); timer = setInterval(schedule, 120); }
function stop() { if (!timer) return; clearInterval(timer); timer = 0; if (ctx) { mus.gain.cancelScheduledValues(ctx.currentTime); mus.gain.setValueAtTime(mus.gain.value, ctx.currentTime); mus.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.6); } }
A.setMusic = function (on) { A.music = on; if (on) { A.unlock(); start(); } else stop(); };
A.setSfx = function (on) { A.sfx = on; };
A.quiet = function (on) { if (!ctx) return; master.gain.setTargetAtTime(on ? 0 : 0.9, ctx.currentTime, 0.2); };

// ---------- sound effects ----------
function noise(t, len, f, type, peak, q) { var s = ctx.createBufferSource(); s.buffer = noiseBuf; var b = ctx.createBiquadFilter(); b.type = type || 'lowpass'; b.frequency.value = f; if (q) b.Q.value = q; var g = ctx.createGain(); s.connect(b); b.connect(g); g.connect(fx); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.start(t); s.stop(t + len + 0.05); }
function tone(t, f0, f1, len, type, peak) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); o.connect(g); g.connect(fx); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.start(t); o.stop(t + len + 0.05); }
var SFX = {
  click: function (t) { tone(t, 700, 500, 0.05, 'triangle', 0.12); },
  coin: function (t) { tone(t, 1300, 1300, 0.08, 'square', 0.06); tone(t + 0.07, 1750, 1750, 0.14, 'square', 0.06); },
  march: function (t) { for (var k = 0; k < 4; k++) { noise(t + k * 0.16, 0.09, 420, 'lowpass', 0.5); tone(t + k * 0.16, 90, 55, 0.08, 'sine', 0.25); } },
  sail: function (t) { noise(t, 0.9, 700, 'bandpass', 0.18, 0.6); tone(t + 0.1, 330, 300, 0.5, 'triangle', 0.05); },
  battle: function (t) { for (var k = 0; k < 5; k++) { var d = Math.random() * 0.5; noise(t + d, 0.12, 3200, 'highpass', 0.35); tone(t + d, 1900 + Math.random() * 800, 1500, 0.18, 'square', 0.04); } noise(t, 0.8, 300, 'lowpass', 0.25); },
  cannon: function (t) { tone(t, 120, 35, 0.6, 'sine', 0.7); noise(t, 0.7, 500, 'lowpass', 0.55); tone(t + 0.25, 100, 30, 0.5, 'sine', 0.35); noise(t + 0.25, 0.5, 400, 'lowpass', 0.3); },
  war: function (t) { [0, 0.22, 0.44].forEach(function (d, k) { tone(t + d, k === 2 ? 196 : 147, k === 2 ? 196 : 147, k === 2 ? 0.6 : 0.18, 'sawtooth', 0.09); }); tone(t, 70, 40, 0.5, 'sine', 0.5); },
  good: function (t) { [0, 0.1, 0.2].forEach(function (d, k) { tone(t + d, [523, 659, 784][k], [523, 659, 784][k], 0.3, 'triangle', 0.09); }); },
  bad: function (t) { tone(t, 220, 150, 0.45, 'sawtooth', 0.07); tone(t + 0.15, 185, 120, 0.45, 'sawtooth', 0.06); },
  ach: function (t) { [0, 0.12, 0.24, 0.36].forEach(function (d, k) { tone(t + d, [523, 659, 784, 1047][k], [523, 659, 784, 1047][k], 0.5, 'triangle', 0.1); }); }
};
A.sfxPlay = function (k) { if (!A.sfx) return; if (!init()) return; if (ctx.state === 'suspended') ctx.resume(); var f = SFX[k] || SFX.click; try { f(ctx.currentTime + 0.01); } catch (e) {} };
})();

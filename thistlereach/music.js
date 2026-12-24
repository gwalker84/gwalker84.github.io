/* Thistlereach: music.
   Original pieces in the style of late-1990s online role-playing games: flute, lute, harp, strings and soft drums,
   played by small synthesizers built in the browser (no recordings). Each place has its own pieces, with quiet
   gaps between them, and a battle piece takes over while monsters chase you. */
(function () {
'use strict';
var TR = window.TR, G = TR.G;
var MODES = { ion: [0, 2, 4, 5, 7, 9, 11], dor: [0, 2, 3, 5, 7, 9, 10], aeo: [0, 2, 3, 5, 7, 8, 10], mix: [0, 2, 4, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10], hmin: [0, 2, 3, 5, 7, 8, 11] };

/* ---------- the pieces (all written for Thistlereach) ----------
   Melody notes are "degree:length": degree 1-7 in the piece's mode (0 is a rest), ' raises an octave, , lowers one,
   and the length counts eighth notes. Chords list one scale degree per bar. */
var TRACKS = {
  market: { name: 'Market Day', key: 62, mode: 'mix', e: 0.2, bar: 6, lead: 'flute', acc: 'arp3', accI: 'lute', bass: 'harp', drums: 'x..o..', passes: 2, rev: 0.2,
    chords: [1, 1, 7, 1, 4, 1, 5, 1, 4, 1, 7, 4, 1, 7, 5, 1],
    mel: "5:2 3:1 4:1 5:2 | 6:2 5:2 3:2 | 4:2 2:2 7,:2 | 1:4 0:2 | 4:2 6:1 5:1 4:2 | 3:2 5:2 1':2 | 7:2 6:2 5:2 | 3:1 2:1 1:4 | 1':2 6:1 5:1 4:2 | 5:3 3:1 5:2 | 6:2 4:2 2:2 | 1:2 4:2 6:2 | 5:2 1':2 3':2 | 2':3 1':1 7:2 | 6:2 5:2 2:2 | 1:6" },
  hearth: { name: 'Hearth Song', key: 67, mode: 'ion', e: 0.34, bar: 8, lead: 'reed', acc: 'arp4', accI: 'harp', bass: 'harp', pad: 'strings', passes: 2, rev: 0.25,
    chords: [1, 6, 4, 5, 1, 6, 2, 5, 4, 5, 3, 6, 4, 1, 5, 1],
    mel: "3:3 2:1 1:2 3:2 | 1:4 6,:4 | 4:3 5:1 6:2 4:2 | 5:6 0:2 | 3:3 4:1 5:2 1':2 | 6:2 5:2 3:4 | 4:3 3:1 2:2 6:2 | 5:8 | 6:3 5:1 4:2 6:2 | 5:3 4:1 2:4 | 3:3 5:1 7:2 5:2 | 6:6 0:2 | 1':3 7:1 6:2 4:2 | 5:2 3:2 1:4 | 2:3 3:1 4:2 7,:2 | 1:8" },
  meadow: { name: 'Sunmeadow', key: 65, mode: 'ion', e: 0.38, bar: 8, lead: 'flute', acc: 'arp4', accI: 'harp', bass: 'harp', pad: 'strings', passes: 2, rev: 0.3,
    chords: [1, 4, 1, 5, 6, 3, 4, 5, 1, 4, 6, 3, 4, 5, 1, 1],
    mel: "5:4 6:2 5:2 | 4:4 6:2 1':2 | 7:2 1':2 5:4 | 2':4 7:4 | 1':3 7:1 6:4 | 5:4 3:4 | 4:2 6:2 1':2 6:2 | 5:8 | 3':4 2':2 1':2 | 6:4 1':4 | 3':3 2':1 1':4 | 7:4 5:4 | 6:2 5:2 4:2 6:2 | 5:4 2:4 | 3:4 2:2 3:2 | 1:8" },
  hills: { vol: 1.3, name: 'Over the Hills', key: 69, mode: 'dor', e: 0.2, bar: 6, lead: 'reed', acc: 'arp68', accI: 'lute', bass: 'pizz', drums: 'x..o.o', passes: 2, rev: 0.2,
    chords: [1, 4, 1, 7, 1, 4, 5, 1, 3, 7, 4, 1, 3, 7, 5, 1],
    mel: "1:2 3:1 5:2 3:1 | 6:2 4:1 6:2 1':1 | 5:3 3:3 | 4:2 2:1 7,:3 | 1:2 3:1 5:2 1':1 | 2':2 1':1 6:3 | 7:2 6:1 5:2 4:1 | 3:3 1:3 | 5:2 7:1 1':2 7:1 | 2':3 7:3 | 1':2 6:1 4:2 6:1 | 5:6 | 3':2 2':1 1':2 7:1 | 2':2 1':1 7:2 6:1 | 5:2 7:1 2':3 | 1':6" },
  starfall: { vol: 1.3, name: 'Starfall', key: 64, mode: 'aeo', e: 0.34, bar: 6, lead: 'bell', acc: 'arp3', accI: 'harp', bass: 'harp', pad: 'choir', passes: 2, rev: 0.45,
    chords: [1, 6, 3, 7, 1, 6, 4, 5, 6, 7, 1, 3, 4, 6, 5, 1],
    mel: "5:4 3:2 | 3:2 1:2 6,:2 | 5:3 7:1 5:2 | 4:6 | 3:2 5:2 1':2 | 1':3 7:1 6:2 | 6:4 4:2 | 5:6 | 3':4 2':2 | 2':3 1':1 7:2 | 1':4 5:2 | 7:4 5:2 | 6:2 4:2 6:2 | 3:4 1:2 | 2:3 7,:1 5,:2 | 1:6" },
  mossway: { name: 'Mossway', key: 62, mode: 'dor', e: 0.3, bar: 8, lead: 'flute', low: true, acc: 'none', bass: 'pizz', pad: 'strings', passes: 2, rev: 0.35,
    chords: [1, 1, 7, 7, 4, 4, 1, 1, 1, 1, 7, 7, 4, 4, 1, 1],
    mel: "1:2 0:1 3:1 5:4 | 4:2 3:2 1:4 | 2:3 4:1 7,:4 | 1:2 7,:2 6,:4 | 6:3 5:1 4:2 6:2 | 1':4 6:4 | 5:2 4:2 3:2 2:2 | 1:8 | 5:2 0:1 6:1 1':4 | 7:2 6:2 5:4 | 4:3 2:1 4:4 | 2:2 1:2 7,:4 | 6:2 1':2 2':4 | 1':3 6:1 4:4 | 3:2 2:2 1:2 7,:2 | 1:8" },
  frost: { vol: 1.3, name: 'Frostreach', key: 59, mode: 'aeo', e: 0.36, bar: 8, lead: 'strings', acc: 'arp4', accI: 'bell', accSparse: true, bass: 'strings', pad: 'choir', passes: 2, rev: 0.5,
    chords: [1, 6, 7, 1, 4, 6, 5, 1, 1, 6, 7, 1, 4, 6, 5, 1],
    mel: "1':4 7:2 5:2 | 6:6 1':2 | 2':4 7:4 | 1':8 | 6:4 4:4 | 3:4 1:2 3:2 | 2:4 5:4 | 1:8 | 3':4 2':2 1':2 | 1':6 6:2 | 7:4 2':4 | 5:8 | 4:4 6:2 1':2 | 3':6 1':2 | 7:4 5:4 | 1':8" },
  cinder: { name: 'Cinder Waste', key: 52, mode: 'phr', e: 0.28, bar: 8, lead: 'reed', acc: 'none', bass: 'strings', pad: 'strings', drums: 'x..x..x.', passes: 2, rev: 0.35,
    chords: [1, 2, 1, 7, 1, 2, 6, 7, 1, 2, 1, 7, 1, 2, 6, 1],
    mel: "1:3 2:1 1:4 | 2:3 4:1 2:4 | 5:2 4:2 2:2 1:2 | 7,:6 0:2 | 1:2 3:2 5:4 | 6:3 5:1 4:4 | 3:2 1:2 3:2 6:2 | 2:8 | 5:3 6:1 5:4 | 4:2 6:2 2':4 | 1':3 7:1 6:2 5:2 | 4:8 | 3:2 2:2 1:4 | 2:3 4:1 6:4 | 3:2 2:2 1:2 7,:2 | 1:8" },
  deep: { vol: 1.3, name: 'Deep Stone', key: 48, mode: 'phr', e: 0.42, bar: 8, lead: 'choir', acc: 'none', bass: 'harp', pad: 'choir', drone: true, passes: 2, rev: 0.6,
    chords: [1, 1, 2, 1, 6, 6, 7, 1],
    mel: "0:4 5:4 | 6:2 5:2 0:4 | 0:2 4:4 2:2 | 1:8 | 0:4 3:4 | 2:2 1:2 6,:4 | 7,:4 0:2 2:2 | 1:8" },
  hollow: { name: 'The Hollow', key: 57, mode: 'hmin', e: 0.26, bar: 6, lead: 'flute', low: true, acc: 'arp3', accI: 'pizz', bass: 'pizz', pad: 'choir', passes: 2, rev: 0.45,
    chords: [1, 1, 5, 5, 6, 4, 5, 1, 1, 1, 5, 5, 6, 4, 5, 1],
    mel: "1:2 3:2 2:2 | 1:4 7,:2 | 7,:2 2:2 5:2 | 4:4 3:2 | 3:2 1:2 6,:2 | 4:3 3:1 2:2 | 7,:4 5,:2 | 1:6 | 5:2 6:2 5:2 | 3:4 0:2 | 7:2 6:2 5:2 | 4:6 | 6:2 5:2 3:2 | 4:2 2:2 6,:2 | 7,:3 1:1 2:2 | 1:6" },
  clash: { vol: 1.5, name: 'Clash of Steel', key: 62, mode: 'hmin', e: 0.16, bar: 8, lead: 'brass', acc: 'ost', accI: 'strings', bass: 'none', drums: 't.t.t.tt', passes: 1, loop: true, rev: 0.2,
    chords: [1, 1, 6, 5, 1, 1, 4, 5],
    mel: "1':2 1':1 7:1 1':2 5:2 | 6:2 5:2 4:2 5:2 | 6:3 1':1 6:2 3:2 | 7:4 5:4 | 1':2 1':1 2':1 3':2 1':2 | 5:4 3:2 4:2 | 6:3 4:1 2:2 4:2 | 5:6 0:2" }
};
var STINGERS = {
  victory: { key: 62, mode: 'ion', e: 0.14, notes: "1:1 3:1 5:1 1':3 0:1 5:1 1':4", lead: 'brass', chord: [1, 3, 5] },
  fall: { key: 57, mode: 'aeo', e: 0.4, notes: "5:2 4:2 3:2 2:2 1:6", lead: 'strings', chord: [1, 3, 5] }
};
TR.MUSIC_TRACKS = TRACKS;

/* ---------- reading the notes ---------- */
function midi(T, deg, oct) { var md = MODES[T.mode], d = deg - 1, o = Math.floor(d / 7); return T.key + md[((d % 7) + 7) % 7] + 12 * (o + (oct || 0)); }
function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
function parse(str) {
  var out = [], t = 0;
  str.replace(/\|/g, ' ').trim().split(/\s+/).forEach(function (tok) {
    var m = /^(\d)([',]*):(\d+)$/.exec(tok); if (!m) return; var oct = 0; m[2].split('').forEach(function (c) { oct += c === "'" ? 1 : -1; });
    var len = +m[3]; if (+m[1] > 0) out.push({ t: t, d: +m[1], oct: oct, len: len }); t += len;
  });
  out.total = t; return out;
}
Object.keys(TRACKS).forEach(function (k) { var T = TRACKS[k]; T.id = k; T.notes = parse(T.mel); T.bars = T.chords.length; });
Object.keys(STINGERS).forEach(function (k) { STINGERS[k].list = parse(STINGERS[k].notes); });
TR.musicCheck = function () { var r = {}; Object.keys(TRACKS).forEach(function (k) { var T = TRACKS[k]; r[k] = [T.notes.total, T.bars * T.bar]; }); return r; };

/* ---------- the instruments ---------- */
var A = null, bus = null, volG = null, dry = null, wet = null, noiseBuf = null, verb = null;
function setup(ctx, dest) {
  A = ctx; volG = ctx.createGain(); volG.gain.value = 0.6; volG.connect(dest); bus = ctx.createGain(); bus.gain.value = 1; bus.connect(volG);
  dry = ctx.createGain(); dry.gain.value = 1; dry.connect(bus);
  verb = ctx.createConvolver(); var len = Math.floor(ctx.sampleRate * 2.4), ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (var c = 0; c < 2; c++) { var ch = ir.getChannelData(c); for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  verb.buffer = ir; wet = ctx.createGain(); wet.gain.value = 0.25; verb.connect(wet); wet.connect(bus);
  var nl = Math.floor(ctx.sampleRate * 1); noiseBuf = ctx.createBuffer(1, nl, ctx.sampleRate); var nd = noiseBuf.getChannelData(0); for (i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
}
TR.musicSetup = setup;
function outs(node, send) { node.connect(dry); if (send !== false) node.connect(verb); }
function env(g, t, a, peak, hold, rel) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + Math.max(0, hold)); g.gain.exponentialRampToValueAtTime(0.0001, t + a + Math.max(0, hold) + rel); return t + a + Math.max(0, hold) + rel; }
function osc(type, f, t, end, detune) { var o = A.createOscillator(); o.type = type; o.frequency.value = f; if (detune) o.detune.value = detune; o.start(t); o.stop(end + 0.05); return o; }
function vibrato(o, f, t, depth, rate, delay, end) { var l = A.createOscillator(), lg = A.createGain(); l.frequency.value = rate; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * depth, t + delay + 0.25); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(end + 0.05); }
function noiseHit(t, dur, freq, type, vol, q) { var s = A.createBufferSource(); s.buffer = noiseBuf; var f = A.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 1; var g = A.createGain(); env(g, t, 0.002, vol, 0, dur); s.connect(f); f.connect(g); outs(g); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05); }
var I = {
  flute: function (t, f, d, v) { var g = A.createGain(), end = env(g, t, 0.07, v * 0.5, d - 0.1, 0.18); var o1 = osc('sine', f, t, end), o2 = osc('triangle', f, t, end); var g2 = A.createGain(); g2.gain.value = 0.25; o1.connect(g); o2.connect(g2); g2.connect(g); vibrato(o1, f, t, 0.006, 5.2, 0.25, end); vibrato(o2, f, t, 0.006, 5.2, 0.25, end); outs(g); noiseHit(t, 0.08, f * 2, 'bandpass', v * 0.05, 2); },
  reed: function (t, f, d, v) { var g = A.createGain(), end = env(g, t, 0.04, v * 0.32, d - 0.08, 0.12); var o = osc('square', f, t, end), lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(2600, f * 5); lp.Q.value = 2; vibrato(o, f, t, 0.005, 5.6, 0.2, end); o.connect(lp); lp.connect(g); outs(g); },
  lute: function (t, f, d, v) { var g = A.createGain(), dec = Math.min(d + 0.5, 1.4), end = env(g, t, 0.004, v * 0.42, 0, dec); var o = osc('sawtooth', f, t, end), o2 = osc('triangle', f * 2, t, end, 4), lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(Math.min(5000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.5), t + 0.3); var g2 = A.createGain(); g2.gain.value = 0.2; o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); outs(g); },
  harp: function (t, f, d, v) { var g = A.createGain(), end = env(g, t, 0.003, v * 0.5, 0, Math.max(1.2, Math.min(2.6, d + 1))); var o = osc('triangle', f, t, end), o2 = osc('sine', f * 2, t, end), g2 = A.createGain(); g2.gain.setValueAtTime(0.3, t); g2.gain.exponentialRampToValueAtTime(0.01, t + 0.6); o.connect(g); o2.connect(g2); g2.connect(g); outs(g); },
  pizz: function (t, f, d, v) { var g = A.createGain(), end = env(g, t, 0.004, v * 0.5, 0, 0.32); var o = osc('triangle', f, t, end), lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; o.connect(lp); lp.connect(g); outs(g); },
  bell: function (t, f, d, v) { var g = A.createGain(), end = env(g, t, 0.002, v * 0.34, 0, 2.6); [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function (p) { var o = osc('sine', f * p[0], t, end), pg = A.createGain(); pg.gain.setValueAtTime(p[1], t); pg.gain.exponentialRampToValueAtTime(0.001, t + 2.6 / p[0]); o.connect(pg); pg.connect(g); }); outs(g); },
  strings: function (t, f, d, v) { var g = A.createGain(), end = env(g, t, Math.min(0.3, d * 0.4), v * 0.22, d - Math.min(0.3, d * 0.4) - 0.05, 0.45); var lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(2200, f * 4); [-7, 7].forEach(function (dt) { var o = osc('sawtooth', f, t, end, dt); vibrato(o, f, t, 0.003, 5, 0.3, end); o.connect(lp); }); lp.connect(g); outs(g); },
  choir: function (t, f, d, v) { var g = A.createGain(), end = env(g, t, Math.min(0.6, d * 0.5), v * 0.2, d - Math.min(0.6, d * 0.5), 0.8); var bp = A.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 1100; bp.Q.value = 1.5; [-9, 0, 9].forEach(function (dt) { var o = osc('triangle', f, t, end, dt); o.connect(bp); }); bp.connect(g); outs(g); },
  brass: function (t, f, d, v) { var g = A.createGain(), end = env(g, t, 0.04, v * 0.3, d - 0.06, 0.12); var o = osc('sawtooth', f, t, end), lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(Math.min(3200, f * 6), t + 0.06); lp.frequency.linearRampToValueAtTime(Math.min(1800, f * 3.5), t + 0.25); o.connect(lp); lp.connect(g); outs(g); },
  drum: function (t, v) { var g = A.createGain(), end = env(g, t, 0.002, v * 0.6, 0, 0.35); var o = osc('sine', 110, t, end); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.2); o.connect(g); outs(g, false); noiseHit(t, 0.05, 700, 'lowpass', v * 0.12); },
  tamb: function (t, v) { noiseHit(t, 0.07, 6500, 'highpass', v * 0.1); },
  timp: function (t, f, v) { var g = A.createGain(), end = env(g, t, 0.003, v * 0.6, 0, 0.7); var o = osc('sine', f, t, end); o.frequency.setValueAtTime(f * 1.04, t); o.frequency.exponentialRampToValueAtTime(f * 0.94, t + 0.35); o.connect(g); outs(g); noiseHit(t, 0.12, 400, 'lowpass', v * 0.25); }
};

/* ---------- playing a piece ---------- */
// schedules one bar of a piece; returns nothing
function chordTones(T, deg, oct) { return [midi(T, deg, oct), midi(T, deg + 2, oct), midi(T, deg + 4, oct), midi(T, deg, oct + 1), midi(T, deg + 2, oct + 1), midi(T, deg + 4, oct + 1)]; }
var ARPS = { arp3: [0, 1, 2, 3, 2, 1], arp4: [0, 1, 2, 3, 4, 3, 2, 1], arp68: [0, 1, 2, 3, 2, 1], ost: [0, 2, 0, 2, 0, 2, 0, 3] };
function playBar(T, b, t0, vol) {
  var e = T.e, deg = T.chords[b % T.bars], bl = T.bar * e;
  // bass
  if (T.bass && T.bass !== 'none') {
    var bm = midi(T, deg, -2 + (T.key < 55 ? 1 : 0));
    if (T.bass === 'pizz') { for (var k = 0; k < T.bar; k += (T.bar === 6 ? 3 : 2)) I.pizz(t0 + k * e, hz(k % 4 === 2 && T.bar === 8 ? midi(T, deg + 4, -2 + (T.key < 55 ? 1 : 0)) : bm), e * 2, 0.75 * vol); }
    else I[T.bass](t0, hz(bm), bl, 0.7 * vol);
  }
  if (T.drone) I.choir(t0, hz(midi(T, 1, -1)), bl, 0.5 * vol);
  // sustained chord
  if (T.pad) { var ct = chordTones(T, deg, -1); [0, 1, 2].forEach(function (i) { I[T.pad](t0, hz(ct[i]), bl, 0.42 * vol); }); }
  // accompaniment
  var pat = ARPS[T.acc];
  if (pat) { var tones = chordTones(T, deg, T.acc === 'ost' ? -2 : -1); for (var s = 0; s < T.bar; s++) { if (T.accSparse && s % 2) continue; var n = pat[s % pat.length]; I[T.accI](t0 + s * e, hz(tones[n]), e * (T.acc === 'ost' ? 0.9 : 1.6), (s === 0 ? 0.62 : 0.48) * vol); } }
  // drums
  if (T.drums) for (var dI = 0; dI < T.drums.length; dI++) { var c = T.drums[dI], dt = t0 + dI * e; if (c === 'x') I.drum(dt, 0.7 * vol); else if (c === 'o') I.tamb(dt, 0.7 * vol); else if (c === 't') I.timp(dt, hz(midi(T, deg, -3 + (T.key < 55 ? 1 : 0))), (dI === 0 ? 0.9 : 0.6) * vol); }
  // melody notes that start in this bar
  var from = (b % T.bars) * T.bar, to = from + T.bar;
  T.notes.forEach(function (nt) { if (nt.t >= from && nt.t < to) I[T.lead](t0 + (nt.t - from) * e, hz(midi(T, nt.d, nt.oct + (T.low ? -1 : 0))), nt.len * e * 0.95, 0.85 * vol); });
}
TR.musicPlayBar = playBar;

/* ---------- the music director ---------- */
var cur = null, bar = 0, pass = 0, nextAt = 0, gapUntil = 0, wantK = '', fadeT = 0, lastFight = -99, ctxStarted = false, recent = {};
function context() {
  var p = G.p, m = G.map; if (!p || !m) return 'meadow';
  if (!p.dead && (G.now - lastFight < 6)) return 'clash';
  if (m.kind !== 'world') return m.theme === 'hollow' || m.theme === 'ember' ? 'hollow' : 'deep';
  if (G.inTown) return 'town';
  var night = TR.nightAmount ? TR.nightAmount() : 0; if (night > 0.55) return 'starfall';
  var b = m.b[Math.floor(p.y) * m.w + Math.floor(p.x)], B = TR.B;
  if (b === B.SNOW) return 'frost'; if (b === B.ASH || b === B.CRATER) return 'cinder'; if (b === B.AUTUMN || b === B.MOOR) return 'mossway'; if (b === B.FOREST || b === B.SWAMP || b === B.GROVE) return 'mossway';
  return 'wilds';
}
var POOLS = { town: ['market', 'hearth'], wilds: ['meadow', 'hills'], starfall: ['starfall'], frost: ['frost'], cinder: ['cinder'], mossway: ['mossway', 'hills'], deep: ['deep'], hollow: ['hollow'], clash: ['clash'] };
function pick(k) { var pool = POOLS[k] || ['meadow'], best = pool[0], bt = 1e9; pool.forEach(function (id) { var t = recent[id] || 0; if (t < bt) { bt = t; best = id; } }); recent[best] = G.now; return TRACKS[best]; }
function fighting() {
  var p = G.p, m = G.map; if (!p || !m || p.dead) return false;
  for (var i = 0; i < m.mobs.length; i++) { var e = m.mobs[i]; if (e.hp > 0 && !e.pet && e.M.ag !== 0 && e.st === 'chase' && Math.hypot(e.x - p.x, e.y - p.y) < 9) return true; }
  return false;
}
TR.musicNow = function () { return { piece: cur ? cur.name : null, context: wantK, gap: gapUntil > (A ? A.currentTime : 0) }; };
TR.musicTick = function (ac, dest, volume) {
  if (!ac) return;
  if (A !== ac) { setup(ac, dest); }
  if (fighting()) lastFight = G.now;
  var now = ac.currentTime, k = context();
  volG.gain.setTargetAtTime(volume, now, 0.15);
  wet.gain.setTargetAtTime(cur ? cur.rev : 0.3, now, 0.5);
  if (k !== wantK) {
    var old = wantK; wantK = k;
    if (cur && POOLS[k].indexOf(cur.id) < 0) {
      // fade out the piece that is playing, then start one for the new place
      bus.gain.cancelScheduledValues(now); bus.gain.setValueAtTime(bus.gain.value, now); bus.gain.linearRampToValueAtTime(0.0001, now + 1.2);
      cur = null; nextAt = now + 1.3; gapUntil = now + (k === 'clash' ? 1.3 : old === 'clash' ? 3 : 2.2);
    }
  }
  if (!cur) {
    if (now < gapUntil) return;
    cur = pick(wantK); bar = 0; pass = 0; nextAt = Math.max(nextAt, now + 0.1);
    bus.gain.cancelScheduledValues(now); bus.gain.setValueAtTime(0.0001, now); bus.gain.linearRampToValueAtTime(1, now + 0.6);
  }
  while (cur && nextAt < now + 0.6) {
    playBar(cur, bar, nextAt, cur.vol || 1);
    nextAt += cur.bar * cur.e; bar++;
    if (bar >= cur.bars) {
      bar = 0; pass++;
      if (!cur.loop && pass >= cur.passes) { gapUntil = nextAt + 1.5 + (wantK === 'clash' ? 0 : 8 + Math.random() * 14); cur = null; }
    }
  }
};
// short tunes for big moments
TR.musicStinger = function (id) {
  var S = STINGERS[id]; if (!A || !S) return; var t = A.currentTime + 0.05;
  S.list.forEach(function (n) { I[S.lead](t + n.t * S.e, hz(midi(S, n.d, n.oct)), n.len * S.e * 0.95, 0.9); });
  S.chord.forEach(function (d) { I.strings(t, hz(midi(S, d, -1)), S.list.total * S.e, 0.5); });
  if (id === 'victory') I.timp(t, hz(midi(S, 1, -2)), 1);
};
})();

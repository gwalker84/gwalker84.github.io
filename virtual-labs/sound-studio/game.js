/* Sound Studio game logic. Data (CH, MATS, MAT_IDS, V_AIR) is in data.js.
   Sound is made with the Web Audio API and kept soft: the loudest sound is capped (SAFE), every sound
   fades in and out, a playing sound stops by itself after 6 seconds, and the Mute button silences all of it. */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const say = t => { const s = $('say'); s.textContent = ''; setTimeout(() => { s.textContent = t; }, 30); };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ST_ = s => '★'.repeat(s) + '☆'.repeat(3 - s);
const fmtL = f => (V_AIR / f).toFixed(2) + ' m';

const GS = MWGame({ name: 'Sound Studio', key: 'sstudio', area: 'sci', site: 'Science Lab',
  where: () => cur ? (cur.free ? 'Free play studio' : `${CH[cur.ch].t}, step ${cur.i + 1} of ${CH[cur.ch].steps.length}`) : 'Session menu' });
GS.box($('save'));

let P = { stars: {} };
try { P = Object.assign(P, JSON.parse(localStorage.getItem('soundStudio1')) || {}); } catch (e) {}
function saveP() { try { localStorage.setItem('soundStudio1', JSON.stringify(P)); } catch (e) {} }
const totalStars = () => Object.values(P.stars).reduce((a, b) => a + b, 0);

/* ================= audio ================= */
const AU = {
  ctx: null, master: null, osc: null, og: null, stopT: null, SAFE: 0.14, ok: !!(window.AudioContext || window.webkitAudioContext),
  vol: 60, muted: false,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return true; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    try {
      this.ctx = new C();
      this.master = this.ctx.createGain();
      const lim = this.ctx.createDynamicsCompressor(); /* safety limiter: nothing gets past it loud */
      lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.1;
      this.master.connect(lim); lim.connect(this.ctx.destination); this.setMaster(); return true;
    } catch (e) { this.ok = false; return false; }
  },
  level() { return this.muted ? 0 : this.SAFE * this.vol / 100; },
  setMaster() { if (this.master) this.master.gain.setTargetAtTime(this.level(), this.ctx.currentTime, 0.03); },
  shapeGain(s) { return s === 'square' ? 0.45 : s === 'sawtooth' ? 0.55 : s === 'triangle' ? 0.9 : 1; },
  /* a continuous sound that follows the knobs */
  start(f, a, shape) {
    if (!this.init()) return false; this.stop(true);
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = shape || 'sine'; o.frequency.value = f; g.gain.value = 0;
    o.connect(g); g.connect(this.master); o.start();
    g.gain.setTargetAtTime((a / 10) * this.shapeGain(o.type), c.currentTime, 0.03);
    this.osc = o; this.og = g;
    clearTimeout(this.stopT); this.stopT = setTimeout(() => { this.stop(); if (B.playing) { B.playing = false; paintPlay(); } }, 6000);
    return true;
  },
  update(f, a, shape) {
    if (!this.osc) return; const t = this.ctx.currentTime;
    if (shape && this.osc.type !== shape) this.osc.type = shape;
    this.osc.frequency.setTargetAtTime(f, t, 0.02);
    this.og.gain.setTargetAtTime((a / 10) * this.shapeGain(this.osc.type), t, 0.03);
  },
  stop(now) {
    clearTimeout(this.stopT);
    if (!this.osc) return; const o = this.osc, g = this.og, t = this.ctx.currentTime;
    this.osc = null; this.og = null;
    g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, now ? 0.01 : 0.04);
    try { o.stop(t + (now ? 0.08 : 0.3)); } catch (e) {}
  },
  /* one short note */
  tone(f, a, dur, delay, shape) {
    if (!this.init() || a <= 0) return;
    const c = this.ctx, t0 = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = shape || 'sine'; o.frequency.value = f; g.gain.value = 0;
    o.connect(g); g.connect(this.master);
    const peak = (a / 10) * this.shapeGain(o.type);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + 0.03);
    g.gain.setValueAtTime(peak, t0 + Math.max(0.05, dur - 0.08)); g.gain.linearRampToValueAtTime(0, t0 + dur);
    o.start(t0); o.stop(t0 + dur + 0.05);
  },
  /* play samples made by fn(t) in -1..1 */
  buffer(fn, dur, a) {
    if (!this.init()) return;
    const c = this.ctx, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), fade = Math.floor(c.sampleRate * 0.03);
    for (let i = 0; i < n; i++) { let v = fn(i / c.sampleRate); const e = Math.min(1, i / fade, (n - i) / fade); d[i] = Math.max(-1, Math.min(1, v)) * e * (a / 10); }
    const s = c.createBufferSource(), g = c.createGain(); g.gain.value = 0.8; s.buffer = b; s.connect(g); g.connect(this.master); s.start();
  }
};
try { AU.vol = +(localStorage.getItem('ssVol') || 60); AU.muted = localStorage.getItem('ssMute') === '1'; } catch (e) {}
function paintSnd() {
  const m = $('mute');
  if (!AU.ok) { m.textContent = '🔇 Sound not available'; m.disabled = true; $('vol').disabled = true; return; }
  m.textContent = AU.muted ? '🔇 Muted (tap for sound)' : '🔊 Sound on (tap to mute)';
  m.setAttribute('aria-pressed', AU.muted ? 'true' : 'false'); $('vol').value = AU.vol;
}
$('mute').onclick = () => {
  AU.muted = !AU.muted; AU.init(); AU.setMaster(); try { localStorage.setItem('ssMute', AU.muted ? '1' : '0'); } catch (e) {} paintSnd();
  const st = cur && !cur.free && CH[cur.ch].steps[cur.i];
  if (st && st.t === 'match' && st.show === 'ear' && !B.lockF) render(); else if (BD.isConnected) syncBoard();
};
$('vol').oninput = e => { AU.vol = +e.target.value; AU.setMaster(); try { localStorage.setItem('ssVol', AU.vol); } catch (e2) {} };
paintSnd();
const canHear = () => AU.ok && !AU.muted;
document.addEventListener('visibilitychange', () => { if (document.hidden) { AU.stop(true); if (B.playing) { B.playing = false; paintPlay(); } } });

/* ================= the mixing board ================= */
const B = { f: 200, a: 5, view: 'wave', tgt: null, showTgt: false, hideMe: false, hideF: false, hideA: false, lockF: false, lockA: false,
  playing: false, shape: 'sine', energy: false, lambda: false, cup: null, free: false, tau: 0, ph: 0, onPlay: null, peeked: false, ear: false };
const BD = document.createElement('div'); BD.className = 'board';
BD.innerHTML = `<div class="top"><div class="tabs" role="group" aria-label="What the screen shows"><button type="button" data-v="wave">〰️ Wave graph</button><button type="button" data-v="air">🫧 Air particles</button></div><div class="legend" id="bLeg"></div></div>
<div class="scopebox"><canvas class="scope" id="scope" role="img" aria-label="Sound wave display"></canvas><div class="spk" id="spk" aria-hidden="true"></div><div class="scene hide" id="scene" aria-hidden="true"><span class="cup" id="cup">🥤</span><span class="shelf">shelf</span><span id="baby">😴</span></div></div>
<div class="reads" id="reads"><div><b id="rF"></b><small>pitch (frequency)</small></div><div><b id="rA"></b><small>loudness (amplitude)</small></div><div><b id="rL"></b><small>wavelength in air</small></div><div id="rEbox"><b id="rE"></b><small>energy</small><div class="ebar"><i id="eI"></i><span id="eMarks"></span></div></div></div>
<div class="knobs">
<div class="knob" id="kF"><label for="sF">🎵 Pitch <output id="oF"></output></label><div class="ctl"><button type="button" data-k="f" data-d="-1" aria-label="Lower the pitch">−</button><input type="range" id="sF" min="100" max="800" step="10"><button type="button" data-k="f" data-d="1" aria-label="Raise the pitch">+</button></div><small>low ← frequency → high</small></div>
<div class="knob" id="kA"><label for="sA">🔈 Loudness <output id="oA"></output></label><div class="ctl"><button type="button" data-k="a" data-d="-1" aria-label="Quieter">−</button><input type="range" id="sA" min="0" max="10" step="1"><button type="button" data-k="a" data-d="1" aria-label="Louder">+</button></div><small>quiet ← amplitude → loud</small></div>
</div>
<div class="row shapes hide" id="shapes" role="group" aria-label="Tone color"><span style="font-size:13px;color:#cfc8ea">Tone color:</span><button type="button" data-s="sine">Smooth</button><button type="button" data-s="triangle">Soft</button><button type="button" data-s="square">Buzzy</button><button type="button" data-s="sawtooth">Bright</button></div>
<div class="playrow"><button type="button" class="me" id="bPlay" aria-pressed="false">▶ Play my sound</button><button type="button" class="tg" id="bTg">🎯 Hear target</button><button type="button" class="peek" id="bPeek">👀 Peek</button></div>
<div class="keys hide" id="keys" role="group" aria-label="Note keys"></div>`;
const bq = s => BD.querySelector(s);
const NOTES = [['C', 262], ['D', 294], ['E', 330], ['F', 349], ['G', 392], ['A', 440], ['B', 494], ['C', 523], ['D', 587], ['E', 659], ['F', 698], ['G', 784]];
bq('#keys').innerHTML = NOTES.map((n, i) => `<button type="button" data-n="${i}">${n[0]}<br><small>${n[1]}</small></button>`).join('');
bq('#keys').onclick = e => { const b = e.target.closest('button[data-n]'); if (!b) return; const f = NOTES[+b.dataset.n][1]; B.f = f; syncBoard(); if (B.playing) AU.update(B.f, B.a, B.shape); else AU.tone(f, Math.max(1, B.a), 0.5, 0, B.shape); flash(); };
bq('.tabs').onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; B.view = b.dataset.v; syncBoard(); };
bq('#shapes').onclick = e => { const b = e.target.closest('button[data-s]'); if (!b) return; B.shape = b.dataset.s; syncBoard(); if (B.playing) AU.update(B.f, B.a, B.shape); };
function setK(k, v) {
  if (k === 'f') { if (B.lockF) return; B.f = Math.max(100, Math.min(800, Math.round(v / 10) * 10)); }
  else { if (B.lockA) return; B.a = Math.max(0, Math.min(10, Math.round(v))); }
  syncBoard(); if (B.playing) AU.update(B.f, B.a, B.shape); if (B.onChange) B.onChange();
}
bq('#sF').oninput = e => setK('f', +e.target.value);
bq('#sA').oninput = e => setK('a', +e.target.value);
bq('.knobs').onclick = e => { const b = e.target.closest('button[data-k]'); if (!b) return; const k = b.dataset.k, d = +b.dataset.d; setK(k, k === 'f' ? B.f + d * 10 : B.a + d); };
bq('#bPlay').onclick = () => {
  if (B.playing) { B.playing = false; AU.stop(); paintPlay(); return; }
  B.playing = true; AU.start(B.f, B.a, B.shape); paintPlay();
  if (!canHear()) say('Sound is off, but you can still watch the wave.');
  if (B.onPlay) B.onPlay();
};
bq('#bTg').onclick = () => {
  if (!B.tgt) return; if (B.playing) { B.playing = false; AU.stop(true); paintPlay(); }
  AU.tone(B.tgt.f, B.tgt.a, 1.2); B.tgtFlash = performance.now();
  if (!canHear()) say('Sound is muted. Turn sound on to hear the target.');
};
bq('#bPeek').onclick = () => { if (B.peeked) return; B.peeked = true; B.showTgt = true; if (B.onPeek) B.onPeek(); syncBoard(); };
function paintPlay() { const b = bq('#bPlay'); b.textContent = B.playing ? '⏹ Stop my sound' : '▶ Play my sound'; b.setAttribute('aria-pressed', B.playing ? 'true' : 'false'); bq('#spk').classList.toggle('on', B.playing); }
function flash() { B.keyFlash = performance.now(); }
function syncBoard() {
  BD.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === B.view ? 'true' : 'false'));
  BD.querySelectorAll('#shapes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === B.shape ? 'true' : 'false'));
  bq('#sF').value = B.f; bq('#sA').value = B.a;
  bq('#sF').disabled = B.lockF; bq('#sA').disabled = B.lockA;
  bq('#kF').classList.toggle('lock', B.lockF); bq('#kA').classList.toggle('lock', B.lockA);
  bq('#kF').querySelectorAll('button').forEach(b => b.disabled = B.lockF); bq('#kA').querySelectorAll('button').forEach(b => b.disabled = B.lockA);
  bq('#oF').textContent = B.hideF ? '? Hz' : B.f + ' Hz'; bq('#oA').textContent = B.hideA ? '?' : String(B.a);
  bq('#sF').setAttribute('aria-valuetext', B.hideF ? 'hidden' : B.f + ' hertz'); bq('#sA').setAttribute('aria-valuetext', B.hideA ? 'hidden' : 'loudness ' + B.a);
  bq('#rF').textContent = B.hideF ? '?' : B.f + ' Hz'; bq('#rA').textContent = B.hideA ? '?' : String(B.a);
  bq('#rL').textContent = B.hideF ? '?' : fmtL(B.f);
  bq('#rEbox').classList.toggle('hide', !B.energy); bq('#reads').style.gridTemplateColumns = B.energy ? '' : 'repeat(3,minmax(0,1fr))';
  const E = B.a * B.a; bq('#rE').textContent = E + ' units'; bq('#eI').style.width = E + '%';
  bq('#eMarks').innerHTML = (B.eMarks || []).map(v => `<u style="left:calc(${v}% - 1px)"></u>`).join('');
  const hasT = !!B.tgt && !B.free;
  bq('#bTg').classList.toggle('hide', !hasT); bq('#bPeek').classList.toggle('hide', !(B.ear && !B.showTgt && canHear()));
  bq('#shapes').classList.toggle('hide', !B.free); bq('#keys').classList.toggle('hide', !B.free);
  bq('#scene').classList.toggle('hide', !B.cup);
  const leg = [];
  if (!B.hideMe) leg.push('<span><i></i>your sound</span>');
  if (B.tgt && B.showTgt) leg.push('<span><i class="t"></i>target</span>');
  if (B.view === 'wave') leg.push('<span>screen = 0.01 s</span>'); else leg.push('<span>ruler in meters</span>');
  bq('#bLeg').innerHTML = leg.join('');
  bq('#scope').setAttribute('aria-label', (B.view === 'wave' ? 'Wave graph. ' : 'Air particles. ') + (B.hideMe ? '' : `Your sound: ${B.hideF ? 'pitch hidden' : B.f + ' hertz'}, loudness ${B.hideA ? 'hidden' : B.a}. `) + (B.tgt && B.showTgt ? 'A dashed target wave is shown.' : ''));
  drawNow = true;
}
/* opts: view, f, a, tgt, show ('ghost'|'nums'|'ear'), hideMe, hideNums, hideF, lockF, lockA, energy, lambda, cup, free, marks */
function mountBoard(host, o) {
  o = o || {};
  if (B.playing) { B.playing = false; AU.stop(true); }
  Object.assign(B, { view: o.view || 'wave', tgt: o.tgt || null, hideMe: !!o.hideMe, lockF: !!o.lockF, lockA: !!o.lockA, energy: !!o.energy, lambda: !!o.lambda,
    cup: o.cup || null, free: !!o.free, onPlay: o.onPlay || null, onChange: o.onChange || null, onPeek: o.onPeek || null, eMarks: o.marks || [], peeked: false });
  if (o.f != null) B.f = o.f; if (o.a != null) B.a = o.a;
  B.ear = o.show === 'ear'; B.showTgt = !!o.tgt && (o.show !== 'ear' || !canHear()) && o.show !== 'nums';
  if (o.tgt && o.show === 'nums') B.showTgt = false;
  if (o.hideMe) B.showTgt = true;
  B.hideF = !!(o.hideNums || o.hideF); B.hideA = !!o.hideNums;
  if (!B.free) B.shape = 'sine';
  host.appendChild(BD); paintPlay(); syncBoard(); sizeCanvas();
}

/* ---------- drawing ---------- */
const cv = bq('#scope'), cx = cv.getContext('2d');
let drawNow = true, lastT = 0, CW = 0, CH_ = 0, DPR = 1;
function sizeCanvas() {
  const w = cv.clientWidth; if (!w) return false;
  DPR = Math.min(2, window.devicePixelRatio || 1);
  if (w !== CW) { CW = w; CH_ = Math.round(w * 7 / 16); cv.width = Math.round(CW * DPR); cv.height = Math.round(CH_ * DPR); drawNow = true; }
  return true;
}
addEventListener('resize', () => { CW = 0; sizeCanvas(); drawDig(); drawCopies(); });
const WAVE = {
  sine: p => Math.sin(p),
  triangle: p => { const x = ((p / (2 * Math.PI)) % 1 + 1) % 1; return x < 0.25 ? 4 * x : x < 0.75 ? 2 - 4 * x : 4 * x - 4; },
  square: p => Math.sin(p) >= 0 ? 1 : -1,
  sawtooth: p => { const x = ((p / (2 * Math.PI)) % 1 + 1) % 1; return 2 * x - 1; }
};
function fancy() { return !document.body.classList.contains('gfx-simple'); }
function drawWave(W, H) {
  const L = 34, R = 10, T = 12, Bm = 24, pw = W - L - R, ph = H - T - Bm, mid = T + ph / 2;
  cx.strokeStyle = '#1d2a44'; cx.lineWidth = 1;
  for (let i = 0; i <= 10; i++) { const x = L + pw * i / 10; cx.beginPath(); cx.moveTo(x, T); cx.lineTo(x, T + ph); cx.stroke(); }
  for (let j = -2; j <= 2; j++) { const y = mid + j * ph / 4; cx.beginPath(); cx.moveTo(L, y); cx.lineTo(L + pw, y); cx.stroke(); }
  cx.strokeStyle = '#2f4470'; cx.beginPath(); cx.moveTo(L, mid); cx.lineTo(L + pw, mid); cx.stroke();
  cx.fillStyle = '#8fa0c8'; cx.font = '12px Lexend,system-ui,sans-serif'; cx.textAlign = 'center';
  [0, 5, 10].forEach(i => { cx.textAlign = i ? i === 10 ? 'right' : 'center' : 'left'; cx.fillText(i + ' ms', L + pw * i / 10 + (i === 10 ? 4 : i ? 0 : -4), H - 7); }); cx.textAlign = 'center';
  cx.save(); cx.translate(12, mid); cx.rotate(-Math.PI / 2); cx.fillText('amplitude', 0, 0); cx.restore();
  const line = (f, a, fn, style, width, dash, glow) => {
    if (a <= 0) { cx.strokeStyle = style; cx.lineWidth = width; cx.setLineDash(dash || []); cx.beginPath(); cx.moveTo(L, mid); cx.lineTo(L + pw, mid); cx.stroke(); cx.setLineDash([]); return; }
    cx.save(); cx.strokeStyle = style; cx.lineWidth = width; cx.setLineDash(dash || []); cx.lineJoin = 'round';
    if (glow && fancy()) { cx.shadowColor = style; cx.shadowBlur = 10; }
    cx.beginPath();
    const n = Math.max(200, Math.round(pw));
    for (let i = 0; i <= n; i++) { const t = (i / n) * 0.01 + B.tau, y = mid - fn(2 * Math.PI * f * t) * (a / 10) * ph * 0.46, x = L + pw * i / n; i ? cx.lineTo(x, y) : cx.moveTo(x, y); }
    cx.stroke(); cx.restore();
  };
  if (B.tgt && B.showTgt) line(B.tgt.f, B.tgt.a, WAVE.sine, '#3fe0ef', 3, [9, 7], false);
  if (!B.hideMe) line(B.f, B.a, WAVE[B.shape] || WAVE.sine, B.playing ? '#ff5fb0' : '#d9579b', B.playing ? 3.5 : 3, null, B.playing);
}
function drawAir(W, H) {
  const L = 14, R = 14, T = 14, Bm = 40, pw = W - L - R, ph = H - T - Bm, M = 4, rows = 6, cols = 64, sp = M / cols;
  const f = B.hideMe && B.tgt ? B.tgt.f : B.f, a = B.hideMe && B.tgt ? B.tgt.a : B.a, lam = V_AIR / f, D = 0.9 * sp * (a / 10);
  const x2p = x => L + (x / M) * pw;
  const lamTop = B.lambda ? 22 : 0;
  for (let r = 0; r < rows; r++) {
    const y = T + lamTop + (ph - lamTop) * (r + 0.5) / rows;
    for (let c = 0; c <= cols; c++) {
      const x0 = c * sp + (r % 2 ? sp / 2 : 0); if (x0 > M) continue;
      const arg = 2 * Math.PI * (x0 - 0.2) / lam + Math.PI / 2 - B.ph;
      const x = x0 + D * Math.sin(arg), comp = Math.max(0, -Math.cos(arg)) * (a / 10);
      const k = Math.round(comp * 255);
      cx.fillStyle = `rgb(${143 + (k * 112 >> 8)},${160 - (k * 65 >> 8)},${200 - (k * 24 >> 8)})`;
      cx.beginPath(); cx.arc(x2p(x), y, 2.7 + 1.5 * comp, 0, 7); cx.fill();
    }
  }
  /* ruler */
  const ry = H - Bm + 8; cx.strokeStyle = '#8fa0c8'; cx.fillStyle = '#8fa0c8'; cx.lineWidth = 1.5; cx.font = '12px Lexend,system-ui,sans-serif'; cx.textAlign = 'center';
  cx.beginPath(); cx.moveTo(L, ry); cx.lineTo(L + pw, ry); cx.stroke();
  for (let i = 0; i <= 40; i++) { const x = x2p(i / 10), h = i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 3; cx.beginPath(); cx.moveTo(x, ry); cx.lineTo(x, ry + h); cx.stroke(); if (i % 10 === 0) cx.fillText(i / 10 + ' m', Math.min(Math.max(x, L + 12), L + pw - 12), ry + 24); }
  /* wavelength bracket between two compressions */
  if (B.lambda && a > 0) {
    let xc = 0.2 + (lam * (B.ph)) / (2 * Math.PI); xc = ((xc % lam) + lam) % lam;
    while (xc + lam > M && xc - lam >= 0) xc -= lam;
    if (xc + lam <= M) {
      const y = T + 9, xa = x2p(xc), xb = x2p(xc + lam);
      cx.strokeStyle = '#ffd23f'; cx.fillStyle = '#ffd23f'; cx.lineWidth = 2;
      cx.beginPath(); cx.moveTo(xa, y + 6); cx.lineTo(xa, y - 4); cx.moveTo(xb, y + 6); cx.lineTo(xb, y - 4); cx.moveTo(xa, y); cx.lineTo(xb, y); cx.stroke();
      cx.setLineDash([3, 4]); cx.strokeStyle = '#ffd23f88'; cx.beginPath(); cx.moveTo(xa, y + 6); cx.lineTo(xa, H - Bm); cx.moveTo(xb, y + 6); cx.lineTo(xb, H - Bm); cx.stroke(); cx.setLineDash([]);
      const lbl = B.hideF ? 'wavelength' : 'wavelength ' + lam.toFixed(2) + ' m', tw = cx.measureText(lbl).width + 10, mx = (xa + xb) / 2;
      cx.fillStyle = '#070b16'; cx.fillRect(mx - tw / 2, y - 8, tw, 16); cx.fillStyle = '#ffd23f'; cx.fillText(lbl, mx, y + 4);
    }
  }
}
function draw() {
  if (!BD.isConnected || !sizeCanvas()) return;
  const W = CW, H = CH_;
  cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.clearRect(0, 0, W, H);
  if (fancy()) { const g = cx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.7); g.addColorStop(0, '#0d1530'); g.addColorStop(1, '#05070f'); cx.fillStyle = g; } else cx.fillStyle = '#070b16';
  cx.fillRect(0, 0, W, H);
  if (B.view === 'wave') drawWave(W, H); else drawAir(W, H);
  const s = bq('#spk'); const kf = B.keyFlash && performance.now() - B.keyFlash < 500;
  s.style.transform = (B.playing || kf) && !RM ? `scale(${1 + 0.05 * (B.a / 10) * Math.sin(performance.now() / 18)})` : '';
  if (B.cup) {
    const E = B.a * B.a, on = B.playing;
    bq('#cup').classList.toggle('fall', on && E >= B.cup.lo);
    bq('#baby').textContent = on && E >= B.cup.hi ? '😭' : '😴';
  }
}
function loop(t) {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  const dt = Math.min(0.1, (t - (lastT || t)) / 1000); lastT = t;
  const moving = B.playing || (B.keyFlash && performance.now() - B.keyFlash < 500) || (B.tgtFlash && performance.now() - B.tgtFlash < 1300);
  if (moving) { const sp = RM ? 0.25 : 1; B.tau += dt * 0.0016 * sp; B.ph += dt * 2 * Math.PI * 0.55 * sp; drawNow = true; }
  if (drawNow) { drawNow = false; draw(); }
}
requestAnimationFrame(loop);

/* ================= game flow ================= */
let cur = null, stepTimer = null;
function hud() {
  const C = CH[cur.ch];
  return `<div class="hud"><span class="pill">${C.e} ${esc(C.t)}</span><span class="pill">Step ${cur.i + 1} of ${C.steps.length}</span><span class="pill" title="Slips cost stars">Slips: ${cur.miss}</span></div>`;
}
function grade(ok, code) {
  const k = cur.i; if (cur.first[k] !== undefined) return; cur.first[k] = ok;
  GS.answer(code || CH[cur.ch].steps[k].code, ok);
}
function slip() { cur.miss++; const p = $('stage').querySelector('.hud .pill:last-child'); if (p) p.textContent = 'Slips: ' + cur.miss; }
function nextBtn(label) { return `<div class="row end"><button type="button" id="nx">${label || 'Next →'}</button></div>`; }
function wireNext(enabled) { const b = $('nx'); if (!b) return; b.disabled = !enabled; b.onclick = () => { cur.i++; cur.order = null; render(); window.scrollTo({ top: Math.max(0, $('stage').offsetTop - 10), behavior: RM ? 'auto' : 'smooth' }); }; }

function start(ch) { AU.init(); cur = { ch, i: 0, miss: 0, first: {}, order: null }; render(); side(); window.scrollTo({ top: 0 }); }
function render() {
  if (!cur) return menu();
  if (cur.free) return freePlay();
  clearTimeout(stepTimer); AU.stop(true); if (B.playing) { B.playing = false; paintPlay(); }
  const C = CH[cur.ch]; if (cur.i >= C.steps.length) return finish();
  const st = C.steps[cur.i];
  ({ info: stInfo, match: stMatch, quiz: stQuiz, vacuum: stVacuum, booth: stBooth, build: stBuild, sample: stSample, copy: stCopy })[st.t](st);
  side();
}

/* ---- info ---- */
function stInfo(st) {
  $('stage').innerHTML = hud() + `<h2>${esc(st.h)}</h2><p>${st.p}</p><div id="bh"></div>` + nextBtn();
  let played = !st.needPlay;
  if (st.board) mountBoard($('bh'), Object.assign({ onPlay: () => { if (!played) { played = true; wireNext(true); } } }, st.board));
  wireNext(played);
}

/* ---- board tasks: tgt, energy, cup, wl ---- */
function stMatch(st) {
  const kind = st.kind || 'tgt';
  const noSoundNote = st.show === 'ear' && !canHear() ? `<p class="k">🔇 Sound is ${AU.ok ? 'muted' : 'not available on this device'}, so the target wave is shown instead.</p>` : '';
  $('stage').innerHTML = hud() + `<h2>${esc(st.h)}</h2><div class="goal">${st.p}</div>${noSoundNote}<div id="bh"></div><div id="fb"></div><div class="row end"><button type="button" id="ck">✔ Check</button></div>`;
  const marks = kind === 'energy' ? [st.E] : kind === 'cup' ? [st.lo, st.hi] : [];
  let played = false;
  mountBoard($('bh'), { f: st.start.f, a: st.start.a, tgt: kind === 'tgt' ? st.tgt : null, show: st.show, hideNums: st.hideNums, hideF: kind === 'wl' && st.hideNums,
    lockF: st.lockF, lockA: st.lockA, energy: st.energy, lambda: st.lambda, view: st.view || (kind === 'wl' ? 'air' : 'wave'), marks, cup: kind === 'cup' ? { lo: st.lo, hi: st.hi } : null,
    onPlay: () => { played = true; }, onPeek: () => { slip(); say('Peeking costs a little of your score. The target is the dashed wave.'); } });
  if (kind === 'wl' && st.hideNums) { B.hideA = false; syncBoard(); }
  $('ck').onclick = () => {
    const r = check(st, kind, played), fb = $('fb');
    grade(r.ok, st.code);
    if (!r.ok) { slip(); fb.innerHTML = `<div class="fb no"><b class="not">Not yet.</b> ${r.msg}</div>`; fb.firstChild.classList.add('shake'); say('Not yet. ' + r.msg.replace(/<[^>]+>/g, '')); return; }
    if (B.playing) { B.playing = false; AU.stop(); paintPlay(); }
    if (kind === 'tgt' && st.tgt) { B.showTgt = true; B.hideF = false; B.hideA = false; }
    B.lockF = B.lockA = true; syncBoard();
    fb.innerHTML = `<div class="fb ok"><b class="okt">Matched!</b> ${r.msg}</div>`;
    if (kind === 'tgt') AU.tone(B.f, B.a, 0.5);
    say('Matched! ' + r.msg.replace(/<[^>]+>/g, ''));
    $('ck').outerHTML = `<button type="button" id="nx">Next →</button>`; wireNext(true); $('nx').focus();
  };
}
function check(st, kind, played) {
  const f = B.f, a = B.a;
  if (kind === 'energy') {
    const E = a * a;
    if (E === st.E) return { ok: true, msg: `Amplitude ${a} × ${a} = ${E} units.` };
    return { ok: false, msg: E < st.E ? `The meter reads ${E} units. You need more energy: turn the loudness up.` : `The meter reads ${E} units. That is too much: turn the loudness down.` };
  }
  if (kind === 'cup') {
    const E = a * a;
    if (!played) return { ok: false, msg: 'Press <b>Play my sound</b> first to test it on the cup.' };
    if (E < st.lo) return { ok: false, msg: `${E} units is not enough energy to move the cup. Turn it up.` };
    if (E >= st.hi) return { ok: false, msg: `${E} units woke the baby! Turn it down a little.` };
    return { ok: true, msg: `Amplitude ${a} gives ${a} × ${a} = ${E} units: enough to move the cup, but under ${st.hi}.` };
  }
  if (kind === 'wl') {
    const lam = V_AIR / f, err = Math.abs(lam - st.L) / st.L;
    if (err <= 0.05) return { ok: true, msg: `${f} Hz gives a wavelength of 343 ÷ ${f} = ${lam.toFixed(2)} m.` };
    return { ok: false, msg: lam > st.L ? 'The compressions are too far apart. Raise the pitch to squeeze them closer.' : 'The compressions are too close together. Lower the pitch to spread them out.' };
  }
  const t = st.tgt, ear = st.show === 'ear';
  const tf = ear ? Math.max(20, 0.06 * t.f) : Math.max(10, 0.03 * t.f), ta = ear ? 1 : 0;
  const okF = Math.abs(f - t.f) <= tf, okA = Math.abs(a - t.a) <= ta;
  if (okF && okA) return { ok: true, msg: `The target was ${t.f} Hz at loudness ${t.a}.` };
  const bits = [];
  if (!okF) bits.push(f > t.f ? 'Your pitch is <b>too high</b>' + (ear ? '' : ' (too many waves)') + '.' : 'Your pitch is <b>too low</b>' + (ear ? '' : ' (too few waves)') + '.');
  else bits.push('Your pitch is right.');
  if (!okA) bits.push(a > t.a ? 'Your sound is <b>too loud</b>' + (ear ? '' : ' (too tall)') + '.' : 'Your sound is <b>too quiet</b>' + (ear ? '' : ' (too short)') + '.');
  else bits.push('Your loudness is right.');
  return { ok: false, msg: bits.join(' ') };
}

/* ---- quiz ---- */
function stQuiz(st) {
  if (!cur.order) cur.order = shuffle(st.o.map((_, i) => i));
  $('stage').innerHTML = hud() + `<h2>Check question</h2><div id="bh"></div><p><b>${esc(st.q)}</b></p><div class="opts" id="opts">${cur.order.map(i => `<button type="button" data-o="${i}">${esc(st.o[i])}</button>`).join('')}</div><div id="qfb"></div>`;
  if (st.board) { const b = st.board; mountBoard($('bh'), Object.assign({ lockF: true, lockA: true }, b, { f: b.f != null ? b.f : (b.tgt ? b.tgt.f : 300), a: b.a != null ? b.a : (b.tgt ? b.tgt.a : 5) })); }
  $('opts').onclick = e => {
    const b = e.target.closest('button[data-o]'); if (!b || b.disabled) return;
    const ok = +b.dataset.o === st.a; grade(ok, st.code);
    if (!ok) { slip(); b.classList.add('no', 'shake'); b.disabled = true; $('qfb').innerHTML = '<div class="fb no"><b class="not">Not quite.</b> Think about what you saw on the board and try another answer.</div>'; say('Not quite. Try another answer.'); return; }
    b.classList.add('ok'); $('opts').querySelectorAll('button').forEach(x => x.disabled = true);
    $('qfb').innerHTML = `<div class="fb ok"><b class="okt">Yes!</b> ${esc(st.ex)}</div>` + nextBtn(); wireNext(true); say('Correct. ' + st.ex); $('nx').focus();
  };
}

/* ---- vacuum jar ---- */
function stVacuum(st) {
  let air = 100, heardFull = false, heardEmpty = false, playing = false, shown = false;
  $('stage').innerHTML = hud() + `<h2>${esc(st.h)}</h2><div class="goal">${st.p}</div>
<div class="jar" id="jar"></div>
<div class="vk"><label for="air">🫙 Air in the jar <output id="airO">100%</output></label>
<div class="vctl"><button type="button" class="g" id="pump">⛽ Pump air out</button><input type="range" id="air" min="0" max="100" step="10" value="100" aria-label="Air in the jar, percent"><button type="button" class="g" id="vent">🌬️ Let air in</button></div></div>
<div class="row"><button type="button" id="vplay">🔔 Play the speaker</button><span class="k" id="vmeter"></span></div><div id="vfb"></div>` + nextBtn();
  const paint = () => {
    const n = Math.round(air * 0.7), dots = [];
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 70; i++) { const x = 70 + rnd() * 160, y = 60 + rnd() * 150; if (i < n) dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#9fb3de"/>`); }
    const vis = playing ? air / 100 : 0;
    const rings = [0, 1, 2].map(i => `<circle cx="150" cy="150" r="${120 + i * 22}" fill="none" stroke="#ff5fb0" stroke-width="3" opacity="${(vis * (0.8 - i * 0.22)).toFixed(2)}"/>`).join('');
    $('jar').innerHTML = `<svg viewBox="0 0 300 280" class="boothsvg" role="img" aria-label="Speaker in a glass jar with ${air} percent of the air left">
${rings}<path d="M60 250 V70 Q60 40 100 40 H200 Q240 40 240 70 V250 Z" fill="#7fc8e822" stroke="#bfe6f5" stroke-width="4"/>
<rect x="40" y="250" width="220" height="16" rx="4" fill="#5a536f"/>${dots.join('')}
<g transform="translate(150 175)"><rect x="-26" y="-32" width="52" height="64" rx="8" fill="#2b2440" stroke="#ece8fb" stroke-width="2"/><circle r="18" fill="#15111f" stroke="#ece8fb" stroke-width="2"${playing ? ' class="vib"' : ''}/><circle r="6" fill="#3a3350"/></g>
<line x1="240" y1="200" x2="275" y2="200" stroke="#ece8fb" stroke-width="5"/><text x="150" y="24" text-anchor="middle">${air}% air left</text></svg>`;
    $('airO').textContent = air + '%'; $('air').value = air;
    $('vmeter').textContent = playing ? `Sound heard outside the jar: ${air === 0 ? 'none' : air + '%'}` : '';
    const done = heardFull && heardEmpty;
    wireNext(done);
    if (done && !shown) { shown = true; grade(true); $('vfb').innerHTML = '<div class="fb ok"><b class="okt">You saw it!</b> With no air in the jar, the speaker still vibrates but no sound gets out.</div>'; }
  };
  const setAir = v => { air = Math.max(0, Math.min(100, v)); if (playing) { AU.update(400, 7 * Math.sqrt(air / 100)); if (air === 0) heardEmpty = true; } paint(); };
  $('pump').onclick = () => setAir(air - 10); $('vent').onclick = () => setAir(air + 10); $('air').oninput = e => setAir(+e.target.value);
  $('vplay').onclick = () => {
    clearTimeout(stepTimer);
    if (playing) { playing = false; AU.stop(); $('vplay').textContent = '🔔 Play the speaker'; paint(); return; }
    playing = true; AU.start(400, 7 * Math.sqrt(air / 100)); $('vplay').textContent = '⏹ Stop the speaker';
    if (air >= 80) heardFull = true; if (air === 0) heardEmpty = true;
    stepTimer = setTimeout(() => { if (!$('vplay')) return; playing = false; $('vplay').textContent = '🔔 Play the speaker'; paint(); }, 6000);
    if (!heardEmpty && air > 0) say('Now pump the air out while it plays.');
    paint();
  };
  $('vfb').innerHTML = '<p class="k">Play the speaker with the jar full of air, then pump all the air out while it plays.</p>';
  paint();
}

/* ---- booth: test materials ---- */
function boothSVG(m, anim) {
  const M = MATS[m], r = M.r, t = M.t, a = M.a, w = v => 2 + v * 0.14;
  const cls = anim ? ' class="go"' : '';
  return `<svg viewBox="0 0 400 200" class="boothsvg" role="img" aria-label="Sound hitting a ${esc(M.n)}: ${r}% reflected, ${a}% absorbed, ${t}% transmitted">
<style>.go path{stroke-dasharray:400;stroke-dashoffset:400;animation:dr 1s forwards}.go .p2{animation-delay:.45s}.go .p3{animation-delay:.9s}@keyframes dr{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.go path{animation:none;stroke-dashoffset:0}}</style>
<rect x="0" y="0" width="200" height="200" fill="#151a30"/><rect x="216" y="0" width="184" height="200" fill="#111527"/>
<text x="100" y="20" text-anchor="middle">Studio</text><text x="308" y="20" text-anchor="middle">Next room</text>
<g transform="translate(30 100)"><rect x="-16" y="-24" width="32" height="48" rx="6" fill="#2b2440" stroke="#ece8fb"/><circle r="11" fill="#15111f" stroke="#ece8fb"/></g>
<rect x="196" y="28" width="24" height="160" rx="4" fill="${M.c}" stroke="#0008"/>
${a > 20 ? `<text x="208" y="200" text-anchor="middle" font-size="11">🔥</text>` : ''}
<g${cls} fill="none" stroke-linecap="round">
<path class="p1" d="M52 80 H190" stroke="#ff5fb0" stroke-width="16"/>
<path class="p2" d="M190 122 H60" stroke="#ffd23f" stroke-width="${w(r)}" opacity="${r ? 1 : 0}"/>
<path class="p3" d="M226 80 H360" stroke="#3fe0ef" stroke-width="${w(t)}" opacity="${t ? 1 : 0}"/>
</g>
<text x="120" y="70" text-anchor="middle">100% in</text><text x="120" y="150" text-anchor="middle" fill="#ffd23f">${r}% reflected</text>
<text x="300" y="70" text-anchor="middle" fill="#3fe0ef">${t}% transmitted</text><text x="300" y="130" text-anchor="middle" font-size="26">${t >= 30 ? '👂' : t >= 10 ? '🙉' : '😌'}</text>
<text x="208" y="16" text-anchor="middle" fill="#c9a2ff" font-size="12">${a}% absorbed</text></svg>`;
}
function playSplit(r, t) { const f = 440, A = 7; AU.tone(f, A, 0.35, 0); if (r > 0) AU.tone(f, A * Math.sqrt(r / 100), 0.35, 0.5); if (t > 0) AU.tone(f, A * Math.sqrt(t / 100), 0.5, 1.05); }
function stBooth(st) {
  cur.tested = cur.tested || {}; let sel = cur.boothSel || 'foam';
  const paint = anim => {
    const M = MATS[sel], n = Object.keys(cur.tested).length;
    $('stage').innerHTML = hud() + `<h2>${esc(st.h)}</h2><div class="goal">${st.p}</div>
<div class="mats" id="mats">${MAT_IDS.map(id => `<button type="button" data-m="${id}" aria-pressed="${id === sel}" class="${cur.tested[id] ? 'done' : ''}"><span class="e">${MATS[id].e}</span>${esc(MATS[id].n)}</button>`).join('')}</div>
${boothSVG(sel, anim)}
<div class="split">${cur.tested[sel] ? `<div><b>${M.r}%</b><small>🔁 reflected</small></div><div><b>${M.a}%</b><small>🟪 absorbed</small></div><div><b>${M.t}%</b><small>➡️ transmitted</small></div>` : '<div style="grid-column:1/-1"><small>Press Send sound to test this material.</small></div>'}</div>
<div class="row"><button type="button" id="send">🔊 Send sound at the ${esc(M.n.toLowerCase())}</button><span class="k">Tested ${n} of ${st.need}${n >= st.need ? ' ✓' : ''}</span></div>
<p class="k">You hear three sounds: the speaker, the echo (reflected), then what reaches the next room (transmitted). Numbers are rounded for the game.</p>` + nextBtn();
    $('mats').onclick = e => { const b = e.target.closest('button[data-m]'); if (!b) return; sel = cur.boothSel = b.dataset.m; paint(false); };
    $('send').onclick = () => { cur.tested[sel] = 1; playSplit(M.r, M.t); paint(true); say(`${M.n}: ${M.r} percent reflected, ${M.a} percent absorbed, ${M.t} percent transmitted.`); if (Object.keys(cur.tested).length >= st.need) grade(true); };
    wireNext(n >= st.need);
  };
  paint(false);
}
/* ---- build the two-layer wall ---- */
function stBuild(st) {
  let L1 = cur.b1 || 'glass', L2 = cur.b2 || 'paper';
  const opts = sel => MAT_IDS.map(id => `<option value="${id}"${id === sel ? ' selected' : ''}>${MATS[id].e} ${esc(MATS[id].n)}</option>`).join('');
  $('stage').innerHTML = hud() + `<h2>${esc(st.h)}</h2><div class="goal">${st.p}</div>
<div class="layers"><label>Inside layer (faces the singer)<select id="l1">${opts(L1)}</select></label><label>Outside layer (faces the neighbor)<select id="l2">${opts(L2)}</select></label></div>
<div id="wall"></div><div class="split" id="nums"></div>
<div class="row"><button type="button" class="g" id="test">🔊 Test the wall</button></div><div id="fb"></div><div class="row end"><button type="button" id="ck">✔ Check</button></div>`;
  const calc = () => { const a = MATS[L1], b = MATS[L2]; return { echo: a.r, leak: Math.round(a.t * b.t) / 100 }; };
  const paint = () => {
    const a = MATS[L1], b = MATS[L2], c = calc();
    $('wall').innerHTML = `<svg viewBox="0 0 400 150" class="boothsvg" role="img" aria-label="Two layer wall: ${esc(a.n)} inside, ${esc(b.n)} outside">
<rect x="0" y="0" width="175" height="150" fill="#151a30"/><rect x="235" y="0" width="165" height="150" fill="#111527"/>
<text x="88" y="18" text-anchor="middle">🎤 Booth</text><text x="318" y="18" text-anchor="middle">🏠 Neighbor</text>
<rect x="175" y="24" width="30" height="120" fill="${a.c}" stroke="#0008"/><rect x="205" y="24" width="30" height="120" fill="${b.c}" stroke="#0008"/>
<text x="190" y="140" text-anchor="middle" font-size="18">${a.e}</text><text x="220" y="140" text-anchor="middle" font-size="18">${b.e}</text>
<path d="M30 60 H168" stroke="#ff5fb0" stroke-width="12" stroke-linecap="round"/><path d="M168 96 H40" stroke="#ffd23f" stroke-width="${2 + c.echo * 0.12}" stroke-linecap="round"/>
<path d="M242 60 H372" stroke="#3fe0ef" stroke-width="${Math.max(1, 1 + c.leak * 0.5)}" stroke-linecap="round"/>
<text x="100" y="120" text-anchor="middle" fill="#ffd23f">echo ${c.echo}%</text><text x="318" y="90" text-anchor="middle" fill="#3fe0ef">heard ${c.leak}%</text></svg>`;
    $('nums').innerHTML = `<div><b style="color:${c.echo <= 20 ? 'var(--ok)' : 'var(--no)'}">${c.echo}%</b><small>echo in the booth (goal: 20% or less)</small></div><div><b style="color:${c.leak <= 3 ? 'var(--ok)' : 'var(--no)'}">${c.leak}%</b><small>reaches the neighbor (goal: 3% or less)</small></div><div><b>${a.t}% × ${b.t}%</b><small>passes layer 1, then layer 2</small></div>`;
  };
  $('l1').onchange = e => { L1 = cur.b1 = e.target.value; paint(); $('fb').innerHTML = ''; };
  $('l2').onchange = e => { L2 = cur.b2 = e.target.value; paint(); $('fb').innerHTML = ''; };
  $('test').onclick = () => { const c = calc(); playSplit(c.echo, c.leak); };
  $('ck').onclick = () => {
    const c = calc(), ok = c.echo <= 20 && c.leak <= 3; grade(ok, st.code);
    if (!ok) {
      slip(); const m = [];
      if (c.echo > 20) m.push(`The ${MATS[L1].n.toLowerCase()} reflects ${c.echo}% of the sound back at the singer. Try an inside layer that <b>absorbs</b> more.`);
      if (c.leak > 3) m.push(`${c.leak}% still reaches the neighbor. Use layers that <b>transmit</b> less sound.`);
      $('fb').innerHTML = `<div class="fb no"><b class="not">Not yet.</b> ${m.join(' ')}</div>`; say('Not yet. ' + m.join(' ').replace(/<[^>]+>/g, '')); return;
    }
    $('fb').innerHTML = `<div class="fb ok"><b class="okt">Booth soundproofed!</b> The ${esc(MATS[L1].n.toLowerCase())} absorbs most of the sound so the echo is only ${c.echo}%, and only ${MATS[L1].t}% × ${MATS[L2].t}% = ${c.leak}% gets through both layers.</div>`;
    say('Booth soundproofed!'); $('l1').disabled = $('l2').disabled = true;
    $('ck').outerHTML = `<button type="button" id="nx">Next →</button>`; wireNext(true); $('nx').focus();
  };
  paint();
}

/* ---- digital sampling ---- */
const SAMPLES = [2, 4, 8, 16, 32, 64];
function matchPct(N) { let e = 0, s = 0; const M = 4000; for (let i = 0; i < M; i++) { const p = i / M, k = Math.floor(p * N), v = Math.sin(2 * Math.PI * p), h = Math.sin(2 * Math.PI * (k + 0.5) / N); e += (v - h) ** 2; s += v * v; } return Math.max(0, Math.round(100 * (1 - Math.sqrt(e / s)))); }
let digN = 4;
function drawDig() {
  const c = $('digc'); if (!c) return; const w = c.clientWidth; if (!w) return; const h = Math.round(w * 7 / 16), d = Math.min(2, devicePixelRatio || 1);
  c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  g.fillStyle = '#070b16'; g.fillRect(0, 0, w, h);
  const L = 14, R = 14, mid = h / 2, amp = h * 0.38, cyc = 2, pw = w - L - R, X = p => L + pw * p / cyc, Y = v => mid - v * amp;
  g.strokeStyle = '#1d2a44'; g.beginPath(); g.moveTo(L, mid); g.lineTo(L + pw, mid); g.stroke();
  g.strokeStyle = '#3fe0ef'; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath();
  for (let i = 0; i <= 400; i++) { const p = cyc * i / 400; i ? g.lineTo(X(p), Y(Math.sin(2 * Math.PI * p))) : g.moveTo(X(p), Y(Math.sin(2 * Math.PI * p))); }
  g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#ff9f3f'; g.lineWidth = 3; g.beginPath();
  const n = digN * cyc;
  for (let k = 0; k < n; k++) { const v = Math.sin(2 * Math.PI * (k + 0.5) / digN), x0 = X(k / digN), x1 = X((k + 1) / digN); k ? g.lineTo(x0, Y(v)) : g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); }
  g.stroke();
  if (digN <= 32) { g.fillStyle = '#ffd23f'; for (let k = 0; k < n; k++) { const v = Math.sin(2 * Math.PI * (k + 0.5) / digN); g.beginPath(); g.arc(X((k + 0.5) / digN), Y(v), digN > 16 ? 2.5 : 4.5, 0, 7); g.fill(); } }
}
function stSample(st) {
  if (!cur.dig) { cur.dig = 1; digN = 4; }
  $('stage').innerHTML = hud() + `<h2>${esc(st.h)}</h2><div class="goal">${st.p}</div>
<canvas class="dig" id="digc" role="img" aria-label="Real wave and digital copy"></canvas>
<div class="row" style="font-size:13px;color:var(--mut)"><span><b style="color:#3fe0ef">- - -</b> real (analog) wave</span><span><b style="color:#ff9f3f">▬</b> digital copy</span><span><b style="color:#ffd23f">●</b> samples</span></div>
<p><b>Samples per wave:</b></p><div class="sbtns" id="sn" role="group" aria-label="Samples per wave">${SAMPLES.map(n => `<button type="button" class="g" data-n="${n}" style="min-height:44px;min-width:54px">${n}</button>`).join('')}</div>
<div class="split" style="grid-template-columns:1fr 1fr"><div><b id="mp"></b><small>match with the real wave</small></div><div><b id="ns"></b><small>numbers to store each second (for a 220 Hz note)</small></div></div>
<div class="row"><button type="button" class="g" id="hr">🎵 Hear the real sound</button><button type="button" class="g" id="hc">💾 Hear the copy</button></div><div id="fb"></div><div class="row end"><button type="button" id="ck">✔ Check</button></div>`;
  const paint = () => {
    $('sn').querySelectorAll('button').forEach(b => { const on = +b.dataset.n === digN; b.setAttribute('aria-pressed', on); b.style.background = on ? '#ffd23f' : ''; b.style.color = on ? '#231a00' : ''; b.style.borderColor = on ? '#ffd23f' : ''; });
    const m = matchPct(digN); $('mp').textContent = m + '%'; $('mp').style.color = m >= st.goal ? 'var(--ok)' : ''; $('ns').textContent = (digN * 220).toLocaleString(); drawDig();
  };
  $('sn').onclick = e => { const b = e.target.closest('button[data-n]'); if (!b) return; digN = +b.dataset.n; paint(); $('fb').innerHTML = ''; };
  $('hr').onclick = () => AU.tone(220, 6, 1);
  $('hc').onclick = () => { const f = 220, N = digN; AU.buffer(t => { const k = Math.floor(t * f * N); return Math.sin(2 * Math.PI * (k + 0.5) / N); }, 1, N <= 4 ? 4 : 6); };
  $('ck').onclick = () => {
    const m = matchPct(digN), ok = m >= st.goal; grade(ok, st.code);
    if (!ok) { slip(); $('fb').innerHTML = `<div class="fb no"><b class="not">Not yet.</b> A ${m}% match leaves big steps. Take more samples for each wave.</div>`; say(`Not yet. ${m} percent. Take more samples.`); return; }
    $('fb').innerHTML = `<div class="fb ok"><b class="okt">Recorded!</b> ${digN} samples per wave gives a ${m}% match. More samples = a closer copy, but more numbers to store.</div>`; say('Recorded!');
    $('ck').outerHTML = `<button type="button" id="nx">Next →</button>`; wireNext(true); $('nx').focus();
  };
  paint();
}

/* ---- copy machine ---- */
let CP = { a: 0, d: 0 };
const DNUMS = [0, 71, 100, 71, 0, -71, -100, -71];
function noiseAt(i, copies) { let v = 0; for (let c = 1; c <= copies; c++) { const s = Math.sin(i * 12.9898 + c * 78.233) * 43758.5453; v += ((s - Math.floor(s)) - 0.5) * 0.24; } return v; }
function drawCopies() {
  [['ca', CP.a, true], ['cd', CP.d, false]].forEach(([id, n, analog]) => {
    const c = $(id); if (!c) return; const w = c.clientWidth; if (!w) return; const h = Math.round(w / 2), d = Math.min(2, devicePixelRatio || 1);
    c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    g.fillStyle = '#070b16'; g.fillRect(0, 0, w, h); const mid = h / 2, amp = h * 0.36;
    g.strokeStyle = analog ? '#3fe0ef' : '#ffd23f'; g.lineWidth = 2.5; g.beginPath();
    for (let i = 0; i <= 240; i++) { const p = 2 * i / 240, v = Math.sin(2 * Math.PI * p) + (analog ? noiseAt(i, n) : 0), x = 8 + (w - 16) * i / 240, y = mid - v * amp; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.fillStyle = '#ece8fb'; g.font = '13px Lexend,system-ui,sans-serif'; g.fillText(n ? 'Copy ' + n : 'Original', 10, 18);
  });
}
function stCopy(st) {
  CP = cur.cp || (cur.cp = { a: 0, d: 0 });
  $('stage').innerHTML = hud() + `<h2>${esc(st.h)}</h2><div class="goal">${st.p}</div>
<div class="copies"><div class="c"><b>📼 Cassette tape (analog)</b><canvas id="ca" role="img" aria-label="Tape copy wave"></canvas><p class="k" id="ta"></p><div class="row"><button type="button" id="mA">📠 Make a copy</button><button type="button" class="g" id="pA">▶ Play</button></div></div>
<div class="c"><b>💾 Digital file</b><canvas id="cd" role="img" aria-label="Digital copy wave"></canvas><p class="nums" id="td"></p><div class="row"><button type="button" id="mD">📠 Make a copy</button><button type="button" class="g" id="pD">▶ Play</button></div></div></div>
<div id="fb"></div>` + nextBtn();
  const paint = () => {
    $('ta').textContent = CP.a ? `Copy ${CP.a} of ${st.need}: each copy adds a little hiss (noise) on top of the last one.` : 'The original recording.';
    $('td').textContent = (CP.d ? `Copy ${CP.d} of ${st.need}: ` : 'Original numbers: ') + DNUMS.join(', ') + (CP.d ? '  ✓ same numbers' : '');
    $('mA').disabled = CP.a >= st.need; $('mD').disabled = CP.d >= st.need; drawCopies();
    const done = CP.a >= st.need && CP.d >= st.need; wireNext(done);
    if (done && !$('fb').innerHTML) { grade(true); $('fb').innerHTML = '<div class="fb ok"><b class="okt">Compare them!</b> Copy 5 on tape is fuzzy and hissy. Copy 5 of the digital file has exactly the same numbers as the original.</div>'; }
  };
  $('mA').onclick = () => { CP.a++; paint(); say('Tape copy ' + CP.a); };
  $('mD').onclick = () => { CP.d++; paint(); say('Digital copy ' + CP.d + '. Same numbers.'); };
  $('pA').onclick = () => { const n = CP.a; AU.buffer(t => { const s = Math.sin(t * 91234.5 + Math.floor(t * 8000)) * 43758.5453; return Math.sin(2 * Math.PI * 262 * t) * 0.8 + ((s - Math.floor(s)) - 0.5) * 0.35 * n; }, 1.2, 5); };
  $('pD').onclick = () => AU.tone(262, 5, 1.2);
  paint();
}

/* ---- finish a session ---- */
function finish() {
  if (B.playing) { B.playing = false; AU.stop(); }
  const C = CH[cur.ch], st = cur.miss <= 1 ? 3 : cur.miss <= 4 ? 2 : 1, prev = P.stars[C.id] || 0;
  P.stars[C.id] = Math.max(prev, st); saveP(); GS.run(`${C.t}: ${st}/3 stars`);
  const nx = cur.ch + 1 < CH.length ? cur.ch + 1 : -1, all = CH.every(c => P.stars[c.id]);
  const legend = totalStars() >= CH.length * 3;
  $('stage').innerHTML = `<div class="cert"><div class="big">${C.e}</div><h2>${esc(C.t)} complete!</h2><p class="stars" style="font-size:34px">${ST_(st)}</p>
<p>${cur.miss === 0 ? 'A perfect session: no slips at all!' : `You had ${cur.miss} slip${cur.miss === 1 ? '' : 's'}. ${st < 3 ? 'Play again for more stars.' : 'Great work.'}`}</p>
${all ? `<p><b>${legend ? '🏆 Studio Legend! You earned every star in the studio.' : '🎉 You finished every session in the studio!'}</b></p>` : ''}
<div class="row" style="justify-content:center">${nx >= 0 ? `<button type="button" id="nxs">Next session: ${CH[nx].e} ${esc(CH[nx].t)} →</button>` : ''}<button type="button" class="g" id="again">↻ Play again</button><button type="button" class="g" id="menu">🎛️ All sessions</button></div></div>`;
  if (nx >= 0) $('nxs').onclick = () => start(nx);
  $('again').onclick = () => start(cur.ch); $('menu').onclick = menu;
  say(`${C.t} complete. ${st} stars.`); side();
}

/* ---- free play ---- */
function freePlay() {
  cur = { free: true };
  $('stage').innerHTML = `<div class="hud"><span class="pill">🎹 Free play studio</span></div><h2>Free play studio</h2><p>Play the note keys, change the tone color, and watch your sound in both views. Nothing is scored here.</p><div id="bh"></div><div class="row"><button type="button" class="g" id="menu">← All sessions</button></div>`;
  mountBoard($('bh'), { free: true, f: 440, a: 5, view: 'wave' });
  $('menu').onclick = menu; side();
}

/* ---- menu ---- */
function menu() {
  if (B.playing) { B.playing = false; AU.stop(true); }
  cur = null;
  const next = CH.findIndex(c => !P.stars[c.id]);
  $('stage').innerHTML = `<h2>Welcome to the Sound Studio</h2><p>You are the new sound engineer. Learn how sound waves work, then use the board to match the band's sounds, soundproof the booth and record their song.</p>
<p class="k">⭐ Stars earned: <b>${totalStars()} of ${CH.length * 3}</b>${totalStars() >= CH.length * 3 ? ' · 🏆 Studio Legend' : ''}</p>
<div class="chaps">${CH.map((c, i) => `<button type="button" data-c="${i}" class="${i === next ? 'next' : ''}"><span class="e">${c.e}</span><b>${i + 1}. ${esc(c.t)}</b><small>${esc(c.blurb)}</small><span class="std">${esc(c.std)}</span><span class="stars">${ST_(P.stars[c.id] || 0)}</span></button>`).join('')}
<button type="button" id="fp"><span class="e">🎹</span><b>Free play studio</b><small>Play notes, try tone colors and explore both views. No score.</small></button></div>`;
  $('stage').querySelector('.chaps').onclick = e => { const b = e.target.closest('button[data-c]'); if (b) start(+b.dataset.c); };
  $('fp').onclick = () => { AU.init(); freePlay(); };
  side();
}

/* ---- side panel ---- */
function side() {
  const s = $('side');
  if (!cur) {
    s.innerHTML = `<h3>How to play</h3><ul><li>🎵 <b>Pitch</b> knob = <b>frequency</b> (how many waves each second).</li><li>🔈 <b>Loudness</b> knob = <b>amplitude</b> (how tall the wave is).</li><li>▶ <b>Play my sound</b> to hear it. 🎯 <b>Hear target</b> plays the sound to match.</li><li>Fewer slips = more stars.</li></ul>
<h3>Sound tips</h3><p>Sounds are soft and stop after 6 seconds. Use 🔇 Mute at the top any time. No sound? You can still play: every task can be done by watching the waves.</p>
<details><summary>For teachers</summary><ul><li><b>6.PS4.2</b> (6th weeks 6 to 8): Sound Check (sound needs a medium), Sound Booth (reflect, absorb, transmit).</li><li><b>8.PS4.1</b> (7th/8th week 13): Match the Wave, Energy Meter (energy = amplitude², same pitch), Wavelength Lab (wavelength = 343 ÷ frequency).</li><li><b>8.PS4.2</b> (week 14): Sound Booth.</li><li><b>8.PS4.3</b> (week 16): Go Digital (sampling, analog vs digital copies).</li></ul><p>Signed-in scores save to your results sheet with each answer tagged by standard. Material numbers are rounded for the game.</p></details>`;
    return;
  }
  if (cur.free) { s.innerHTML = `<h3>Try this</h3><ul><li>Play C, then the next C up. The high C has twice the frequency.</li><li>Switch to <b>Air particles</b> and play a low note, then a high note. Which has the longer wavelength?</li><li>Try each tone color at the same pitch. The pitch stays the same, but the wave's shape changes.</li></ul>`; return; }
  const C = CH[cur.ch];
  s.innerHTML = `<h3>${C.e} ${esc(C.t)}</h3><p class="k">${esc(C.std)}</p><h3 style="margin-top:8px">Key words</h3><ul>${C.words.map(w => `<li><b>${esc(w[0])}:</b> ${esc(w[1])}</li>`).join('')}</ul>
<details><summary>Sound rules</summary><ul><li>Louder = bigger amplitude = more energy.</li><li>Higher pitch = higher frequency = shorter wavelength.</li><li>Wavelength = 343 ÷ frequency (in air).</li><li>Sound needs a medium (solid, liquid or gas).</li></ul></details>
<div class="row"><button type="button" class="g" id="quit">← All sessions</button></div>`;
  $('quit').onclick = () => { if (cur.i > 0 && cur.i < C.steps.length && !confirm('Leave this session? Your progress in it will be lost.')) return; menu(); };
}

menu();

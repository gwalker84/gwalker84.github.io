/* Shared helpers for Mr. Walker's Virtual Labs */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ink = () => getComputedStyle(document.body).color;
const acc = () => getComputedStyle(document.body).getPropertyValue('--hd').trim() || '#0b4f5c';

/* Station tabs: <nav><a href="#id"> + <main><section id> */
function stations(onShow) {
  const list = [...document.querySelectorAll('main>section')];
  const ids = list.map(s => s.id);
  const show = () => {
    let id = location.hash.slice(1); if (!ids.includes(id)) id = ids[0];
    list.forEach(s => s.classList.toggle('on', s.id === id));
    document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + id));
    window.dispatchEvent(new Event('resize'));
    if (onShow) onShow(id);
  };
  addEventListener('hashchange', show); show();
}

/* Canvas sized to its box at device pixel ratio. Calls draw() on resize. */
function fit(cv, draw) {
  const cx = cv.getContext('2d');
  const f = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const d = devicePixelRatio || 1; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    cx.setTransform(d, 0, 0, d, 0, 0); cv.W = w; cv.H = h; if (draw) draw();
  };
  cv.W = cv.clientWidth || 600; cv.H = cv.clientHeight || 340;
  new ResizeObserver(f).observe(cv);
  return cx;
}

/* Line chart. series: [{pts:[[x,y],...], color, dash, label}] ; o: {xmin,xmax,ymin,ymax,xl,yl,xstep,ystep} */
function chart(cv, series, o) {
  const cx = cv.getContext('2d'), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  const d = devicePixelRatio || 1;
  if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, h);
  const col = ink(), L = 42, B = 34, T = 10, R = 12, pw = w - L - R, ph = h - T - B;
  const xmin = o.xmin || 0, ymin = o.ymin || 0, xs = v => L + (v - xmin) / (o.xmax - xmin) * pw, ys = v => T + ph - (v - ymin) / (o.ymax - ymin) * ph;
  cx.font = '12px Lexend,sans-serif'; cx.fillStyle = col; cx.strokeStyle = col;
  const ystep = o.ystep || (o.ymax - ymin) / 4, xstep = o.xstep || (o.xmax - xmin) / 5;
  cx.globalAlpha = .22; cx.lineWidth = 1;
  for (let v = ymin; v <= o.ymax + 1e-9; v += ystep) { cx.beginPath(); cx.moveTo(L, ys(v)); cx.lineTo(L + pw, ys(v)); cx.stroke(); }
  cx.globalAlpha = 1; cx.textAlign = 'right';
  for (let v = ymin; v <= o.ymax + 1e-9; v += ystep) cx.fillText(+v.toFixed(1), L - 6, ys(v) + 4);
  cx.textAlign = 'center';
  const skip = w < 420 ? 2 : 1; let k = 0;
  for (let v = xmin; v <= o.xmax + 1e-9; v += xstep) { if (k++ % skip === 0) cx.fillText(+v.toFixed(1), xs(v), T + ph + 15); }
  if (o.xl) cx.fillText(o.xl, L + pw / 2, h - 3);
  if (o.yl) { cx.save(); cx.translate(11, T + ph / 2); cx.rotate(-Math.PI / 2); cx.fillText(o.yl, 0, 0); cx.restore(); }
  for (const s of series) {
    if (!s.pts || s.pts.length < 1) continue;
    cx.strokeStyle = s.color; cx.lineWidth = s.dash ? 2 : 3; cx.setLineDash(s.dash ? [6, 5] : []);
    cx.beginPath(); s.pts.forEach(([x, y], i) => { const X = xs(x), Y = ys(clamp(y, ymin, o.ymax)); i ? cx.lineTo(X, Y) : cx.moveTo(X, Y); }); cx.stroke();
    if (s.dots) { cx.fillStyle = s.color; s.pts.forEach(([x, y]) => { cx.beginPath(); cx.arc(xs(x), ys(y), 4, 0, 7); cx.fill(); }); }
  }
  cx.setLineDash([]);
}

/* Animation loop with dt in seconds, paused when tab hidden */
function loop(fn) {
  let last = performance.now();
  const t = n => { const dt = Math.min(0.05, (n - last) / 1000); last = n; fn(dt); requestAnimationFrame(t); };
  requestAnimationFrame(t);
}

/* Horizontal bar rows: items [{name, v, max, color, txt}] */
function bars(el, items) {
  el.innerHTML = items.map(b => `<div class="bar"><span>${b.name}</span><span class="t"><i style="width:${clamp(b.v / b.max * 100, 0, 100)}%;background:${b.color}"></i></span><span class="n">${b.txt ?? Math.round(b.v)}</span></div>`).join('');
}

/* Ball drawn with a soft highlight */
function ball(cx, x, y, r, c) {
  const g = cx.createRadialGradient(x - r * .35, y - r * .35, 1, x, y, r);
  g.addColorStop(0, '#ffffffcc'); g.addColorStop(.35, c); g.addColorStop(1, c);
  cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
}

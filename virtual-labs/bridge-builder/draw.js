/* Bridge Builder drawings: the site (banks, water, towers), the pieces, the joints and the loads. Original cartoon art. */
"use strict";
const SC = 24; /* SVG units per meter */
function geom(site) {
  const top = Math.max(site.ymax, site.towers || 0) + (site.scene === "lines" ? 4 : 3);
  const G = { X0: -6, X1: site.span + 6, Ytop: top, Ybot: site.water - 3 };
  G.W = (G.X1 - G.X0) * SC; G.H = (G.Ytop - G.Ybot) * SC;
  G.px = x => +((x - G.X0) * SC).toFixed(2); G.py = y => +((G.Ytop - y) * SC).toFixed(2);
  G.bed = site.water - 2.4;
  return G;
}
function hexMix(a, b, t) {
  const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
/* Graphics: Fancy scenery for the still parts of the site. Only changes how the picture looks. */
function bbFancy() { return !!(window.WLGfx && WLGfx.q.fancy); }
function bbRnd(n) { let s = n * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function siteFancyDefs(G) {
  return `<defs>
<radialGradient id="bbSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8d6" stop-opacity=".95"/><stop offset=".35" stop-color="#fff1b0" stop-opacity=".55"/><stop offset="1" stop-color="#fff1b0" stop-opacity="0"/></radialGradient>
<linearGradient id="bbHillF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--grass)"/><stop offset="1" style="stop-color:var(--hill)"/></linearGradient>
<linearGradient id="bbBankL" x1="0" y1="0" x2="1" y2="0"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<linearGradient id="bbBankR" x1="1" y1="0" x2="0" y2="0"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<linearGradient id="bbDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#001a33" stop-opacity=".35"/></linearGradient>
<pattern id="bbSoil" patternUnits="userSpaceOnUse" width="${SC * 4}" height="${SC * 2}">${(() => { const r = bbRnd(3); let p = ""; for (let i = 0; i < 26; i++) { const x = r() * SC * 4, y = r() * SC * 2, rr = 1 + r() * 2.6; p += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(rr * 1.4).toFixed(1)}" ry="${rr.toFixed(1)}" fill="${r() < .5 ? "#000" : "#fff"}" opacity="${(.06 + r() * .1).toFixed(2)}"/>`; } return p; })()}</pattern>
</defs>`;
}
function siteSky(site, G) {
  const r = bbRnd(site.span + 7); let g = "";
  g += `<circle cx="${(G.W * .8).toFixed(0)}" cy="${(SC * 2.2).toFixed(0)}" r="${SC * 3.2}" fill="url(#bbSun)"/><circle cx="${(G.W * .8).toFixed(0)}" cy="${(SC * 2.2).toFixed(0)}" r="${SC * .9}" fill="#fff6cf"/>`;
  for (let i = 0; i < 4; i++) {
    const cx = (i + .3 + r() * .5) * G.W / 4, cy = SC * (1.2 + r() * 2.2), w = SC * (1.6 + r() * 1.4);
    g += `<g class="bbCloud" style="animation-delay:-${(r() * 40).toFixed(1)}s" opacity="${(.75 + r() * .2).toFixed(2)}"><ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${(w * 1.3).toFixed(0)}" ry="${(w * .42).toFixed(0)}" style="fill:var(--bbcloud,#fff)"/><ellipse cx="${(cx - w * .45).toFixed(0)}" cy="${(cy - w * .22).toFixed(0)}" rx="${(w * .55).toFixed(0)}" ry="${(w * .45).toFixed(0)}" style="fill:var(--bbcloud,#fff)"/><ellipse cx="${(cx + w * .35).toFixed(0)}" cy="${(cy - w * .3).toFixed(0)}" rx="${(w * .7).toFixed(0)}" ry="${(w * .55).toFixed(0)}" style="fill:var(--bbcloud,#fff)"/><ellipse cx="${cx.toFixed(0)}" cy="${(cy + w * .2).toFixed(0)}" rx="${(w * 1.3).toFixed(0)}" ry="${(w * .16).toFixed(0)}" fill="#b9cde0" opacity=".45"/></g>`;
  }
  return g;
}
/* far hill line plus trees on it */
function siteHills(site, G) {
  const px = G.px, py = G.py, s = site, r = bbRnd(s.span); let g = "";
  if (s.scene === "canyon") return g;
  g += `<path d="M0 ${py(2.6)} Q${px(s.span * .35)} ${py(5.6)} ${px(s.span * .7)} ${py(3.4)} T${G.W} ${py(4.2)} L${G.W} ${py(-1)} L0 ${py(-1)} Z" style="fill:var(--hill)" opacity=".45"/>`;
  return g;
}
function siteTrees(site, G) {
  const px = G.px, py = G.py, s = site, r = bbRnd(s.span + 3); let g = "";
  if (s.scene === "canyon") return g;
  const hill = x => { /* rough height of the near hill */ const t = (x - G.X0) / (G.X1 - G.X0); return 1.6 + Math.sin(t * Math.PI * 1.6 + .4) * 1.1; };
  for (let i = 0; i < 9; i++) {
    const x = G.X0 + r() * (G.X1 - G.X0), y = .3 + r() * .9, h = .7 + r() * .6;
    g += `<path d="M${px(x)} ${py(y)} v${SC * .25}" stroke="#5b3a1e" stroke-width="2" opacity=".7"/><ellipse cx="${px(x)}" cy="${py(y + h * .5)}" rx="${(SC * h * .35).toFixed(1)}" ry="${(SC * h * .55).toFixed(1)}" fill="#3f7d3a" opacity=".75"/><ellipse cx="${(px(x) - SC * h * .1).toFixed(1)}" cy="${py(y + h * .62)}" rx="${(SC * h * .16).toFixed(1)}" ry="${(SC * h * .28).toFixed(1)}" fill="#8fcf72" opacity=".5"/>`;
  }
  return g;
}
function siteWater(site, G) {
  const px = G.px, py = G.py, s = site, r = bbRnd(s.span + 11); let g = "";
  g += `<rect x="0" y="${py(s.water)}" width="${G.W}" height="${py(G.bed) - py(s.water)}" fill="url(#bbDeep)"/>`;
  let sh = "";
  for (let i = 0; i < 16; i++) { const x = r() * G.W, y = py(s.water - .25 - r() * (s.water - G.bed - .6)), w = SC * (.4 + r() * 1.2); sh += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} h${w.toFixed(0)}" stroke="#fff" stroke-opacity="${(.25 + r() * .35).toFixed(2)}" stroke-width="2" stroke-linecap="round"/>`; }
  g += `<g class="bbShim">${sh}</g>`;
  /* pebbles on the riverbed */
  for (let i = 0; i < 22; i++) { const x = r() * G.W, y = py(G.bed - .1 - r() * .5), w = 2 + r() * 5; g += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(w * 1.4).toFixed(1)}" ry="${w.toFixed(1)}" fill="${r() < .5 ? "#6f6259" : "#b3a597"}" opacity=".7"/>`; }
  return g;
}
function siteBanks(site, G) {
  const px = G.px, py = G.py, s = site, r = bbRnd(s.span + 5); let g = "";
  const L = `M0 ${py(0)} H${px(0)} V${py(G.Ybot)} H0 Z`, R = `M${G.W} ${py(0)} H${px(s.span)} V${py(G.Ybot)} H${G.W} Z`;
  g += `<path d="${L}" fill="url(#bbSoil)"/><path d="${R}" fill="url(#bbSoil)"/><path d="${L}" fill="url(#bbBankL)"/><path d="${R}" fill="url(#bbBankR)"/>`;
  /* rock layers */
  for (let y = -1.2; y > G.Ybot; y -= 1.4) g += `<path d="M0 ${py(y)} Q${px(-3)} ${py(y + .25)} ${px(0)} ${py(y - .1)} M${px(s.span)} ${py(y - .3)} Q${px(s.span + 3)} ${py(y)} ${G.W} ${py(y - .2)}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2.5"/>`;
  /* stones in the banks */
  for (let i = 0; i < 14; i++) { const left = i % 2 === 0, x = left ? G.X0 + r() * (-G.X0 - .4) : s.span + .4 + r() * (G.X1 - s.span - .4), y = -.8 - r() * (-G.Ybot - 1.2), w = 3 + r() * 6; g += `<ellipse cx="${px(x)}" cy="${py(y)}" rx="${(w * 1.3).toFixed(1)}" ry="${w.toFixed(1)}" fill="#7d6a5c" opacity=".55"/><ellipse cx="${(px(x) - w * .3).toFixed(1)}" cy="${(py(y) - w * .3).toFixed(1)}" rx="${(w * .6).toFixed(1)}" ry="${(w * .35).toFixed(1)}" fill="#fff" opacity=".18"/>`; }
  return g;
}
/* The still parts of the picture */
function drawSite(site, G) {
  const px = G.px, py = G.py, s = site, rocky = s.scene === "canyon" || s.scene === "lines";
  let g = `<defs><linearGradient id="bbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
<linearGradient id="bbWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--water2)"/><stop offset="1" style="stop-color:var(--water)"/></linearGradient></defs>`;
  g += `<rect x="0" y="0" width="${G.W}" height="${G.H}" fill="url(#bbSky)"/>`;
  const FZ = bbFancy(); if (FZ) g += siteFancyDefs(G) + siteSky(s, G) + siteHills(s, G);
  /* far hills (or mesas for the canyon) */
  const hy = y => py(y);
  if (s.scene === "canyon") g += `<path d="M0 ${hy(3)} L${px(-2)} ${hy(3)} L${px(-1)} ${hy(6)} L${px(4)} ${hy(6)} L${px(5)} ${hy(2.5)} L${px(s.span - 4)} ${hy(2.5)} L${px(s.span - 3)} ${hy(7)} L${px(s.span + 3)} ${hy(7)} L${px(s.span + 4)} ${hy(3)} L${G.W} ${hy(3)} L${G.W} ${hy(-1)} L0 ${hy(-1)} Z" style="fill:var(--hill)" opacity=".8"/>`;
  else g += `<path d="M0 ${hy(1.5)} Q${px(s.span * .2)} ${hy(4.5)} ${px(s.span * .45)} ${hy(2)} T${px(s.span + 1)} ${hy(3)} T${G.W} ${hy(1.8)} L${G.W} ${hy(-1)} L0 ${hy(-1)} Z" style="fill:var(--hill)" opacity=".85"/>`;
  if (FZ) g += siteTrees(s, G);
  /* water and riverbed */
  g += `<rect x="0" y="${py(s.water)}" width="${G.W}" height="${py(G.Ybot) - py(s.water)}" fill="url(#bbWater)"/>`;
  let wv = `M0 ${py(s.water)}`; for (let x = G.X0; x < G.X1; x += 1.5) wv += ` q${SC * .375} ${-SC * .18} ${SC * .75} 0 t${SC * .75} 0`;
  g += `<path d="${wv}" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="2"/>`;
  if (FZ) g += siteWater(s, G);
  g += `<rect x="0" y="${py(G.bed)}" width="${G.W}" height="${py(G.Ybot) - py(G.bed)}" style="fill:var(--rock)" opacity=".7"/>`;
  /* banks */
  const bank = rocky ? "var(--rock)" : "var(--dirt)";
  g += `<path d="M0 ${py(0)} H${px(0)} V${py(G.Ybot)} H0 Z" style="fill:${bank}"/><path d="M${G.W} ${py(0)} H${px(s.span)} V${py(G.Ybot)} H${G.W} Z" style="fill:${bank}"/>`;
  if (FZ) g += siteBanks(s, G);
  if (rocky) for (let y = -2; y > G.Ybot; y -= 2) g += `<path d="M${px(-3)} ${py(y)} h${SC * 2} M${px(s.span + 1)} ${py(y + 1)} h${SC * 2.5}" stroke="#00000022" stroke-width="3"/>`;
  g += `<rect x="0" y="${py(0) - 3}" width="${px(0)}" height="${SC * .35}" style="fill:var(--grass)"/><rect x="${px(s.span)}" y="${py(0) - 3}" width="${G.W - px(s.span)}" height="${SC * .35}" style="fill:var(--grass)"/>`;
  /* the road on the banks */
  g += `<rect x="0" y="${py(0.14)}" width="${px(0)}" height="${SC * .28}" fill="#3b3f46"/><rect x="${px(s.span)}" y="${py(0.14)}" width="${G.W - px(s.span)}" height="${SC * .28}" fill="#3b3f46"/>`;
  g += `<path d="M${px(-5.5)} ${py(0)} H${px(-.5)} M${px(s.span + .5)} ${py(0)} H${px(s.span + 5.5)}" stroke="#f2d04b" stroke-width="2" stroke-dasharray="10 8"/>`;
  if (s.towers) [0, s.span].forEach((x, i) => {
    const x0 = i ? px(x) : px(x - .8);
    g += `<rect x="${x0}" y="${py(s.towers + .6)}" width="${SC * .8}" height="${py(0) - py(s.towers + .6)}" rx="3" style="fill:var(--tower)" stroke="#00000033"/><rect x="${x0 - 4}" y="${py(s.towers + .9)}" width="${SC * .8 + 8}" height="${SC * .35}" rx="3" fill="#7d8594"/>`;
  });
  if (s.pier !== undefined) g += `<rect x="${px(s.pier - .55)}" y="${py(0)}" width="${SC * 1.1}" height="${py(G.bed) - py(0)}" style="fill:var(--tower)" stroke="#00000033"/><rect x="${px(s.pier - .8)}" y="${py(.05)}" width="${SC * 1.6}" height="${SC * .3}" fill="#7d8594"/>`;
  if (s.scene === "lines") {
    g += `<path d="M${px(-3)} ${py(0)} V${py(3.4)} M${px(s.span + 3)} ${py(0)} V${py(3.4)}" stroke="#7a5532" stroke-width="5"/><path d="M${px(-3.6)} ${py(3.2)} H${px(-2.4)} M${px(s.span + 2.4)} ${py(3.2)} H${px(s.span + 3.6)}" stroke="#7a5532" stroke-width="4"/>`;
    [-.5, .5].forEach(d => { g += `<path d="M${px(-3 + d)} ${py(3.2)} Q${px(s.span / 2)} ${py(1.2)} ${px(s.span + 3 + d)} ${py(3.2)}" fill="none" stroke="#222" stroke-width="2"/>`; });
    g += `<text x="${px(s.span / 2)}" y="${py(2.6)}" text-anchor="middle" font-size="${SC * .62}" font-family="Lexend,sans-serif" font-weight="600" style="fill:var(--warn)">⚡ Power lines: nothing above the road</text>`;
  }
  /* gap size */
  const my = s.water + .9;
  g += `<path d="M${px(.3)} ${py(my)} H${px(s.span - .3)}" stroke="#ffffffcc" stroke-width="2" marker-start="url(#bbArr)" marker-end="url(#bbArr)"/>
<defs><marker id="bbArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#ffffffcc"/></marker></defs>
<text x="${px(s.span / 2)}" y="${py(my) - 6}" text-anchor="middle" font-size="${SC * .6}" font-family="Lexend,sans-serif" font-weight="600" fill="#fff">${s.span} m gap</text>`;
  return g;
}
function allowedPt(site, p) {
  const [x, y] = p, g = site.g;
  if (x < 0 || x > site.span || y < site.ymin || y > site.ymax) return false;
  if (Math.abs(x / g - Math.round(x / g)) > 1e-6 || Math.abs(y / g - Math.round(y / g)) > 1e-6) return false;
  if (site.anchors.some(a => a[0] === x && a[1] === y)) return true;
  if (x === 0 || x === site.span) return false;
  if (site.pier !== undefined && x === site.pier && y <= 0) return false;
  return true;
}
function isAnchor(site, p) { return site.anchors.some(a => a[0] === p[0] && a[1] === p[1]); }
function drawGrid(site, G) {
  let g = "";
  for (let x = 0; x <= site.span; x += site.g) for (let y = site.ymin; y <= site.ymax; y += site.g)
    if (allowedPt(site, [x, y]) && !isAnchor(site, [x, y])) g += `<circle cx="${G.px(x)}" cy="${G.py(y)}" r="${SC * .1}" style="fill:var(--dot)" opacity=".5"/>`;
  return g;
}
function drawAnchors(site, G) {
  return site.anchors.map(a => `<rect x="${G.px(a[0]) - SC * .28}" y="${G.py(a[1]) - SC * .28}" width="${SC * .56}" height="${SC * .56}" rx="3" fill="#e8701a" stroke="#7a3300" stroke-width="1.5"/><circle cx="${G.px(a[0])}" cy="${G.py(a[1])}" r="${SC * .07}" fill="#3a1800"/>`).join("");
}
const BASE = { wood: ["#a8662f", "#d8a066"], steel: ["#566479", "#a3b1c6"], cable: ["", ""] };
/* One piece. A, B: drawn end points in meters. o: {force:{f,r,slack}|null, sel, hl, ghost} */
function drawPiece(G, m, A, B, o) {
  o = o || {};
  const x1 = G.px(A[0]), y1 = G.py(A[1]), x2 = G.px(B[0]), y2 = G.py(B[1]);
  const L = `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`, cab = m.m === "cable";
  let g = "";
  if (o.sel) g += `<line ${L} stroke="#f2b632" stroke-width="${SC * (cab ? .4 : .62)}" stroke-linecap="round" opacity=".9"/>`;
  if (o.hl) g += `<line ${L} stroke="#ff2d2d" stroke-width="${SC * (cab ? .42 : .66)}" stroke-linecap="round" opacity=".55"/>`;
  if (o.force) {
    const F = o.force, t = Math.min(1, F.r);
    if (F.slack) return g + `<line ${L} style="stroke:var(--cable)" stroke-width="${SC * .07}" stroke-dasharray="4 4" opacity=".55"/>`;
    const col = F.f >= 0 ? hexMix("#b8c0cf", "#1d4fd8", .2 + .8 * t) : hexMix("#c8bfb6", "#e8590c", .2 + .8 * t);
    const hot = F.r > .9 ? `<line ${L} stroke="#c92a2a" stroke-width="${SC * (cab ? .2 : .44)}" stroke-linecap="round" opacity=".7"/>` : "";
    return g + hot + `<line ${L} stroke="${col}" stroke-width="${SC * (cab ? .12 : .3) * (1 + .35 * t)}" stroke-linecap="round"/>` + (m.road ? roadTop(G, A, B) : "");
  }
  if (cab) g += `<line ${L} style="stroke:var(--cable)" stroke-width="${SC * .09}" stroke-linecap="round"/>`;
  else {
    const c = BASE[m.m];
    if (bbFancy() && !o.ghost) g += `<line x1="${x1 + 2}" y1="${y1 + 4}" x2="${x2 + 2}" y2="${y2 + 4}" stroke="#000" stroke-opacity=".18" stroke-width="${SC * .3}" stroke-linecap="round"/>`;
    g += `<line ${L} stroke="${c[0]}" stroke-width="${SC * (m.m === "wood" ? .32 : .27)}" stroke-linecap="round"/><line ${L} stroke="${c[1]}" stroke-width="${SC * (m.m === "wood" ? .1 : .07)}" stroke-linecap="round" opacity=".9"/>`;
  }
  if (m.road) g += roadTop(G, A, B);
  if (o.ghost) g = `<g opacity=".5">${g}</g>`;
  return g;
}
function roadTop(G, A, B) {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * .2, ny = dx / l * .2;
  return `<line x1="${G.px(A[0] + nx)}" y1="${G.py(A[1] + ny)}" x2="${G.px(B[0] + nx)}" y2="${G.py(B[1] + ny)}" stroke="#2f333a" stroke-width="${SC * .14}" stroke-linecap="butt"/>`;
}
function drawJoint(G, p, o) {
  o = o || {};
  return `<circle cx="${G.px(p[0])}" cy="${G.py(p[1])}" r="${SC * (o.big ? .26 : .19)}" style="fill:var(--jnt)" stroke="${o.bad ? "#d01f1f" : "#333"}" stroke-width="${o.bad ? 3 : 1.5}"/>` +
    (o.bad ? `<circle cx="${G.px(p[0])}" cy="${G.py(p[1])}" r="${SC * .55}" fill="none" stroke="#d01f1f" stroke-width="2.5" stroke-dasharray="5 4"/>` : "");
}
/* A load at rear wheel R and front wheel F (meters). Drawn tilted to match the road. */
function drawLoad(G, kind, R, F, wb) {
  const ang = Math.atan2(F[1] - R[1], F[0] - R[0]) * 180 / Math.PI;
  const W = (u, r) => `<circle cx="${u}" cy="${-r}" r="${r}" fill="#22252b"/><circle cx="${u}" cy="${-r}" r="${r * .45}" fill="#b9c0cc"/>`;
  let b = "";
  if (kind === "walkers") {
    const cols = ["#e8701a", "#2f6fde", "#2e9d52", "#c2255c", "#6b4bd6", "#0b8a8f"];
    for (let i = 0; i < 6; i++) {
      const u = -1 + i * (wb + 1.6) / 5, h = i === 2 ? 1.25 : 1;
      b += `<g><line x1="${u - .12}" y1="0" x2="${u}" y2="${-.55 * h}" stroke="#333" stroke-width=".1"/><line x1="${u + .14}" y1="0" x2="${u}" y2="${-.55 * h}" stroke="#333" stroke-width=".1"/>
<rect x="${u - .2}" y="${-1.15 * h}" width=".4" height="${.62 * h}" rx=".15" fill="${cols[i]}"/><circle cx="${u}" cy="${-1.35 * h}" r=".2" fill="#f1c9a5" stroke="#6b4a2f" stroke-width=".04"/></g>`;
    }
    return `<g transform="translate(${G.px(R[0])} ${G.py(R[1])}) rotate(${-ang}) scale(${SC}) translate(0 -0.14)">${b}</g>`;
  }
  if (kind === "pickup") b = `<path d="M-1.3 -.5 H4.9 Q5.3 -.5 5.3 -.9 V-1.25 L4.1 -1.35 L3.6 -1.95 H2.1 V-1.25 H-1.3 Z" fill="#c0392b" stroke="#6d1a12" stroke-width=".05"/><path d="M2.35 -1.3 V-1.8 H3.45 L3.85 -1.3 Z" fill="#cfe8ff"/><rect x="-1.3" y="-1.3" width="3.3" height=".12" fill="#6d1a12"/>` + W(0, .42) + W(4, .42);
  else if (kind === "tractor") b = `<rect x="-.15" y="-1.35" width="2.85" height=".75" rx=".15" fill="#2e8b3a" stroke="#14501d" stroke-width=".05"/><path d="M-.75 -1.35 V-2.75 H.75 V-1.35" fill="none" stroke="#14501d" stroke-width=".12"/><rect x="-.9" y="-2.9" width="1.8" height=".18" rx=".05" fill="#14501d"/><rect x="2.1" y="-1.9" width=".12" height=".6" fill="#555"/>` + W(0, .78) + W(2, .42);
  else if (kind === "horse") b = `<rect x="-1.6" y="-2.25" width="4.9" height="1.75" rx=".25" fill="#dfe4ea" stroke="#7d8594" stroke-width=".06"/><rect x="-1.2" y="-1.95" width="1.6" height=".5" rx=".1" fill="#47505e"/><path d="M-.9 -1.6 q.2 -.4 .6 -.25 l.2 .25" fill="#8a5a33"/><rect x="3.3" y="-1.05" width=".7" height=".12" fill="#444"/>
<path d="M3.9 -.5 H7.2 Q7.5 -.5 7.5 -.85 V-1.2 L6.5 -1.3 L6.05 -1.9 H4.2 V-.5 Z" fill="#2f6fde" stroke="#173a80" stroke-width=".05"/><path d="M4.45 -1.3 V-1.75 H5.9 L6.25 -1.3 Z" fill="#cfe8ff"/>` + W(0, .42) + W(1, .42) + W(6, .42);
  else if (kind === "hay") b = `<rect x="-1.4" y="-.95" width="6.3" height=".35" fill="#5b4a3a"/><path d="M4.9 -.5 H7.2 Q7.5 -.5 7.5 -.85 V-1.3 L6.9 -2.1 H4.9 Z" fill="#e8701a" stroke="#7a3300" stroke-width=".05"/><path d="M5.2 -1.4 V-1.85 H6.6 L6.9 -1.4 Z" fill="#cfe8ff"/>` +
    [-.4, 1.25, 2.9].map(u => `<circle cx="${u}" cy="-1.72" r=".78" fill="#e2b84b" stroke="#a37a1d" stroke-width=".06"/><path d="M${u} -1.72 m-.45 0 a.45 .45 0 1 1 .45 .45 a.25 .25 0 1 1 -.25 -.25" fill="none" stroke="#a37a1d" stroke-width=".05"/>`).join("") + W(0, .45) + W(6, .45);
  else if (kind === "bus") b = `<rect x="-1.7" y="-2.75" width="9.3" height="2.25" rx=".35" fill="#f5c21b" stroke="#8a6a00" stroke-width=".06"/><rect x="-1.7" y="-1.3" width="9.3" height=".14" fill="#222"/>` +
    [0, 1, 2, 3, 4, 5].map(i => `<rect x="${-1.3 + i * 1.25}" y="-2.5" width=".95" height=".75" rx=".08" fill="#cfe8ff"/>`).join("") + `<rect x="6.55" y="-2.5" width=".85" height=".95" rx=".08" fill="#cfe8ff"/>` + W(0, .48) + W(6, .48);
  return `<g transform="translate(${G.px(R[0])} ${G.py(R[1])}) rotate(${-ang}) scale(${SC}) translate(0 -0.12)">${b}</g>`;
}
function drawSplash(G, x, y, t) {
  const r = .5 + t * 2.2, a = Math.max(0, 1 - t);
  return `<g opacity="${a.toFixed(2)}"><ellipse cx="${G.px(x)}" cy="${G.py(y)}" rx="${SC * r}" ry="${SC * r * .3}" fill="none" stroke="#fff" stroke-width="3"/><path d="M${G.px(x - .6)} ${G.py(y)} l${-SC * .4} ${-SC * 1.4 * t} M${G.px(x)} ${G.py(y)} l0 ${-SC * 1.9 * t} M${G.px(x + .6)} ${G.py(y)} l${SC * .4} ${-SC * 1.4 * t}" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;
}

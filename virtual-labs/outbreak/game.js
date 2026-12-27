/* Outbreak HQ game screens */
const $ = id => document.getElementById(id);
const app = $('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const { MISSIONS, ACTIONS, TRAITS, TRAIT_GROUPS, GERM_LOOKS, QS, GQ, WORLD } = OB_DATA;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = null, G = null;
const LOG = [];
const GS = MWGame({ name: 'Outbreak HQ', key: 'outb', area: 'sci', site: 'Science Lab',
  where: () => cur ? cur.M.t + ', week ' + cur.week : G ? 'Germ Mode, day ' + G.day : 'Menu',
  notes: () => LOG.length ? 'Outbreak HQ log:\n' + LOG.join('\n') : '' });
GS.box($('save'));
let P = { stars: {}, germWins: 0, germBest: 0 };
try { P = Object.assign(P, JSON.parse(localStorage.getItem('outbreakHQ1')) || {}); } catch (e) {}
function saveP() { try { localStorage.setItem('outbreakHQ1', JSON.stringify(P)); } catch (e) {} }
const say = document.createElement('p'); say.className = 'sr'; say.setAttribute('aria-live', 'polite'); document.body.appendChild(say);
function speak(t) { say.textContent = ''; setTimeout(() => { say.textContent = t; }, 50); }
function toTop() { try { window.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); } }
function starStr(n) { return '★'.repeat(n) + '☆'.repeat(3 - n); }
function fmtN(x) {
  x = Math.max(0, x);
  if (x >= 1e9) return (x / 1e9).toFixed(x >= 1e10 ? 0 : 1) + ' billion';
  if (x >= 1e6) return (x / 1e6).toFixed(x >= 1e7 ? 0 : 1) + ' million';
  return Math.round(x).toLocaleString('en-US');
}
const info = (MAP, id) => MAP.nodes.find(n => n.id === id);
function nice(x) { if (x <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(x))); for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= x) return m * p; return 10 * p; }

/* ---------- map drawing ---------- */
function blob(pts) {
  const n = pts.length, f = v => v.toFixed(1);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}
function shapeOf(MAP, n) {
  if (MAP.towns) {
    const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = n.r * (0.86 + 0.28 * ((Math.sin(i * 7.3 + n.x) + 1) / 2)); pts.push([n.x + Math.cos(a) * r, n.y + Math.sin(a) * r * 0.82]); }
    return { d: blob(pts), lab: [n.x, n.y + 4] };
  }
  return { d: blob(n.pts.map(p => MAP.proj(p[0], p[1]))), lab: MAP.proj(n.lab[0], n.lab[1]) };
}
function center(MAP, id) { const n = info(MAP, id); return MAP.towns ? [n.x, n.y] : MAP.proj(n.lab[0], n.lab[1]); }
/* painted look for the maps (only when Graphics is Fancy) */
const OBA={};
function obTex(kind,W,H){const dark=window.WLGfx&&WLGfx.dark(),key=kind+dark+W+'x'+H;if(OBA[key])return OBA[key];const sc=Math.min(1,520/Math.max(W,H)),w=Math.round(W*sc),h=Math.round(H*sc),c=WLGfx.canvas(w,h),x=c.getContext('2d'),img=x.createImageData(w,h),d=img.data;
 for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=(y*w+X)*4,px=X/sc,py=y/sc,n=WLGfx.fbm(px/70,py/70,4),m=WLGfx.noise(px/6,py/6);
  if(kind==='land'){const e=WLGfx.fbm((px+4)/45,(py+4)/45,3)-WLGfx.fbm((px-4)/45,(py-4)/45,3),k=(n-.5)*1.2-e*3+(m-.5)*.25;d[i]=k>0?255:60;d[i+1]=k>0?255:55;d[i+2]=k>0?240:40;d[i+3]=Math.min(255,Math.abs(k)*(dark?45:58));}
  else{const base=dark?[18,44,62]:[176,214,234],k=(n-.5)*(dark?20:24)+(WLGfx.noise(px/9+py/30,py/6)-.5)*(dark?8:11);d[i]=base[0]+k;d[i+1]=base[1]+k;d[i+2]=base[2]+k*1.2;d[i+3]=255;}}
 x.putImageData(img,0,0);return OBA[key]=c.toDataURL(kind==='land'?'image/png':'image/jpeg',.88);}
function obDefs(MAP){if(!window.WLGfx||!WLGfx.q.fancy)return{pre:'',post:''};const v=MAP.view,dark=WLGfx.dark();
 const defs=`<defs><pattern id="obSea" patternUnits="userSpaceOnUse" x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}"><image href="${obTex('sea',v[2],v[3])}" width="${v[2]}" height="${v[3]}" preserveAspectRatio="none"/></pattern><pattern id="obLand" patternUnits="userSpaceOnUse" x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}"><image href="${obTex('land',v[2],v[3])}" width="${v[2]}" height="${v[3]}" preserveAspectRatio="none"/></pattern><filter id="obF" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="2" dy="3" stdDeviation="3" flood-color="${dark?'#000':'#0b3a55'}" flood-opacity="${dark?.55:.3}"/></filter><radialGradient id="obVig" cx="50%" cy="50%" r="70%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="${dark?.35:.16}"/></radialGradient></defs>`;
 return{defs,sea:`<rect x="${v[0]-20}" y="${v[1]-20}" width="${v[2]+40}" height="${v[3]+40}" fill="url(#obSea)"/>`,vig:`<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" fill="url(#obVig)" pointer-events="none"/>`};}

function mapSVG(MAP, label) {
  const shapes = MAP.nodes.map(n => [n, shapeOf(MAP, n)]);
  let routes = '';
  MAP.links.forEach(([a, b, type]) => {
    if (type === 'land') return;
    const [x1, y1] = center(MAP, a), [x2, y2] = center(MAP, b);
    let d;
    if (type === 'road') d = `M${x1},${y1}L${x2},${y2}`;
    else {
      const dx = x2 - x1;
      if (Math.abs(dx) > 520) { /* draw across the edge of the map instead of over it */
        const [wx, wy, ex, ey] = x1 < x2 ? [x1, y1, x2, y2] : [x2, y2, x1, y1], ym = (wy + ey) / 2 - 30;
        d = `M${wx},${wy}Q${(wx - 20) / 2},${ym - 40} -20,${ym}M${ex},${ey}Q${(ex + 1020) / 2},${ym - 40} 1020,${ym}`;
      } else d = `M${x1},${y1}Q${(x1 + x2) / 2},${Math.min(y1, y2) - Math.abs(dx) * 0.18 - 10} ${x2},${y2}`;
    }
    routes += `<path class="rt ${type}" data-a="${a}" data-b="${b}" d="${d}"/>`;
  });
  const v = MAP.view.join(' ');
  const A = obDefs(MAP), fancy = !!A.defs, shad = fancy ? `<g filter="url(#obF)" pointer-events="none">${MAP.outline ? `<path d="${blob(MAP.outline)}" fill="#556"/>` : shapes.map(([n, s]) => `<path d="${s.d}" fill="#556"/>`).join('')}</g>` : '';
  const shallow = fancy && !MAP.towns ? `<g pointer-events="none">${shapes.map(([n, s]) => `<path d="${s.d}" fill="none" stroke="${WLGfx.dark() ? '#3f7f9a' : '#e2f4fb'}" stroke-opacity=".7" stroke-width="9" stroke-linejoin="round"/>`).join('')}</g>` : '';
  const tex = fancy ? `<g pointer-events="none">${MAP.outline ? `<path d="${blob(MAP.outline)}" fill="url(#obLand)"/>` : ''}${shapes.map(([n, s]) => `<path d="${s.d}" fill="url(#obLand)"/>`).join('')}</g>` : '';
  const roads = fancy && MAP.towns ? routes.replace(/class="rt road"/g, 'class="rt road rdc"') : '';
  return `<svg viewBox="${v}" role="img" aria-label="${esc(label)}" class="${MAP.towns ? 'tw' : 'wd'}${fancy ? ' fancy' : ''}">
    ${fancy ? A.defs + A.sea : ''}${shallow}${shad}
    ${MAP.outline ? `<path class="land" d="${blob(MAP.outline)}"/>` : ''}
    ${MAP.towns ? routes + roads : ''}
    ${shapes.map(([n, s]) => `<g class="rg" data-id="${n.id}" tabindex="-1" aria-label="${esc(n.n)}"><path class="f" d="${s.d}"/><path class="ko" d="${s.d}" opacity="0"/></g>`).join('')}
    ${tex}
    ${MAP.towns ? '' : routes}${fancy ? A.vig : ''}
    ${shapes.map(([n, s]) => `<text x="${s.lab[0].toFixed(0)}" y="${s.lab[1].toFixed(0)}" text-anchor="middle" data-l="${n.id}">${esc(n.s)}</text><text class="ic" x="${s.lab[0].toFixed(0)}" y="${(s.lab[1] + (MAP.towns ? 26 : 21)).toFixed(0)}" text-anchor="middle" data-i="${n.id}"></text>`).join('')}
  </svg>`;
}
function mix(col, p) { return `color-mix(in srgb, ${col} ${Math.round(Math.max(0, Math.min(100, p)))}%, var(--land))`; }
function wireMap(box, onPick) {
  box.querySelectorAll('.rg').forEach(g => { g.onclick = () => onPick(g.dataset.id); });
}

/* ---------- small chart ---------- */
function chart(series, opts) {
  const W = 520, H = 190, L = 54, Rr = 10, T = 12, B = 26;
  const n = Math.max(2, ...series.map(s => s.v.length));
  const maxV = nice(Math.max(1, ...series.flatMap(s => s.v), opts.cap || 0));
  const x = i => L + (W - L - Rr) * i / (n - 1), y = v => T + (H - T - B) * (1 - v / maxV);
  let g = '';
  for (let k = 0; k <= 4; k++) { const v = maxV * k / 4; g += `<line class="ax" x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${fmtShort(v)}</text>`; }
  const step = Math.max(1, Math.ceil(n / 8));
  for (let i = 0; i < n; i += step) g += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${opts.xl || ''}${i * (opts.xs || 1)}</text>`;
  if (opts.cap) g += `<line class="cap" x1="${L}" x2="${W - Rr}" y1="${y(opts.cap)}" y2="${y(opts.cap)}"/>`;
  series.forEach(s => { if (s.v.length) g += `<polyline class="ln ${s.c}" points="${s.v.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ')}"/>`; });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label)}">${g}</svg>`;
}
function fmtShort(v) { return v >= 1e9 ? (v / 1e9).toFixed(v % 1e9 ? 1 : 0) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(v % 1e3 ? 1 : 0) + 'K' : Math.round(v); }

/* ---------- questions ---------- */
function askQ(box, q, done) {
  const opts = OB.shuffle([q.a].concat(q.w));
  box.innerHTML = `<p class="k">${q.data ? '📊 Data check' : '🔬 Science check'}</p><h3 style="font-size:21px;margin:2px 0 6px">${esc(q.q)}</h3><div class="opts">${opts.map((o, i) => `<button type="button" data-o="${i}">${esc(o)}</button>`).join('')}</div><div id="qfb"></div>`;
  let tries = 0;
  box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    const ok = opts[+b.dataset.o] === q.a; tries++;
    if (tries === 1) GS.answer(q.std, ok);
    if (ok) {
      box.querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (opts[+x.dataset.o] === q.a) x.classList.add('ok'); });
      $('qfb').innerHTML = `<div class="fb ok"><b class="okt">${tries === 1 ? '✅ Right!' : '✅ Got it.'}</b> ${esc(q.why)}</div><div class="row end"><button type="button" id="qgo">Keep going ▶</button></div>`;
      speak(tries === 1 ? 'Right. ' + q.why : 'Got it. ' + q.why);
      $('qgo').focus(); $('qgo').onclick = () => done(tries === 1);
    } else {
      b.classList.add('no'); b.disabled = true;
      $('qfb').innerHTML = `<div class="fb no"><b class="not">Not quite.</b> Try another answer.</div>`; speak('Not quite. Try another answer.');
    }
  });
  const f = box.querySelector('[data-o]'); if (f) f.focus({ preventScroll: true });
}

/* =================== menu =================== */
function stopTimer() { if (G && G.timer) { clearInterval(G.timer); G.timer = null; } }
function menu() {
  stopTimer(); cur = null; G = null;
  const next = MISSIONS.findIndex(m => !P.stars[m.id]);
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <h2>Pick how you want to play</h2>
    <p>Germs spread from person to person, and people carry them from town to town. Health teams use testing, handwashing, staying home, clinics, travel limits and vaccines to slow them down. Try both sides.</p>
    <div class="modes">
      <div class="mode"><span class="e" aria-hidden="true">🛡️</span><h3>Stop the Outbreak</h3><p>Lead the health team. Find where a made-up illness started, read the case graph, and spend a small budget on the right tools in the right places.</p>
        <div class="chaps">${MISSIONS.map((m, i) => `<button type="button" data-m="${i}" class="${i === next ? 'next' : ''}"><span class="e" aria-hidden="true">${m.e}</span><b>${i + 1}. ${esc(m.t)}</b><small>${esc(m.ill)}: ${esc(m.where)}</small><span class="stars" aria-label="${P.stars[m.id] || 0} of 3 stars">${starStr(P.stars[m.id] || 0)}</span></button>`).join('')}</div></div>
      <div class="mode"><span class="e" aria-hidden="true">🦠</span><h3>Germ Mode</h3><p>Play as a silly cartoon germ that wants to knock out every human on Earth. Spend boost points on made-up traits, and race the world's cure. Then find out what really stops outbreaks.</p>
        <p class="k">${P.germWins ? `🏆 You've won ${P.germWins} time${P.germWins > 1 ? 's' : ''}.` : 'Tip: spreading quietly first is smart. A germ that is too strong too soon gets noticed and can run out of people.'}</p>
        <div class="row"><button type="button" id="germGo">🦠 Play Germ Mode</button></div></div>
    </div>
    <p class="k">Every illness, germ and trait in this game is made up. The numbers are simplified so you can see the patterns.</p>
  </section><aside class="side">${spreadCard()}<section class="card"><h3>Learn more</h3><p class="k" style="margin:6px 0 0">Want to see the immune system up close? Try <a href="/virtual-labs/immune-defense/">Immune System Defense</a>.</p></section></aside></div>`;
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => missionIntro(+b.dataset.m));
  $('germGo').onclick = germSetup;
}
function spreadCard() {
  return `<section class="card"><h3>How illness spreads</h3><ul style="padding-left:18px;margin:6px 0;font-size:14.5px;line-height:1.45">
    <li><b>Person to person:</b> coughs, sneezes and shared things carry germs.</li>
    <li><b>Crowds:</b> more people close together means faster spread.</li>
    <li><b>Travel:</b> roads, flights and ships carry sick people to new places.</li>
    <li><b>Your body fights back:</b> skin blocks germs, white blood cells and antibodies attack them, and most people get well.</li>
    <li><b>Vaccines</b> train the immune system ahead of time.</li></ul></section>`;
}

/* =================== Stop the Outbreak =================== */
function missionIntro(i) {
  const M = MISSIONS[i];
  app.innerHTML = `<section class="card stage" style="max-width:820px;margin:auto">
    <p class="k">Mission ${i + 1} of 3</p><h2>${M.e} ${esc(M.t)}: ${esc(M.ill)}</h2>
    <p>${esc(M.illText)}</p>
    <div class="note"><b>Your job:</b> ${esc(M.learn)}</div>
    <ul style="padding-left:18px;line-height:1.5">
      <li>Each turn is one week. Pick a ${M.map === 'world' ? 'region' : 'town'} on the map, choose actions for it, then press <b>End week</b>.</li>
      <li>You get <b>${M.income} coins</b> a week (you start with ${M.coins}). Some actions cost coins every week they stay on.</li>
      <li><b>Trust</b> matters: when people trust you, they follow your advice and your actions work better.</li>
      <li>The map shows <b>reported</b> cases. Without testing, many sick people are never counted.</li>
      <li>${M.vaccineAt ? `The state health lab expects a vaccine around week ${M.vaccineAt}.` : 'No vaccine exists yet. Put coins into vaccine research to speed it up.'}</li>
      <li>Goal: keep the share of people who ever get sick low${M.weeks ? `, within ${M.weeks} weeks` : ''}. Under ${M.stars[0]}% (with full hospitals no more than 1 week) earns 3 stars.</li>
    </ul>
    <div class="row end"><button type="button" class="g" id="back">← Back</button><button type="button" id="go">Start: find where it began ▶</button></div></section>`;
  $('back').onclick = menu; $('go').onclick = () => { cur = OB.newStop(M.id); cur.mi = i; cur.qi = 0; cur.qBank = OB.shuffle(QS); cur.sel = cur.origin; detective(); };
  toTop(); $('go').focus();
}
function detective() {
  const st = cur, MAP = st.MAP;
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <p class="k">${esc(st.M.t)} · Before week 1</p><h2>🔎 Where did it start?</h2>
    <p>Doctors reported the first cases of ${esc(st.M.ill)}. Finding the starting place tells you where to send testing first.</p>
    <table class="t"><thead><tr><th>${MAP.unit === 'town' ? 'Town' : 'Region'}</th><th>First person got sick</th><th>Reported cases now</th></tr></thead><tbody>
      ${st.clues.map(c => `<tr><td>${esc(info(MAP, c.id).n)}</td><td>Day ${c.day}</td><td>${c.cases.toLocaleString('en-US')}</td></tr>`).join('')}</tbody></table>
    <div class="mapbox" id="mbox">${mapSVG(MAP, 'Map of ' + MAP.name + ' with the places that reported cases')}</div>
    <div id="qbox" style="margin-top:10px"></div>
  </section><aside class="side"><section class="card"><h3>Detective tip</h3><p class="k" style="margin:6px 0">A place can have the most cases just because lots of people live there. Look at <b>when</b> the first person got sick in each place.</p></section>${spreadCard()}</aside></div>`;
  const box = $('mbox');
  st.nodes.forEach(n => {
    const g = box.querySelector(`[data-id="${n.id}"] path.f`), c = st.clues.find(x => x.id === n.id);
    g.style.fill = c ? mix('var(--hot)', 30 + 50 * c.cases / Math.max(...st.clues.map(x => x.cases))) : 'var(--land)';
  });
  const q = { std: '6.1', data: true, q: `Where did ${st.M.ill} most likely start?`, a: info(MAP, st.origin).n,
    w: st.clues.filter(c => c.id !== st.origin).map(c => info(MAP, c.id).n),
    why: `The first person got sick in ${info(MAP, st.origin).n} on day ${st.clues.find(c => c.id === st.origin).day}, before anywhere else. The places with more cases started later but have more people or more visitors. Health workers call this finding "patient zero."` };
  askQ($('qbox'), q, first => {
    st.qN++; if (first) st.qRight++;
    const o = st.nodes.find(n => n.id === st.origin);
    if (first) { o.freeTest = 3; st.coins += 3; st.news.unshift(`🔎 You found the start in ${info(MAP, st.origin).n}: +3 coins and free testing there for 3 weeks.`); }
    else st.news.unshift(`🔎 It started in ${info(MAP, st.origin).n}.`);
    o.rep = Math.round(o.I * OB.repRate(st, o));
    LOG.push(`${st.M.t}: found the start ${first ? 'on the first try' : 'after a hint'}.`);
    plan();
  });
  toTop();
}
function needsQ(st) { return st.week >= 2 && (st.week - 2) % 3 === 0 && st.askedWeek !== st.week; }
function plan() {
  const st = cur; if (!st) return;
  if (st.done) return stopEnd();
  if (needsQ(st)) {
    st.askedWeek = st.week;
    let q = (st.qi % 2 === 1) ? OB.dataQuestion(st) : null;
    if (!q) q = st.qBank[st.qi % st.qBank.length];
    st.qi++;
    app.innerHTML = `<section class="card stage" style="max-width:760px;margin:auto"><p class="k">${esc(st.M.t)} · Start of week ${st.week + 1}</p>
      ${q.data ? `<div class="ch"><h3>Reported cases each week</h3>${chart([{ v: st.hist.map(h => h.rep), c: 'a' }], { xl: '', label: 'Reported cases each week' })}</div>` : ''}
      <div id="qbox"></div><p class="k">Get it right on the first try for +3 coins and +3 trust.</p></section>`;
    askQ($('qbox'), q, first => { st.qN++; if (first) { st.qRight++; st.coins += 3; st.trust = Math.min(100, st.trust + 3); } planScreen(); });
    toTop(); return;
  }
  planScreen();
}
function planScreen(focusSel) {
  const st = cur, M = st.M, MAP = st.MAP;
  const up = OB.upkeep(st), c = Math.round(OB.comp(st) * 100);
  const vax = st.vaxReady ? '<b>Ready!</b>' : M.research ? `${Math.round(st.research)}%` : `due week ${M.vaccineAt}`;
  const n = st.nodes.find(x => x.id === st.sel), ni = info(MAP, n.id);
  const cap = OB.capOf(st, n), need = n.I * M.sev, rr = Math.round(OB.repRate(st, n) * 100);
  const totRep = st.nodes.reduce((s, x) => s + x.rep, 0);
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <div class="hud"><span class="pill">📅 Week <b>${st.week + 1}</b> of ${M.weeks}</span><span class="pill">💰 <b>${st.coins}</b> coins <span class="k">(+${M.income}, −${up} a week)</span></span><span class="pill">🤝 Trust <b>${Math.round(st.trust)}</b></span><span class="pill">💉 Vaccine ${vax}</span><span class="pill">🤒 Reported now <b>${totRep.toLocaleString('en-US')}</b></span></div>
    <div class="meter trust${st.trust < 35 ? ' low' : ''}" style="--p:${st.trust}%" role="img" aria-label="Trust ${Math.round(st.trust)} out of 100"><i></i></div>
    <div class="mapbox" id="mbox">${mapSVG(MAP, 'Map of ' + MAP.name + ' colored by reported cases')}</div>
    <div class="legend">Reported cases for every 1,000 people: <span>few</span><i style="background:linear-gradient(90deg,var(--land),var(--hot))"></i><span>many</span> · 🚧 travel limited · 🧪 testing</div>
    <div class="chips" role="group" aria-label="Pick a ${MAP.unit}">${st.nodes.map(x => `<button type="button" data-p="${x.id}" aria-pressed="${x.id === st.sel}">${esc(info(MAP, x.id).s)}${x.over ? ' 🏥' : ''}</button>`).join('')}</div>
    <div class="row end"><button type="button" class="g" id="quit">Quit mission</button><button type="button" id="end">End week ${st.week + 1} ▶</button></div>
  </section><aside class="side">
    <section class="card"><h3>${esc(ni.n)}</h3><p class="k" style="margin:2px 0 6px">${fmtN(n.N)} people${ni.note ? ' · ' + esc(ni.note) : ''}${MAP.towns ? '' : ' · ' + ni.clim + ' climate'}</p>
      <p style="margin:4px 0">🤒 Reported cases: <b>${n.rep.toLocaleString('en-US')}</b> <span class="k">(about ${rr}% of sick people get counted here)</span></p>
      <p style="margin:4px 0 0">🏥 Hospital space used</p><div class="meter${need > cap ? ' low' : ''}" style="--p:${Math.min(100, Math.round(100 * need / cap))}%" role="img" aria-label="Hospital ${Math.round(100 * need / cap)} percent full"><i></i></div>
      ${need > cap ? '<p class="k" style="margin:0;color:var(--no)">Overfull! Hospitals here need help.</p>' : ''}
      <div class="acts">${ACTIONS.map(a => {
        const on = !!n.act[a.id], why = OB.canDo(st, n, a), dis = a.once ? (on || !!why) : (!on && !!why);
        const costTxt = a.once ? (on ? 'Done' : a.cost + ' 💰') : on ? 'On · ' + a.up + '/wk' : a.cost + ' 💰' + (a.up ? ' +' + a.up + '/wk' : '');
        return `<button type="button" data-a="${a.id}" aria-pressed="${on}" ${dis ? 'disabled' : ''}><span class="e" aria-hidden="true">${a.e}</span><span><b>${esc(a.n)}${!a.once && on ? ' (tap to stop)' : ''}</b><small>${esc(a.d)}${a.id === 'vacc' && on && n.vaxLeft ? ` ${n.vaxLeft} weeks left.` : ''}${why && !on ? ' · ' + esc(why) : ''}</small></span><span class="c">${costTxt}</span></button>`;
      }).join('')}</div></section>
    <section class="card"><h3>Whole ${MAP.unit === 'town' ? 'county' : 'world'}</h3>
      ${M.research ? `<p style="margin:6px 0 2px">🔬 Vaccine research: <b>${Math.round(st.research)}%</b></p><div class="meter cure" style="--p:${st.research}%"><i></i></div>
      ${st.vaxReady ? '' : `<p style="margin:6px 0 0">Research money: <b>${st.fund}</b> coins a week</p><div class="row" style="margin-top:4px;flex-wrap:nowrap"><button type="button" class="g" id="fm" ${st.fund ? '' : 'disabled'}>− Less</button><button type="button" class="g" id="fp" ${st.fund < 3 ? '' : 'disabled'}>+ More</button></div><p class="k" style="margin:4px 0">Each coin adds 2% a week (scientists add ${M.research}% on their own).</p>`}` : ''}
      <div class="row"><button type="button" class="g" id="hon" ${st.honest || st.coins < 2 ? 'disabled' : ''}>📣 Honest update (2 💰, trust +8)</button></div>
      <p class="k" style="margin:6px 0 0">Your actions work at about <b>${c}%</b> strength because of trust.${st.honest ? ' You posted an update this week.' : ''}</p>
      <div class="row end narrow"><button type="button" id="end2">End week ${st.week + 1} ▶</button></div></section>
  </aside><section class="card below"><div class="ch" style="margin-top:0"><h3>Reported cases each week</h3>${chart([{ v: st.hist.map(h => h.rep), c: 'a' }], { label: 'Reported cases each week (weeks along the bottom)' })}</div>
    <h3 style="margin-top:8px">📰 News</h3><ul class="news">${st.news.slice(0, 6).map(t => `<li>${esc(t)}</li>`).join('') || '<li>Quiet week so far.</li>'}</ul></section></div>`;
  const box = $('mbox');
  const maxPer = MAP.towns ? 150 : 100;
  st.nodes.forEach(x => {
    const g = box.querySelector(`[data-id="${x.id}"]`), per = 1000 * x.rep / x.N;
    g.querySelector('path.f').style.fill = per > 0 ? mix('var(--hot)', 12 + 88 * Math.log10(1 + per) / Math.log10(1 + maxPer)) : 'var(--land)';
    if (x.id === st.sel) g.classList.add('sel');
    box.querySelector(`[data-i="${x.id}"]`).textContent = (x.act.travel ? '🚧' : '') + (x.act.test || x.freeTest ? '🧪' : '') + (x.act.quar ? '🏠' : '') + (x.over ? '🏥' : '') + (x.vaxLeft ? '💉' : '');
  });
  box.querySelectorAll('.rt').forEach(r => { const A = st.nodes.find(x => x.id === r.dataset.a), B = st.nodes.find(x => x.id === r.dataset.b); if (A.act.travel || B.act.travel) r.classList.add('cut'); });
  wireMap(box, id => { st.sel = id; planScreen(); });
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { st.sel = b.dataset.p; planScreen('p:' + b.dataset.p); });
  app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const err = OB.act(st, st.sel, b.dataset.a); if (err) { speak(err); return; }
    const a = ACTIONS.find(x => x.id === b.dataset.a); speak(a.n + (st.nodes.find(x => x.id === st.sel).act[a.id] ? ' on in ' : ' off in ') + ni.n);
    planScreen('a:' + b.dataset.a);
  });
  if ($('fm')) { $('fm').onclick = () => { st.fund = Math.max(0, st.fund - 1); planScreen('id:fm'); }; $('fp').onclick = () => { st.fund = Math.min(3, st.fund + 1); planScreen('id:fp'); }; }
  $('hon').onclick = () => { const e = OB.honest(st); speak(e || 'Update posted. Trust went up.'); planScreen('id:end'); };
  $('end').onclick = $('end2').onclick = () => { OB.stopWeek(st); if (st.lastMsgs && st.lastMsgs.length) speak(st.lastMsgs.join(' ')); plan(); if (!st.done && !needsQ(st)) { const e = $('end'); if (e) e.focus(); } };
  $('quit').onclick = () => { if (confirmQuit()) menu(); };
  if (focusSel) {
    const [k, v] = focusSel.split(':');
    const el = k === 'p' ? app.querySelector(`[data-p="${v}"]`) : k === 'a' ? app.querySelector(`[data-a="${v}"]`) : $(v);
    if (el && !el.disabled) el.focus(); else if ($('end')) $('end').focus();
  }
}
function confirmQuit() { return true; }
function stopEnd() {
  const st = cur, M = st.M, MAP = st.MAP, sc = OB.stopScore(st);
  if (sc.stars > (P.stars[M.id] || 0)) { P.stars[M.id] = sc.stars; saveP(); }
  const pct = sc.pct < 10 ? sc.pct.toFixed(1) : Math.round(sc.pct);
  const head = st.result === 'trust' ? '😟 People stopped listening' : st.result === 'contained' ? '🎉 Outbreak over!' : '⏱️ Time\'s up';
  const why = st.result === 'trust' ? 'Trust fell to zero, so people stopped following the health team\'s advice. Honest updates, fewer hard rules at once, and keeping hospitals from overflowing all help trust.'
    : st.result === 'contained' ? `${M.ill} is gone from ${MAP.name}.` : `The ${M.weeks} weeks are over.`;
  const used = Object.keys(st.used).map(k => { const a = ACTIONS.find(x => x.id === k); return a ? `${a.e} ${a.n} ×${st.used[k]}` : `📣 Honest updates ×${st.used[k]}`; });
  const msg = `${M.t}: ${sc.stars}/3 stars, ${pct}% got sick, ${st.overWeeks} weeks with full hospitals`;
  GS.answer('7.LS2.4', sc.stars >= 2); GS.run(msg); LOG.push(msg + '. Used: ' + (used.join(', ') || 'nothing'));
  const hiddenPct = Math.round(100 * (1 - st.hist.reduce((s, h) => s + h.rep, 0) / Math.max(1, st.hist.reduce((s, h) => s + h.real, 0))));
  const nextI = st.mi + 1 < MISSIONS.length ? st.mi + 1 : -1;
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <p class="k">${esc(M.t)} · ${esc(M.ill)}</p><h2>${head}</h2><p>${esc(why)}</p>
    <p class="big"><span class="stars" aria-label="${sc.stars} of 3 stars">${starStr(sc.stars)}</span></p>
    <table class="t"><tbody>
      <tr><td>People who got sick at some point</td><td><b>${fmtN(sc.ever)}</b> of ${fmtN(sc.totN)} (${pct}%)</td></tr>
      <tr><td>Weeks with overfull hospitals</td><td><b>${st.overWeeks}</b></td></tr>
      <tr><td>Weeks played</td><td>${st.week}</td></tr>
      <tr><td>Science and data checks</td><td>${st.qRight} of ${st.qN} right on the first try</td></tr>
      <tr><td>Stars</td><td>3 stars: under ${M.stars[0]}% and no more than 1 full-hospital week · 2 stars: under ${M.stars[1]}%</td></tr></tbody></table>
    <div class="ch"><h3>Reported cases vs. real sick people</h3>${chart([{ v: st.hist.map(h => h.real), c: 'b' }, { v: st.hist.map(h => h.rep), c: 'a' }], { label: 'Reported cases compared with real sick people each week' })}
      <div class="key"><span>Reported</span><span class="b">Real (hidden during the game)</span></div></div>
    <p>About <b>${Math.max(0, hiddenPct)}%</b> of sick people were never counted. ${hiddenPct > 50 ? 'More testing would have shown you the real picture sooner.' : 'Your testing caught most of them.'}</p>
    <p class="k">You used: ${used.length ? esc(used.join(' · ')) : 'no actions'}</p>
    <div class="row end"><button type="button" class="g" id="menu">All missions</button><button type="button" class="g" id="again">Play again</button>${nextI >= 0 ? `<button type="button" id="next">Next: ${esc(MISSIONS[nextI].t)} ▶</button>` : '<button type="button" id="germ">Try Germ Mode 🦠</button>'}</div>
  </section><aside class="side"><section class="card"><h3>In real life</h3><ul style="padding-left:18px;margin:6px 0;font-size:14.5px;line-height:1.45">
    <li>Real health teams mix many tools at once. No single tool stops an outbreak alone.</li>
    <li>Testing comes first: you can't slow what you can't see.</li>
    <li>Acting early matters most, because cases can double again and again.</li>
    <li>Trust is a real tool. Clear, honest updates help people follow advice.</li>
    <li>Vaccines protect people and also the people around them.</li></ul></section>${spreadCard()}</aside></div>`;
  $('menu').onclick = menu; $('again').onclick = () => missionIntro(st.mi);
  if ($('next')) $('next').onclick = () => missionIntro(nextI); if ($('germ')) $('germ').onclick = germSetup;
  speak(head + '. ' + sc.stars + ' stars.'); toTop();
}

/* =================== Germ Mode =================== */
let gSetup = { name: '', look: 'blob', start: '' };
function germSetup() {
  stopTimer(); cur = null; G = null;
  const look = GERM_LOOKS.find(l => l.id === gSetup.look);
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <p class="k">Germ Mode</p><h2>🦠 Make your cartoon germ</h2>
    <p>Your germ wants to knock out every human on Earth. Humans will fight back: once doctors notice it, they close airports, wash hands, and race to finish a cure. If the cure is finished first, you lose.</p>
    <label for="gname"><b>1. Name your germ</b></label><br><input type="text" id="gname" maxlength="16" placeholder="Sir Sneezalot" value="${esc(gSetup.name)}" autocomplete="off">
    <p style="margin:10px 0 2px"><b>2. Pick a look</b></p><div class="looks" role="group" aria-label="Germ look">${GERM_LOOKS.map(l => `<button type="button" data-l="${l.id}" style="--c:${l.col}" aria-pressed="${l.id === gSetup.look}"><span aria-hidden="true">${l.e}</span> ${esc(l.n)}</button>`).join('')}</div>
    <p style="margin:10px 0 2px"><b>3. Pick where it starts</b> <span class="k">(tap the map)</span></p>
    <div class="mapbox" id="mbox">${mapSVG(WORLD, 'World map. Pick a starting region.')}</div>
    <div class="chips" role="group" aria-label="Starting region">${WORLD.nodes.map(n => `<button type="button" data-p="${n.id}" aria-pressed="${n.id === gSetup.start}">${esc(n.s)}</button>`).join('')}</div>
    <p class="k" id="startInfo">${gSetup.start ? startText(gSetup.start) : 'Each region is different: hot, cold or dry places slow a germ down at first, and big airports help it travel.'}</p>
    <div class="row end"><button type="button" class="g" id="back">← Back</button><button type="button" id="go" ${gSetup.start ? '' : 'disabled'}>Start spreading ▶</button></div>
  </section><aside class="side"><section class="card"><h3>How to play</h3><ul style="padding-left:18px;margin:6px 0;font-size:14.5px;line-height:1.45">
    <li>Time runs by itself. Pause any time.</li>
    <li>Earn <b>⚡ boost points</b> when your germ reaches new regions, as it spreads, and from quick science checks.</li>
    <li><b>🌬️ Spread</b> traits help it travel. <b>🛡️ Toughness</b> helps in hard places and slows the cure. <b>🤒 Symptoms</b> knock humans out but get noticed.</li>
    <li>Watch the 🔬 cure meter. Too strong too soon, and the world rushes the cure.</li></ul></section>
    <section class="card"><h3>Just a game</h3><p class="k" style="margin:6px 0 0">Real germs don't think or plan. Every trait here is a made-up cartoon power. At the end you'll see how real germs change and what really stops outbreaks.</p></section></aside></div>`;
  const box = $('mbox');
  const paint = () => {
    const col = GERM_LOOKS.find(l => l.id === gSetup.look).col;
    WORLD.nodes.forEach(n => { const g = box.querySelector(`[data-id="${n.id}"]`); g.classList.toggle('sel', n.id === gSetup.start); g.querySelector('path.f').style.fill = n.id === gSetup.start ? mix(col, 70) : 'var(--land)'; });
    app.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === gSetup.start));
    $('go').disabled = !gSetup.start; $('startInfo').innerHTML = gSetup.start ? startText(gSetup.start) : $('startInfo').innerHTML;
  };
  const pickStart = id => { gSetup.start = id; paint(); };
  wireMap(box, pickStart); app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => pickStart(b.dataset.p));
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { gSetup.look = b.dataset.l; app.querySelectorAll('[data-l]').forEach(x => x.setAttribute('aria-pressed', x.dataset.l === gSetup.look)); paint(); });
  $('gname').oninput = e => { gSetup.name = e.target.value; };
  $('back').onclick = menu; $('go').onclick = germStart;
  paint(); void look; toTop();
}
function startText(id) {
  const n = info(WORLD, id);
  const bits = [fmtN(n.pop) + ' people', n.clim + (n.dry ? ', dry' : n.wet ? ', rainy' : '') + ' climate', ['', 'small airports', 'busy airports', 'huge airport hub'][n.hub], 'health system ' + (n.health >= 0.8 ? 'very strong (notices germs fast)' : n.health >= 0.6 ? 'strong' : n.health >= 0.45 ? 'medium' : 'weaker')];
  return `<b>${esc(n.n)}:</b> ${esc(bits.join(' · '))}`;
}
function cleanName(s) { s = String(s || '').replace(/[^A-Za-z0-9 '\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); return s || 'Sir Sneezalot'; }
function germStart() {
  stopTimer();
  G = OB.newGerm({ name: cleanName(gSetup.name), look: gSetup.look, start: gSetup.start });
  G.col = GERM_LOOKS.find(l => l.id === gSetup.look).col; G.speed = 1; G.paused = false; G.tab = 'spread'; G.qNext = 30; G.qBank = OB.shuffle(GQ); G.qi = 0; G.shown = 0;
  germScreen(); germRun();
}
function germRun() { stopTimer(); if (!G || G.done || G.paused || G.quiz) return; G.timer = setInterval(germTick, [0, 900, 450, 220][G.speed]); }
function germTick() {
  if (!G) return stopTimer();
  OB.germDay(G);
  if (G.done) { stopTimer(); return germEnd(); }
  if (G.day >= G.qNext) { G.qNext += 35; germQuiz(); }
  germPaint();
}
document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.timer && !G.done) { G.paused = true; stopTimer(); if ($('pp')) germPaint(); } });
function germScreen() {
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <div class="hud" id="ghud"></div>
    <div class="row" style="margin:0 0 8px"><button type="button" id="pp"></button><span class="k">Speed</span><div class="tabs" role="group" aria-label="Speed" style="margin:0">${[1, 2, 3].map(s => `<button type="button" data-sp="${s}" aria-pressed="${G.speed === s}">${['', '1×', '2×', '4×'][s]}</button>`).join('')}</div></div>
    <div class="meter cure" id="gcure" style="--p:0%" role="img" aria-label="Cure 0 percent"><i></i></div>
    <p class="k" id="gcureT" style="margin:0 0 6px"></p>
    <div class="mapbox" id="mbox">${mapSVG(WORLD, 'World map colored by where ' + G.name + ' has spread')}<div id="ov"></div></div>
    <div class="legend">Germ spread: <span>none</span><i style="background:linear-gradient(90deg,var(--land),${G.col})"></i><span>everywhere</span> · dark = humans knocked out · 🧼 handwashing · ✈️🚫 airports closed · ⚓🚫 ports closed · 🚧 borders closed</div>
    <div class="ch"><h3>Humans over time <span class="k">(by day)</span></h3><div id="gchart"></div><div class="key"><span>Carrying the germ</span><span class="b">Knocked out</span></div></div>
  </section><aside class="side">
    <section class="card"><h3>⚡ Traits</h3><div class="tabs" role="tablist" aria-label="Trait groups">${TRAIT_GROUPS.map(([id, nm]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${G.tab === id}">${nm}</button>`).join('')}</div><div class="acts" id="gtraits"></div></section>
    <section class="card"><h3>🌍 World news</h3><ul class="news" id="glog"></ul></section>
  </aside></div>`;
  G.hist = G.hist || { i: [], d: [] };
  $('pp').onclick = () => { G.paused = !G.paused; germPaint(); germRun(); speak(G.paused ? 'Paused' : 'Playing'); };
  app.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { G.speed = +b.dataset.sp; app.querySelectorAll('[data-sp]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.sp === G.speed)); germRun(); });
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { G.tab = b.dataset.tab; app.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x.dataset.tab === G.tab)); traitsHTML(); });
  traitsHTML(); germPaint(); toTop();
}
function traitsHTML() {
  const box = $('gtraits'); if (!box) return;
  app.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x.dataset.tab === G.tab));
  box.innerHTML = TRAITS.filter(t => t.g === G.tab).map(t => `<button type="button" data-t="${t.id}"><span class="e" aria-hidden="true">${t.e}</span><span><b>${esc(t.n)}</b><small>${esc(t.d)}${t.req ? ' Needs ' + esc(TRAITS.find(x => x.id === t.req).n) + '.' : ''}</small></span><span class="c" data-tc="${t.id}"></span></button>`).join('');
  box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    const e = OB.buy(G, b.dataset.t); const t = TRAITS.find(x => x.id === b.dataset.t);
    speak(e || G.name + ' got ' + t.n + '.'); if (!e) LOG.push(`Germ Mode day ${G.day}: bought ${t.n}`);
    germPaint();
  });
  germPaint();
}
function germPaint() {
  if (!G || !$('ghud')) return;
  const g = OB.germNumbers(G), { vis, sev } = OB.stats(G);
  $('ghud').innerHTML = `<span class="pill">📅 Day <b>${G.day}</b></span><span class="pill">⚡ <b>${G.pts}</b> boost points</span><span class="pill">🧑‍🤝‍🧑 Humans left <b>${fmtN(g.humans)}</b></span><span class="pill">🦠 Carrying it <b>${fmtN(g.I)}</b></span><span class="pill">💫 Knocked out <b>${fmtN(g.D)}</b></span>`;
  $('pp').textContent = G.paused ? '▶ Play' : '⏸ Pause';
  const cm = $('gcure'); cm.style.setProperty('--p', G.cure + '%'); cm.setAttribute('aria-label', 'Cure ' + Math.round(G.cure) + ' percent');
  $('gcureT').textContent = G.cureDone ? '🔬 The cure is done and going out to every region.' : G.noticed ? `🔬 Cure research: ${Math.round(G.cure)}% · noticed on day ${G.noticeDay}` : `🕵️ Not noticed yet (how easy to notice: ${vis < 4 ? 'low' : vis < 12 ? 'medium' : 'high'}) · knockout power: ${sev}`;
  const box = $('mbox');
  G.nodes.forEach(n => {
    const el = box.querySelector(`[data-id="${n.id}"]`); if (!el) return;
    const inf = (n.I + n.D) / n.N;
    el.querySelector('path.f').style.fill = inf > 0 ? mix(G.col, 15 + 85 * Math.sqrt(Math.min(1, inf))) : 'var(--land)';
    el.querySelector('path.ko').setAttribute('opacity', (0.8 * n.D / n.N).toFixed(3));
    box.querySelector(`[data-i="${n.id}"]`).textContent = (n.hand ? '🧼' : '') + (n.air ? '✈️🚫' : '') + (n.port ? '⚓🚫' : '') + (n.border ? '🚧' : '');
  });
  box.querySelectorAll('.rt').forEach(r => { const A = G.nodes.find(x => x.id === r.dataset.a), B = G.nodes.find(x => x.id === r.dataset.b); const air = r.classList.contains('air'); r.classList.toggle('cut', air ? (A.air || B.air) : (A.port || B.port)); });
  TRAITS.forEach(t => {
    const b = app.querySelector(`[data-t="${t.id}"]`); if (!b) return;
    const why = OB.canBuy(G, t.id), own = !!G.owned[t.id];
    b.setAttribute('aria-pressed', own); b.disabled = own || !!why;
    app.querySelector(`[data-tc="${t.id}"]`).textContent = own ? '✓ Has it' : t.c + ' ⚡';
  });
  if (G.day !== G.lastHist) { G.lastHist = G.day; if (G.day % 2 === 0 || G.done) { G.hist.i.push(g.I); G.hist.d.push(g.D); } }
  if (G.day % 4 === 0 || G.done || !$('gchart').innerHTML) $('gchart').innerHTML = chart([{ v: G.hist.i, c: 'a' }, { v: G.hist.d, c: 'b' }], { xs: 2, label: 'Humans carrying the germ and knocked out over time (days along the bottom)' });
  if (G.log.length !== G.shown) {
    G.log.slice(0, G.log.length - G.shown).reverse().forEach(e => { if (/noticed|spotted|cure|Random mutation|last humans/i.test(e.t)) speak(e.t); });
    G.shown = G.log.length;
    $('glog').innerHTML = G.log.slice(0, 30).map(e => `<li><b>Day ${e.d}:</b> ${esc(e.t)}</li>`).join('');
  }
}
function germQuiz() {
  G.quiz = true; stopTimer();
  const q = G.qBank[G.qi++ % G.qBank.length];
  const ov = $('ov'); ov.className = 'overlay';
  ov.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="Science check"><div id="qbox"></div><p class="k">Right on the first try: +3 ⚡</p></div>`;
  askQ($('qbox'), q, first => {
    G.qN++; if (first) { G.qRight++; G.pts += 3; }
    ov.className = ''; ov.innerHTML = ''; G.quiz = false; germPaint(); germRun(); $('pp').focus();
  });
}
function germEnd() {
  stopTimer();
  const g = OB.germNumbers(G), ko = 100 * g.D / g.totN, win = G.result === 'win';
  if (win) { P.germWins = (P.germWins || 0) + 1; }
  P.germBest = Math.max(P.germBest || 0, Math.round(ko)); saveP();
  const msg = `Germ Mode: ${win ? 'won' : 'lost'} on day ${G.day}, ${ko.toFixed(1)}% knocked out, cure ${Math.round(G.cure)}%`;
  GS.run(msg); LOG.push(msg + '. Traits: ' + Object.keys(G.owned).map(id => TRAITS.find(t => t.id === id).n).join(', '));
  const N = k => G.nodes.filter(n => n[k]).length;
  const head = win ? `🏆 ${esc(G.name)} knocked out every human` : G.result === 'cured' ? '🔬 The cure won' : G.result === 'fizzled' ? `💨 ${esc(G.name)} died out` : '⏱️ The world held on';
  const lesson = win ? 'You spread far before anyone noticed, then struck everywhere at once. Real health teams work hard so a real germ never gets that head start.'
    : G.result === 'cured' ? 'Scientists finished the cure while people were still standing. The cure trained everyone\'s immune system, and the germ ran out of people to infect.'
    : G.result === 'fizzled' ? 'Your germ ran out of people to spread to. When a germ knocks people out too fast, or the world slows it down, the chain of spreading breaks.'
    : 'Humans held on for 500 days.';
  const left = G.nodes.filter(n => n.S + n.R > n.N * 0.05).map(n => info(WORLD, n.id).n);
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <p class="k">Germ Mode · ${esc(G.name)}</p><h2>${head}</h2><p>${esc(lesson)}</p>
    <table class="t"><tbody>
      <tr><td>Days</td><td><b>${G.day}</b></td></tr>
      <tr><td>Humans knocked out</td><td><b>${ko.toFixed(1)}%</b></td></tr>
      <tr><td>Cure research</td><td>${Math.round(G.cure)}%${G.noticeDay ? ` (doctors noticed on day ${G.noticeDay})` : ' (never noticed)'}</td></tr>
      <tr><td>The world fought back</td><td>🧼 ${N('hand')} handwashing campaigns · ✈️ ${N('air')} airport closures · ⚓ ${N('port')} port closures · 🚧 ${N('border')} border closures</td></tr>
      ${left.length && !win ? `<tr><td>Where humans held out</td><td>${esc(left.join(', '))}</td></tr>` : ''}
      <tr><td>Random mutations</td><td>${G.mutations || 0}</td></tr>
      <tr><td>Science checks</td><td>${G.qRight} of ${G.qN} right on the first try</td></tr></tbody></table>
    <div class="ch"><h3>Humans over time</h3>${chart([{ v: G.hist.i, c: 'a' }, { v: G.hist.d, c: 'b' }], { xs: 2, label: 'Humans carrying the germ and knocked out over time (days along the bottom)' })}<div class="key"><span>Carrying the germ</span><span class="b">Knocked out</span></div></div>
    <div class="row end"><button type="button" class="g" id="menu">Menu</button><button type="button" class="g" id="stop">Try Stop the Outbreak 🛡️</button><button type="button" id="again">Play again 🦠</button></div>
  </section><aside class="side"><section class="card"><h3>How real germs change</h3><p style="font-size:14.5px;margin:6px 0">Real germs can't buy traits. When germs copy themselves, random changes called <b>mutations</b> happen. Most don't help. The rare ones that help a germ spread or survive get passed on, and over many generations they become common. That's <b>natural selection</b>.</p></section>
    <section class="card"><h3>What really stops outbreaks</h3><ul style="padding-left:18px;margin:6px 0;font-size:14.5px;line-height:1.45">
      <li>🧪 <b>Testing</b> finds cases early.</li><li>🧼 <b>Handwashing</b> and covering coughs block the easiest paths.</li><li>🏠 <b>Staying home when sick</b> breaks chains of spreading.</li>
      <li>🏥 <b>Clinics and hospitals</b> help sick people get well.</li><li>💉 <b>Vaccines</b> train immune systems ahead of time.</li><li>🤝 <b>Countries sharing data</b> speeds up research.</li></ul>
      <p class="k" style="margin:4px 0 0">Your germ was noticed ${G.noticeDay ? `on day ${G.noticeDay}` : 'never'}. In real life, the faster an illness is noticed, the more time everyone has to act.</p></section></aside></div>`;
  $('menu').onclick = menu; $('again').onclick = germSetup; $('stop').onclick = () => missionIntro(0);
  speak(head.replace(/<[^>]+>/g, '')); toTop();
  G.done = true;
}

menu();

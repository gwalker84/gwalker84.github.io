/* Periodic Table Explorer: explore all 118 elements, then five quiz games. Element data is in elements.js (window.PT_EL). */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const say = t => { $('say').textContent = ''; setTimeout(() => { $('say').textContent = t; }, 30); };

/* ---------- element data ---------- */
const FAM = {
  am: ['Alkali metal', 'Alkali metals', 'Very soft, very reactive metals with 1 electron in the outer shell. They are never found pure in nature.'],
  ae: ['Alkaline earth metal', 'Alkaline earth metals', 'Shiny, reactive metals with 2 electrons in the outer shell.'],
  tm: ['Transition metal', 'Transition metals', 'The middle block of the table. Most are hard, shiny metals that conduct electricity and heat well.'],
  pt: ['Post-transition metal', 'Post-transition metals', 'Softer metals just to the right of the transition metals.'],
  md: ['Metalloid', 'Metalloids', 'Elements along the staircase line with some properties of metals and some of nonmetals. Many are semiconductors used in electronics.'],
  nm: ['Nonmetal', 'Other nonmetals', 'Usually dull, brittle as solids, and poor conductors of electricity and heat. Living things are built mostly from these.'],
  hl: ['Halogen', 'Halogens', 'Very reactive nonmetals with 7 electrons in the outer shell. Halogen means "salt maker": they join with metals to make salts.'],
  ng: ['Noble gas', 'Noble gases', 'Their outer shell is full, so they almost never react with other elements.'],
  la: ['Lanthanide', 'Lanthanides', 'Soft, shiny metals often called rare earth elements. They are used in magnets, lasers and screens.'],
  ac: ['Actinide', 'Actinides', 'Every actinide is radioactive. Only thorium and uranium are found in large amounts in nature.']
};
const STATE = { s: 'Solid', l: 'Liquid', g: 'Gas', u: 'Unknown' };
const METAL = { am: 'metal', ae: 'metal', tm: 'metal', pt: 'metal', la: 'metal', ac: 'metal', md: 'metalloid', nm: 'nonmetal', hl: 'nonmetal', ng: 'nonmetal' };
const LATIN = { 11: 'natrium', 19: 'kalium', 26: 'ferrum', 29: 'cuprum', 47: 'argentum', 50: 'stannum', 51: 'stibium', 74: 'wolfram, its other name', 79: 'aurum', 80: 'hydrargyrum', 82: 'plumbum' };
const BATTLE = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22,24,26,27,28,29,30,35,36,47,50,53,54,55,74,78,79,80,82,86,92];
const E = [null];
(window.PT_EL || []).forEach(a => {
  const z = a[0], br = a[3].charAt(0) === '[';
  const mass = parseFloat(a[3].replace(/[\[\]]/g, ''));
  E[z] = { z, sym: a[1], name: a[2], massTxt: a[3], mass, br, fam: a[4], st: a[5], fact: a[6], uses: a[7], pred: z >= 104 };
});
function shells(z) {
  const order = [[1,0],[2,0],[2,1],[3,0],[3,1],[4,0],[3,2],[4,1],[5,0],[4,2],[5,1],[6,0],[4,3],[5,2],[6,1],[7,0],[5,3],[6,2],[7,1]];
  const sh = [0,0,0,0,0,0,0,0]; let left = z;
  for (const [n, l] of order) { if (!left) break; const k = Math.min(left, 2 * (2 * l + 1)); sh[n] += k; left -= k; }
  /* real atoms that fill differently from the simple rule: [from shell, to shell, electrons moved] */
  const X = { 24: [4,3,1], 29: [4,3,1], 41: [5,4,1], 42: [5,4,1], 44: [5,4,1], 45: [5,4,1], 46: [5,4,2], 47: [5,4,1], 57: [4,5,1], 58: [4,5,1], 64: [4,5,1], 78: [6,5,1], 79: [6,5,1], 89: [5,6,1], 90: [5,6,2], 91: [5,6,1], 92: [5,6,1], 93: [5,6,1], 96: [5,6,1], 103: [6,7,1] };
  if (X[z]) { const [a, b, k] = X[z]; sh[a] -= k; sh[b] += k; }
  const out = sh.slice(1); while (out.length && !out[out.length - 1]) out.pop(); return out;
}
function pos(z) { /* [grid row, grid column]; rows 9 and 10 hold the lanthanides and actinides */
  if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
  if (z <= 10) return [2, z <= 4 ? z - 2 : z + 8];
  if (z <= 18) return [3, z <= 12 ? z - 10 : z];
  if (z <= 36) return [4, z - 18]; if (z <= 54) return [5, z - 36];
  if (z <= 56) return [6, z - 54]; if (z <= 71) return [9, z - 54]; if (z <= 86) return [6, z - 68];
  if (z <= 88) return [7, z - 86]; if (z <= 103) return [10, z - 86]; return [7, z - 100];
}
for (let z = 1; z <= 118; z++) { if (!E[z]) continue; const [r, c] = pos(z); E[z].row = r; E[z].col = c; E[z].period = r === 9 ? 6 : r === 10 ? 7 : r; E[z].group = r >= 9 ? null : c; E[z].sh = shells(z); }
const massNum = e => Math.round(e.mass);
const neutrons = e => massNum(e) - e.z;
const metalOf = e => METAL[e.fam];
const famName = e => FAM[e.fam][0];
const where = e => e.group ? 'Period ' + e.period + ', group ' + e.group : 'Period ' + e.period + ', ' + (e.fam === 'la' ? 'lanthanide' : 'actinide') + ' row';

/* ---------- saved progress (this device) ---------- */
const KEY = 'ptExplorer1';
let P = { seen: [], best: {} };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && Array.isArray(s.seen)) P = { seen: s.seen, best: s.best || {} }; } catch (e) {}
const saveP = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };

let mode = 'explore', view = 'fam', hl = null, Q = null, level = 's';
const GS = window.MWGame ? MWGame({ name: 'Periodic Table Explorer', key: 'ptable', area: 'sci', site: 'Science Lab',
  where: () => mode === 'explore' ? 'Exploring: ' + P.seen.length + ' of 118 elements opened' : (Q ? Q.title + ' ' + (Q.i + 1) + ' of ' + Q.n : 'Quiz games') }) : { answer() {}, run() {}, box() {} };
GS.box($('save'));

/* ---------- table ---------- */
const pt = $('pt'), cells = {};
function colorFor(e) {
  if (view === 'state') return 'var(--' + e.st + ')';
  if (view === 'met') return e.pred ? 'var(--u)' : 'var(--' + metalOf(e) + ')';
  return 'var(--' + e.fam + ')';
}
function build() {
  let h = '';
  for (let z = 1; z <= 118; z++) {
    const e = E[z];
    h += `<button type="button" class="el${e.st === 'u' ? ' u' : ''}" data-z="${z}" style="grid-row:${e.row};grid-column:${e.col}" aria-label="${esc(e.name + ', ' + e.sym + ', atomic number ' + z)}"><span class="n">${z}</span><span class="y">${e.sym}</span><span class="nm">${esc(e.name)}</span><span class="st" aria-hidden="true"></span></button>`;
  }
  h += '<div class="ph" style="grid-row:6;grid-column:3" aria-hidden="true">57–71</div><div class="ph" style="grid-row:7;grid-column:3" aria-hidden="true">89–103</div>';
  h += '<div class="gap" style="grid-row:8"></div><div class="fl" style="grid-row:9">Lanthanides</div><div class="fl" style="grid-row:10">Actinides</div>';
  pt.innerHTML = h;
  pt.querySelectorAll('.el').forEach(b => { cells[b.dataset.z] = b; });
  paint();
}
function paint() {
  for (let z = 1; z <= 118; z++) {
    const b = cells[z], e = E[z];
    b.style.setProperty('--c', colorFor(e));
    b.classList.toggle('seen', P.seen.indexOf(z) >= 0);
    b.querySelector('.st').textContent = view === 'state' ? (e.st === 'u' ? '?' : e.st) : '';
    const lab = e.name + ', ' + e.sym + ', atomic number ' + z + (view === 'state' ? ', ' + STATE[e.st].toLowerCase() : view === 'met' ? ', ' + (e.pred ? 'unknown' : metalOf(e)) : ', ' + famName(e).toLowerCase()) + (P.seen.indexOf(z) >= 0 && mode === 'explore' ? ', opened' : '');
    b.setAttribute('aria-label', lab);
  }
  legend(); progress(); highlight();
}
function legend() {
  let items;
  if (view === 'state') items = [['s', 'Solid'], ['l', 'Liquid'], ['g', 'Gas'], ['u', 'Unknown (too few atoms made)']];
  else if (view === 'met') items = [['metal', 'Metal'], ['metalloid', 'Metalloid'], ['nonmetal', 'Nonmetal'], ['u', 'Not known yet']];
  else items = Object.keys(FAM).map(k => [k, FAM[k][1]]);
  $('legend').innerHTML = items.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${hl === k}"><i style="background:var(--${k})"></i>${esc(t)}</button>`).join('');
}
function keyOf(e) { return view === 'state' ? e.st : view === 'met' ? (e.pred ? 'u' : metalOf(e)) : e.fam; }
function highlight() {
  const q = $('find').value.trim().toLowerCase();
  let any = false;
  for (let z = 1; z <= 118; z++) {
    const e = E[z]; let hit = false;
    if (q) hit = e.name.toLowerCase().startsWith(q) || e.sym.toLowerCase() === q || String(z) === q;
    else if (hl) hit = keyOf(e) === hl;
    cells[z].classList.toggle('hit', hit); if (hit) any = true;
  }
  pt.classList.toggle('dim', mode === 'explore' && (!!q || !!hl) && any);
}
function progress() {
  const n = P.seen.length;
  $('prog').innerHTML = `<span>Opened ${n} of 118</span><span class="bar" aria-hidden="true"><i style="--p:${Math.round(n / 1.18)}%"></i></span>${n >= 118 ? '<span>🏅 Table Master!</span>' : ''}`;
}
$('legend').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; hl = hl === b.dataset.k ? null : b.dataset.k; $('find').value = ''; legend(); highlight(); });
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
  view = b.dataset.view; hl = null;
  document.querySelectorAll('[data-view]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  paint();
}));
$('find').addEventListener('input', () => { hl = null; legend(); highlight(); });
$('find').addEventListener('keydown', ev => {
  if (ev.key !== 'Enter') return;
  ev.preventDefault();
  const q = $('find').value.trim().toLowerCase(); if (!q) return;
  let m = null; for (let z = 1; z <= 118 && !m; z++) { const e = E[z]; if (e.sym.toLowerCase() === q || String(z) === q) m = e; }
  for (let z = 1; z <= 118 && !m; z++) { if (E[z].name.toLowerCase().startsWith(q)) m = E[z]; }
  if (m) openEl(m.z); else say('No element matches ' + q + '.');
});
pt.addEventListener('click', ev => {
  const b = ev.target.closest('.el'); if (!b) return;
  const z = +b.dataset.z;
  if (mode === 'explore') openEl(z); else if (Q && Q.tap) Q.tap(z);
});
pt.addEventListener('keydown', ev => { /* arrow keys move around the table */
  const b = ev.target.closest('.el'); if (!b) return;
  const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[ev.key]; if (!d) return;
  ev.preventDefault();
  const e = E[+b.dataset.z]; let r = e.row, c = e.col;
  for (let step = 0; step < 20; step++) {
    r += d[0]; c += d[1];
    if (r === 8) r += d[0];
    if (r < 1 || r > 10 || c < 1 || c > 18) return;
    for (let z = 1; z <= 118; z++) if (E[z].row === r && E[z].col === c) { cells[z].focus(); return; }
  }
});

/* ---------- Bohr model ---------- */
function bohr(e, hideNucleus) {
  const sh = e.sh, k = sh.length, cx = 150, cy = 150, inner = 36, outer = 142;
  let s = `<svg viewBox="0 0 300 300" role="img" aria-label="${hideNucleus ? 'Bohr model of a mystery atom' : 'Bohr model of ' + esc(e.name)}: ${sh.join(', ')} electrons in its shells">`;
  s += `<defs><radialGradient id="bzE" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#bfe0ff"/><stop offset=".5" stop-color="#3d86f0"/><stop offset="1" stop-color="#1b4fb0"/></radialGradient><radialGradient id="bzP" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffb3a1"/><stop offset=".55" stop-color="#e2492b"/><stop offset="1" stop-color="#a02a14"/></radialGradient><radialGradient id="bzN" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#f1f1f1"/><stop offset=".55" stop-color="#a9adb6"/><stop offset="1" stop-color="#6c707a"/></radialGradient><radialGradient id="bzG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb35a" stop-opacity="0"/></radialGradient></defs>`;
  sh.forEach((n, i) => {
    const r = inner + (i + 1) * ((outer - inner) / k);
    s += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="1.5"/>`;
    const dot = Math.max(2.2, Math.min(6.5, (2 * Math.PI * r / n) / 3.2));
    s += `<g class="bsh" style="animation-duration:${(10 + i * 5)}s;animation-direction:${i % 2 ? 'reverse' : 'normal'}">`;
    for (let j = 0; j < n; j++) {
      const a = -Math.PI / 2 + j * 2 * Math.PI / n + i * 0.35;
      s += `<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${dot.toFixed(1)}" fill="#2f6fde" stroke="#fff" stroke-width=".8"/>`;
    }
    s += `</g>`;
  });
  s += `<circle class="bns" cx="${cx}" cy="${cy}" r="${inner - 6}" fill="#e8701a" fill-opacity=".9"/>`;
  { /* Fancy nucleus: a clump of protons and neutrons (shown only when Graphics is Fancy) */
    const np = Math.min(e.z, 18), nn = Math.min(hideNucleus ? np : Math.max(0, Math.round(neutrons(e))), 18), tot = np + nn, R0 = inner - 8, br = tot <= 2 ? 9 : Math.max(4.6, R0 / Math.sqrt(tot) * 1.05);
    let g = `<g class="bnf"><circle cx="${cx}" cy="${cy}" r="${inner + 6}" fill="url(#bzG)"/>`;
    for (let t = tot - 1; t >= 0; t--) { const rr = tot === 1 ? 0 : Math.sqrt((t + .5) / tot) * (R0 - br * .6), a = t * 2.39996; g += `<circle cx="${(cx + rr * Math.cos(a)).toFixed(1)}" cy="${(cy + rr * Math.sin(a)).toFixed(1)}" r="${br.toFixed(1)}" fill="url(#bz${(t % 2 === 0 && np > 0 && t / 2 < np) || nn === 0 ? 'P' : 'N'})"/>`; }
    s += g + `</g>`; }
  if (hideNucleus) s += `<text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="26" font-family="Fredoka,Lexend,sans-serif" fill="#fff" class="bzt">?</text>`;
  else s += `<text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="11.5" font-family="Lexend,sans-serif" fill="#fff" class="bzt">${e.z} p+</text><text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="11.5" font-family="Lexend,sans-serif" fill="#fff" class="bzt">${e.br ? '~' : ''}${neutrons(e)} n</text>`;
  return s + '</svg>';
}

/* ---------- element card ---------- */
let cur = 1;
function openEl(z) {
  cur = z; const e = E[z];
  if (P.seen.indexOf(z) < 0) { P.seen.push(z); saveP(); paint(); if (P.seen.length === 118) say('You opened all 118 elements. Table Master!'); }
  const outerN = e.sh[e.sh.length - 1];
  const nNote = e.br ? `No stable kind. The longest-lasting kind has mass number ${massNum(e)}, so ${massNum(e)} − ${z} = ${neutrons(e)}.` : `Round the mass: ${e.massTxt} → ${massNum(e)}. Then ${massNum(e)} − ${z} protons = ${neutrons(e)}.`;
  const links = [];
  if (z <= 18) links.push(`<a href="../atom-builder/">⚛️ Build ${esc(e.name)} in the Atom Builder</a>`);
  if (BATTLE.indexOf(z) >= 0) links.push(`<a href="../element-battles/">🃏 ${esc(e.name)} is in Element Card Battles</a>`);
  const hNote = z === 1 ? ' Hydrogen sits above group 1, but it is a nonmetal gas, not an alkali metal.' : '';
  $('dBody').innerHTML = `<div class="dbody"><div>
   <div class="big"><div class="btile" style="--c:var(--${e.fam})" aria-hidden="true"><span class="n">${z}</span><span class="y">${e.sym}</span><span class="m">${e.massTxt}</span></div>
   <div><h2 id="dName">${esc(e.name)}</h2><p>Symbol ${e.sym} · Atomic number ${z} · Atomic mass ${e.massTxt}</p><p>${where(e)}</p></div></div>
   <div class="parts" aria-label="Particles in one neutral atom">
    <div class="p"><b>${z}</b>protons<small>Same as the atomic number</small></div>
    <div class="ne"><b>${e.br ? '~' : ''}${neutrons(e)}</b>neutrons<small>${esc(nNote)}</small></div>
    <div class="e"><b>${z}</b>electrons<small>Same as protons in a neutral atom</small></div></div>
   ${e.pred ? '<div class="box pred"><p>⚠ Scientists have made only a few atoms of this element, and they break apart quickly. Its family, state and electron shells are predictions.</p></div>' : ''}
   <ul class="facts">
    <li><b>Family:</b> ${esc(FAM[e.fam][1])}. ${esc(FAM[e.fam][2])}${hNote}</li>
    <li><b>Type:</b> ${e.pred ? 'Not known for sure (predicted ' + metalOf(e) + ')' : metalOf(e).charAt(0).toUpperCase() + metalOf(e).slice(1)}</li>
    <li><b>At room temperature:</b> ${e.st === 'u' ? 'Unknown. Too few atoms have been made to tell.' : STATE[e.st] + (z === 85 ? ' (predicted)' : '')}</li>
    <li><b>Electrons in the outer shell:</b> ${outerN}${e.fam === 'ng' && z <= 86 ? ' (full, so it does not react easily)' : ''}</li>
   </ul>
   <div class="box"><h3>💡 Cool fact</h3><p>${esc(e.fact)}</p></div>
   <div class="box"><h3>🏠 Where you find it</h3><p>${esc(e.uses)}</p></div>
   ${links.length ? '<div class="links">' + links.join('') + '</div>' : ''}
  </div>
  <div class="bohr">${bohr(e)}<p><b>Bohr model</b>: ${e.sh.length} shell${e.sh.length > 1 ? 's' : ''} with ${e.sh.join(', ')} electrons${e.pred ? ' (predicted)' : ''}.</p><p>The orange nucleus holds the protons (p+) and neutrons (n). Electrons (blue) move around it in shells.</p></div></div>`;
  $('dPrev').disabled = z === 1; $('dNext').disabled = z === 118;
  const d = $('dlg'); if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  d.scrollTop = 0;
}
$('dClose').onclick = () => { $('dlg').close(); if (cells[cur]) cells[cur].focus(); };
$('dlg').addEventListener('close', () => { if (cells[cur] && mode === 'explore') cells[cur].focus(); });
$('dlg').addEventListener('click', ev => { if (ev.target === $('dlg')) $('dlg').close(); });
$('dPrev').onclick = () => { if (cur > 1) openEl(cur - 1); };
$('dNext').onclick = () => { if (cur < 118) openEl(cur + 1); };

/* ---------- tabs ---------- */
function setMode(m) {
  mode = m; Q = null;
  $('tabX').setAttribute('aria-pressed', String(m === 'explore')); $('tabQ').setAttribute('aria-pressed', String(m !== 'explore'));
  $('tools').classList.toggle('hide', m !== 'explore'); $('hint').classList.toggle('hide', m !== 'explore');
  $('quiz').classList.toggle('hide', m === 'explore');
  showTable(m === 'explore', false);
  if (m !== 'explore') menu(); else paint();
}
function showTable(on, plain) {
  $('tw').classList.toggle('hide', !on);
  $('swipe').classList.toggle('hide', !on);
  pt.classList.toggle('plain', !!plain);
  if (on && plain) $('tw').scrollLeft = 0;
  pt.querySelectorAll('.el').forEach(b => b.classList.remove('ok', 'no', 'show', 'hit'));
  pt.classList.remove('dim');
  if (on && !plain) paint();
}
$('tabX').onclick = () => setMode('explore');
$('tabQ').onclick = () => setMode('quiz');

/* ---------- quiz games ---------- */
const STARTER = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,26,28,29,30,35,47,50,53,54,78,79,80,82,92];
const ALL = Array.from({ length: 118 }, (_, i) => i + 1);
const pool = () => level === 's' ? STARTER : ALL;
const GAMES = [
  { id: 'find', e: '🎯', t: 'Find It', c: '#2f6fde', d: 'Tap the right element on the table by its name, symbol, number or family.', run: findIt },
  { id: 'sym', e: '🔤', t: 'Symbol Match', c: '#6b4bd6', d: 'Match names and symbols, including the tricky ones like Fe, Na and Au.', run: symbolMatch },
  { id: 'count', e: '🔢', t: 'Count the Particles', c: '#e8701a', d: 'Find protons, neutrons and electrons, and read Bohr models.', run: countParts },
  { id: 'mys', e: '🕵️', t: 'Mystery Element', c: '#0b8a8f', d: 'Read the clues one at a time and tap the mystery element. Fewer clues, more points.', run: mystery },
  { id: 'met', e: '⚖️', t: 'Metal or Not?', c: '#2e7d4f', d: 'Sort elements and properties into metals, nonmetals and metalloids.', run: metalSort }
];
const starsFor = (s, max) => { const p = s / max; return p >= 0.999 ? 3 : p >= 0.8 ? 2 : p >= 0.6 ? 1 : 0; };
const starTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function menu() {
  Q = null; showTable(false);
  const lvlName = level === 's' ? 'Starter' : 'All 118';
  $('quiz').innerHTML = `<h2>Quiz games</h2><p class="k">Pick a level, then a game. Each game is 10 questions (Mystery Element is 5 elements). Take your time: there is no timer.</p>
   <div class="lvl" role="group" aria-label="Level"><button type="button" data-l="s" aria-pressed="${level === 's'}">🌱 Starter: elements 1–20 plus famous ones like iron, gold and silver</button><button type="button" data-l="a" aria-pressed="${level === 'a'}">🚀 All 118 elements (7th and 8th grade challenge)</button></div>
   <div class="games">${GAMES.map(g => { const b = P.best[g.id + '_' + level] || 0; return `<button type="button" data-g="${g.id}" style="--c:${g.c}"><span class="e" aria-hidden="true">${g.e}</span><b>${g.t}</b><small>${g.d}</small><span class="stars" aria-label="Best on ${lvlName}: ${b} of 3 stars">${starTxt(b)}</span></button>`; }).join('')}</div>`;
  $('quiz').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { level = b.dataset.l; menu(); });
  $('quiz').querySelectorAll('[data-g]').forEach(b => b.onclick = () => GAMES.find(g => g.id === b.dataset.g).run());
}
function newRound(g, n, max) {
  Q = { id: g.id, title: g.t, n, i: 0, score: 0, max: max || n, tap: null };
  return Q;
}
function header(extra) {
  return `<div class="qtop"><b>${GAMES.find(g => g.id === Q.id).e} ${Q.title} · ${level === 's' ? 'Starter' : 'All 118'}</b><span class="k">${extra || 'Question ' + (Q.i + 1) + ' of ' + Q.n + ' · Score ' + Q.score}</span><button type="button" class="g" id="qQuit">Back to games</button></div>`;
}
function wireQuit() { const b = $('qQuit'); if (b) b.onclick = () => menu(); }
function finish() {
  const g = GAMES.find(x => x.id === Q.id), st = starsFor(Q.score, Q.max), k = g.id + '_' + level;
  const before = P.best[k] || 0; if (st > before) { P.best[k] = st; saveP(); }
  GS.run(g.t + ' (' + (level === 's' ? 'Starter' : 'All') + '): ' + Q.score + '/' + Q.max);
  const msg = st === 3 ? 'Perfect round! You really know your elements.' : st === 2 ? 'Great job! Play again to go for 3 stars.' : st === 1 ? 'Nice start. Open a few elements in Explore, then try again.' : 'Keep practicing. Exploring the table first will help a lot.';
  showTable(false);
  $('quiz').innerHTML = header('Done') + `<h2>${g.e} Round complete</h2><p class="qq">${Q.score} of ${Q.max} ${g.id === 'mys' ? 'points' : 'right'}</p><p class="stars" style="font-size:34px" aria-label="${st} of 3 stars">${starTxt(st)}</p><p>${msg}${st > before ? ' New best!' : ''}</p>
   <div class="row"><button type="button" id="qAgain">Play again</button><button type="button" class="g" id="qMenu">Pick another game</button></div>`;
  wireQuit(); $('qAgain').onclick = () => g.run(); $('qMenu').onclick = () => menu(); $('qAgain').focus();
  say('Round complete. ' + Q.score + ' of ' + Q.max + '. ' + st + ' stars.');
}
function nextBtn(fn) {
  const r = document.createElement('div'); r.className = 'row';
  const b = document.createElement('button'); b.type = 'button'; b.textContent = Q.i + 1 >= Q.n ? 'See my score' : 'Next →';
  b.onclick = () => { Q.i++; if (Q.i >= Q.n) finish(); else fn(); };
  r.appendChild(b); $('qfb').after(r); b.focus();
}
function mcq(question, opts, right, onDone) { /* opts: array of strings; right: index */
  const order = shuffle(opts.map((t, i) => i));
  const box = document.createElement('div'); box.className = 'opts';
  order.forEach(i => { const b = document.createElement('button'); b.type = 'button'; b.textContent = opts[i]; b.dataset.i = i; box.appendChild(b); });
  box.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return;
    const ok = +b.dataset.i === right;
    box.querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === right) x.classList.add('ok'); });
    if (!ok) b.classList.add('no');
    onDone(ok);
  });
  return box;
}
function feedback(ok, txt) {
  const f = $('qfb'); f.className = 'fb ' + (ok ? 'ok' : 'no');
  f.innerHTML = (ok ? '<b class="okt">✅ Correct!</b> ' : '<b class="not">❌ Not quite.</b> ') + txt;
  say(f.textContent);
}
function tileHTML(e, hide) { return `<div class="qtile" aria-label="${hide ? 'Element tile' : esc(e.name)}"><span class="n">${e.z}</span><span class="y">${e.sym}</span><span class="m">${e.massTxt}</span></div>`; }

/* Game 1: Find It (tap on the table) */
function findIt() {
  const g = GAMES[0]; newRound(g, 10);
  const famQ = level === 's' ? ['ng', 'am', 'hl', 'ae'] : ['ng', 'am', 'hl', 'ae', 'md', 'tm', 'la', 'ac'];
  const targets = shuffle(pool()).slice(0, 10);
  const kinds = shuffle(['name', 'name', 'name', 'sym', 'sym', 'sym', 'num', 'num', 'fam', 'fam']);
  function ask() {
    const kind = kinds[Q.i]; let prompt, test, show;
    if (kind === 'fam') {
      const f = pick(famQ);
      prompt = `Tap any <b>${esc(FAM[f][0].toLowerCase())}</b>.`; test = z => E[z].fam === f; show = ALL.find(z => E[z].fam === f); Q.why = FAM[f][1] + ': ' + FAM[f][2];
    } else {
      const e = E[targets[Q.i]];
      prompt = kind === 'name' ? `Tap <b>${esc(e.name)}</b>.` : kind === 'sym' ? `Tap the element with the symbol <b>${e.sym}</b>.` : `Tap element number <b>${e.z}</b>.`;
      test = z => z === e.z; show = e.z; Q.why = '';
    }
    let tries = 0, done = false;
    showTable(true, true);
    $('quiz').innerHTML = header() + `<p class="qq">${prompt}</p><p class="k">Tap it on the table below. Hint: the table is ordered by atomic number, left to right.</p><div id="qfb" class="fb">Your answer will show here.</div>`;
    wireQuit();
    Q.tap = z => {
      if (done) return; const e = E[z]; tries++;
      if (test(z)) {
        done = true; cells[z].classList.add('ok');
        if (tries === 1) Q.score++;
        GS.answer('7.PS1.1', tries === 1);
        feedback(true, `That's ${esc(e.name)} (${e.sym}), number ${z}. ${Q.why ? esc(Q.why) : ''}`);
        nextBtn(ask);
      } else {
        cells[z].classList.add('no');
        if (tries >= 2) {
          done = true; GS.answer('7.PS1.1', false); cells[show].classList.add('show');
          feedback(false, `That's ${esc(e.name)} (${e.sym}, ${z}). The glowing tile is ${kind === 'fam' ? 'one right answer' : 'the answer'}: ${esc(E[show].name)} (${E[show].sym}, ${show}).`);
          nextBtn(ask);
        } else {
          const f = $('qfb'); f.className = 'fb no'; f.innerHTML = `<b class="not">That's ${esc(e.name)} (${e.sym}, number ${z}).</b> Try once more.`; say('That is ' + e.name + '. Try once more.');
        }
      }
    };
    $('quiz').scrollIntoView({ block: 'nearest' });
  }
  ask();
}

/* Game 2: Symbol Match */
function fakeSyms(e) {
  const letters = e.name.toLowerCase().replace(/[^a-z]/g, '').split('');
  const out = new Set();
  letters.slice(1).forEach(c => out.add(e.name[0].toUpperCase() + c));
  if (LATIN[e.z]) out.add(e.name[0].toUpperCase());
  out.delete(e.sym); return [...out];
}
function symbolMatch() {
  const g = GAMES[1]; newRound(g, 10);
  const base = shuffle(pool());
  let targets = base.slice(0, 10);
  const lat = Object.keys(LATIN).map(Number).filter(z => pool().indexOf(z) >= 0 && z !== 74 && z !== 51);
  if (!targets.some(z => LATIN[z])) targets[0] = pick(lat);
  if (level === 'a' && targets.filter(z => LATIN[z]).length < 2) targets[1] = pick(lat.filter(z => z !== targets[0]));
  targets = shuffle(targets);
  const dirs = shuffle([0, 0, 0, 0, 0, 1, 1, 1, 1, 1]);
  function ask() {
    const e = E[targets[Q.i]], toSym = !dirs[Q.i];
    let opts, q;
    const others = pool().filter(z => z !== e.z).map(z => E[z]);
    if (toSym) {
      q = `What is the symbol for <b>${esc(e.name)}</b>?`;
      const real = shuffle(others.filter(o => o.sym[0] === e.sym[0] || o.sym[0] === e.name[0])).map(o => o.sym);
      const fakes = shuffle(fakeSyms(e)).filter(s => !E.some(x => x && x.sym === s && x.z !== e.z));
      const set = [];
      [real[0], fakes[0], real[1], fakes[1], real[2]].forEach(s => { if (s && s !== e.sym && set.indexOf(s) < 0 && set.length < 3) set.push(s); });
      while (set.length < 3) { const s = pick(others).sym; if (set.indexOf(s) < 0) set.push(s); }
      opts = [e.sym].concat(set);
    } else {
      q = `Which element has the symbol <b>${e.sym}</b>?`;
      const near = shuffle(others.filter(o => o.name[0] === e.sym[0] || o.sym[0] === e.sym[0])).map(o => o.name);
      const set = near.slice(0, 3);
      while (set.length < 3) { const s = pick(others).name; if (set.indexOf(s) < 0) set.push(s); }
      opts = [e.name].concat(set);
    }
    $('quiz').innerHTML = header() + `<p class="qq">${q}</p><div id="qbox"></div><div id="qfb" class="fb">Pick an answer.</div>`;
    wireQuit();
    $('qbox').appendChild(mcq(q, opts, 0, ok => {
      if (ok) Q.score++; GS.answer('7.PS1.1', ok);
      const lat = LATIN[e.z] ? ` The symbol ${e.sym} comes from ${LATIN[e.z].indexOf(',') > 0 ? LATIN[e.z] : 'its Latin name, ' + LATIN[e.z]}.` : '';
      feedback(ok, `${esc(e.name)} is ${e.sym}.${lat} A symbol is one or two letters: the first is a capital and the second is lowercase.`);
      nextBtn(ask);
    }));
  }
  ask();
}

/* Game 3: Count the Particles */
function numOpts(right, cands) {
  const set = [right];
  cands.forEach(v => { if (v >= 0 && set.indexOf(v) < 0 && set.length < 4) set.push(v); });
  let d = 1; while (set.length < 4) { [right + d, right - d].forEach(v => { if (v >= 0 && set.indexOf(v) < 0 && set.length < 4) set.push(v); }); d++; }
  return set;
}
function countParts() {
  const g = GAMES[2]; newRound(g, 10);
  const stable = pool().filter(z => !E[z].br);
  const bohrPool = pool().filter(z => z <= (level === 's' ? 20 : 36));
  const kinds = shuffle(['p', 'p', 'e', 'e', 'n', 'n', 'n', 'outer', 'which', 'which']);
  function ask() {
    const kind = kinds[Q.i];
    const e = E[pick(kind === 'n' ? stable : kind === 'outer' || kind === 'which' ? bohrPool : pool())];
    let q, opts, why, pic = '';
    if (kind === 'p') { q = `How many <b>protons</b> are in one atom of ${esc(e.name)}?`; opts = numOpts(e.z, [massNum(e), neutrons(e), e.z + 1, e.z * 2]); why = `The atomic number is ${e.z}, and the atomic number always equals the number of protons.`; pic = tileHTML(e); }
    else if (kind === 'e') { q = `How many <b>electrons</b> are in a neutral atom of ${esc(e.name)}?`; opts = numOpts(e.z, [massNum(e), neutrons(e), e.z - 1, e.sh[e.sh.length - 1]]); why = `A neutral atom has the same number of electrons as protons, and the atomic number (${e.z}) tells you the protons.`; pic = tileHTML(e); }
    else if (kind === 'n') { q = `About how many <b>neutrons</b> are in an atom of ${esc(e.name)}? Use the tile.`; opts = numOpts(neutrons(e), [e.z, massNum(e), massNum(e) + e.z, neutrons(e) + 1]); why = `Round the atomic mass: ${e.massTxt} → ${massNum(e)}. Then subtract the protons: ${massNum(e)} − ${e.z} = ${neutrons(e)} neutrons.`; pic = tileHTML(e); }
    else if (kind === 'outer') { const o = e.sh[e.sh.length - 1]; q = `This is a Bohr model of ${esc(e.name)}. How many electrons are in its <b>outer shell</b>?`; opts = numOpts(o, [e.z, e.sh.length, o + 1, o - 1, 8]); why = `Count only the dots on the outermost ring: ${o}. All its shells hold ${e.sh.join(', ')}.`; pic = `<div class="bohr" style="max-width:260px">${bohr(e)}</div>`; }
    else { const nb = shuffle(ALL.filter(z => z !== e.z && Math.abs(z - e.z) <= 3)).slice(0, 3); q = `This Bohr model shows a neutral atom. Count the electrons. <b>Which element is it?</b>`; opts = [e.name].concat(nb.map(z => E[z].name)); why = `It has ${e.z} electrons (${e.sh.join(' + ')}). A neutral atom has as many electrons as protons, so the atomic number is ${e.z}: ${esc(e.name)}.`; pic = `<div class="bohr" style="max-width:260px">${bohr(e, true)}</div>`; }
    const labels = opts.map(String);
    $('quiz').innerHTML = header() + `<p class="qq">${q}</p>${pic}<div id="qbox"></div><div id="qfb" class="fb">Pick an answer.</div>`;
    wireQuit();
    $('qbox').appendChild(mcq(q, labels, 0, ok => { if (ok) Q.score++; GS.answer('7.PS1.1', ok); feedback(ok, why); nextBtn(ask); }));
  }
  ask();
}

/* Game 4: Mystery Element (clues, tap the table) */
function mystery() {
  const g = GAMES[3]; newRound(g, 5, 20);
  const cand = shuffle(pool().filter(z => E[z].st !== 'u' && !/^Only science research/.test(E[z].uses) && z !== 85));
  const targets = cand.slice(0, 5);
  function clues(e) {
    const re = new RegExp(e.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const st = { s: 'a solid', l: 'a liquid', g: 'a gas' }[e.st];
    return [
      `At room temperature I am ${st}, and I am a ${metalOf(e)}.`,
      `Where you find me: ${e.uses.replace(re, '▒▒▒')}`,
      `My family: ${FAM[e.fam][1].toLowerCase()}.`,
      `My address on the table: ${where(e).toLowerCase()}.`
    ];
  }
  function ask() {
    const e = E[targets[Q.i]], cl = clues(e); let shown = 1, done = false, guessed = [];
    showTable(true, true);
    function draw(msg) {
      $('quiz').innerHTML = header('Element ' + (Q.i + 1) + ' of 5 · Points ' + Q.score) + `<p class="qq">Who am I? Tap your guess on the table.</p><ol class="clues">${cl.slice(0, shown).map(c => '<li>' + esc(c) + '</li>').join('')}</ol>
       <p class="k">Worth ${5 - shown} point${5 - shown === 1 ? '' : 's'} now.${guessed.length ? ' Not: ' + guessed.map(z => esc(E[z].name)).join(', ') + '.' : ''}</p>
       ${!done && shown < 4 ? '<div class="row"><button type="button" class="g" id="qMore">Show another clue</button></div>' : ''}<div id="qfb" class="fb">${msg || 'Make a guess, or ask for another clue.'}</div>`;
      wireQuit();
      const m = $('qMore'); if (m) m.onclick = () => { shown++; draw('Here is another clue.'); say(cl[shown - 1]); };
    }
    draw();
    Q.tap = z => {
      if (done) return;
      if (z === e.z) {
        done = true; const pts = 5 - shown; Q.score += pts; cells[z].classList.add('ok'); GS.answer('7.PS1.1', true);
        draw(); feedback(true, `I'm ${esc(e.name)} (${e.sym}, number ${e.z}). +${pts} point${pts === 1 ? '' : 's'}. ${esc(e.fact)}`); nextBtn(ask);
      } else {
        if (guessed.indexOf(z) < 0) guessed.push(z);
        cells[z].classList.add('no');
        if (shown < 4) { shown++; draw(`Not ${esc(E[z].name)}. Here is another clue.`); say('Not ' + E[z].name + '. ' + cl[shown - 1]); }
        else {
          done = true; GS.answer('7.PS1.1', false); cells[e.z].classList.add('show'); draw();
          feedback(false, `Not ${esc(E[z].name)}. The mystery element was ${esc(e.name)} (${e.sym}, number ${e.z}), shown glowing on the table.`); nextBtn(ask);
        }
      }
    };
  }
  ask();
}

/* Game 5: Metal, nonmetal or metalloid */
const PROPS = [
  ['Shiny, bends without breaking, and conducts electricity and heat well.', 'metal'],
  ['Can be hammered into thin sheets and pulled into wires.', 'metal'],
  ['Found on the left side and in the middle of the periodic table.', 'metal'],
  ['Dull, and a solid piece shatters or crumbles when you hit it.', 'nonmetal'],
  ['Does not conduct electricity or heat well. Many of these are gases at room temperature.', 'nonmetal'],
  ['Found to the right of the staircase line (plus hydrogen).', 'nonmetal'],
  ['Shiny like a metal but brittle, and conducts electricity only a little. Used to make computer chips.', 'metalloid'],
  ['Has some properties of metals and some of nonmetals. Found along the staircase line.', 'metalloid']
];
function metalSort() {
  const g = GAMES[4]; newRound(g, 10);
  const ok = z => z !== 1 && z !== 85 && z !== 84 && z < 104;
  const p = pool().filter(ok);
  const by = t => shuffle(p.filter(z => metalOf(E[z]) === t));
  const els = [].concat(by('metal').slice(0, 3), by('nonmetal').slice(0, 2), by('metalloid').slice(0, 1));
  const props = shuffle(PROPS).slice(0, 4);
  const items = shuffle(els.map(z => ({ z })).concat(props.map(pr => ({ pr }))));
  function ask() {
    const it = items[Q.i], ans = it.z ? metalOf(E[it.z]) : it.pr[1];
    const q = it.z ? `Is <b>${esc(E[it.z].name)}</b> (${E[it.z].sym}) a metal, a nonmetal or a metalloid?` : `Which kind of element is described here?<br><span style="font-weight:400">“${esc(it.pr[0])}”</span>`;
    const opts = ['Metal', 'Nonmetal', 'Metalloid'], right = ['metal', 'nonmetal', 'metalloid'].indexOf(ans);
    $('quiz').innerHTML = header() + `<p class="qq">${q}</p>${it.z ? '<p class="k">Hint: think about where it sits compared with the staircase line between boron and astatine.</p>' : ''}<div id="qbox"></div><div id="qfb" class="fb">Pick an answer.</div>`;
    wireQuit();
    const box = mcq(q, opts, right, good => {
      if (good) Q.score++; GS.answer('5.PS1.3', good);
      let why;
      if (it.z) { const e = E[it.z]; why = `${esc(e.name)} is a ${ans}. It is in the ${esc(FAM[e.fam][1].toLowerCase())} family (${where(e).toLowerCase()}).`; }
      else why = ans === 'metal' ? 'Metals are shiny, bend instead of breaking, and conduct electricity and heat.' : ans === 'nonmetal' ? 'Nonmetals are usually dull and brittle and do not conduct well. Many are gases.' : 'Metalloids are in between: some properties of metals and some of nonmetals. Silicon is the famous one.';
      feedback(good, why); nextBtn(ask);
    });
    box.style.gridTemplateColumns = 'repeat(auto-fit,minmax(140px,1fr))';
    $('qbox').appendChild(box);
  }
  ask();
}

/* ---------- start ---------- */
build();
const h = decodeURIComponent((location.hash || '').slice(1)).trim().toLowerCase();
if (h) { for (let z = 1; z <= 118; z++) if (E[z].sym.toLowerCase() === h || String(z) === h || E[z].name.toLowerCase() === h) { openEl(z); break; } }
window.PTX = { E, shells, pos, openEl, setMode }; /* for testing */
})();

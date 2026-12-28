/* Volcano Watch game logic */
const $ = id => document.getElementById(id);
const app = $('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let cur = null;
const LOG = [];
const GS = MWGame({ name: 'Volcano Watch', key: 'volc', area: 'sci', site: 'Science Lab',
  where: () => cur ? VOLC[cur.ch].t + (cur.day ? ', day ' + cur.day : '') : 'Volcano list',
  notes: () => LOG.length ? 'Observatory log:\n' + LOG.join('\n') : '' });
GS.box($('save'));
let P = { stars: {} };
try { P = Object.assign(P, JSON.parse(localStorage.getItem('volcanoWatch1')) || {}); } catch (e) {}
function saveP() { try { localStorage.setItem('volcanoWatch1', JSON.stringify(P)); } catch (e) {} }
const say = document.createElement('p'); say.className = 'sr'; say.setAttribute('aria-live', 'polite'); document.body.appendChild(say);
function speak(t) { say.textContent = ''; setTimeout(() => { say.textContent = t; }, 50); }
function toTop() { try { window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); } }
function starStr(n) { return '★'.repeat(n) + '☆'.repeat(3 - n); }
function lvlTag(l) { const L = LEVELS[l]; return `<span class="lvl ${L.c}">${L.e} ${L.n}</span>`; }
function fmt(x) { return (Math.round(x * 10) / 10).toLocaleString('en-US'); }
function nice(x) { if (x <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(x))); for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= x) return m * p; return 10 * p; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- menu ---------- */
function menu() {
  cur = null;
  const next = VOLC.findIndex((v, i) => !P.stars[v.id]);
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <h2>Pick a volcano to watch</h2>
    <p>You are the scientist on duty at a volcano observatory. Every day you read four signals, then set the alert level. When you call a <b>Warning</b>, the town starts to evacuate. Call it too late and people are still there when the volcano erupts. Call it too early, or for no reason, and people stop trusting you.</p>
    <p class="k">Each volcano is based on a real event. Numbers are simplified so you can see the patterns.</p>
    <div class="chaps">${VOLC.map((v, i) => `<button type="button" data-ch="${i}" class="${i === next ? 'next' : ''}"><span class="e" aria-hidden="true">${v.e}</span><b>${i + 1}. ${esc(v.t)}</b><small>${esc(v.where)}</small><small>${esc(v.learn)}</small><span class="stars" aria-label="${P.stars[v.id] || 0} of 3 stars">${starStr(P.stars[v.id] || 0)}</span></button>`).join('')}</div>
  </section><aside class="side">${guideCard()}${signsCard()}</aside></div>`;
  app.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { const i = +b.dataset.ch; VOLC[i].kind === 'design' ? designStart() : brief(i); });
}
function guideCard() {
  return `<section class="card"><h3>Alert levels</h3><ul class="guide">${LEVELS.map(L => `<li>${lvlTag(LEVELS.indexOf(L))} ${esc(L.d)}</li>`).join('')}</ul></section>`;
}
function signsCard() {
  return `<section class="card"><h3>The warning signs</h3><ul class="guide">
    <li>📈 <b>More earthquakes:</b> magma is cracking rock as it pushes up.</li>
    <li>⬆️ <b>Shallower earthquakes:</b> the magma is getting closer to the surface.</li>
    <li>💨 <b>More gas:</b> rising magma lets gas escape. A sudden drop while everything else rises can mean the vent is plugged.</li>
    <li>🎈 <b>Ground swelling:</b> magma is filling up under the volcano like a balloon.</li></ul></section>`;
}

/* ---------- briefing ---------- */
function brief(ch) {
  const v = VOLC[ch];
  cur = { ch, day: 0, calls: [], evac: 0, trust: 100, qs: {}, qRight: 0, qN: 0, pick: null, sent: false };
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <p class="k">${esc(v.where)}</p><h2>${v.e} ${esc(v.t)}</h2>
    <p>${esc(v.intro)}</p>
    <div class="note"><b>The danger:</b> ${esc(v.hazard)}</div>
    <table class="sum"><tr><th>Town to protect</th><td>${esc(v.town)} (${esc(v.people)})</td></tr>
      <tr><th>Where</th><td>${esc(v.dist)}</td></tr>
      <tr><th>Time to evacuate</th><td>${v.L} ${v.L === 1 ? 'day' : 'days'} of <b>Warning</b> before the eruption</td></tr></table>
    <p class="k">${v.L === 1 ? 'Call a Warning at least 1 day before the eruption' : `Keep the alert at Warning for ${v.L} days in a row before the eruption`} so everyone gets out. If you drop below Warning, people head back home. If you raise the alert higher than the data shows, the town trusts you less, and people evacuate more slowly when they don't trust you.</p>
    <div class="row end"><button type="button" class="g" id="back">← Volcano list</button><button type="button" id="go">Start watching</button></div>
  </section><aside class="side"><section class="card map"><h3>Hazard map</h3>${mapSVG(v)}</section>${guideCard()}</aside></div>`;
  $('back').onclick = menu; $('go').onclick = () => { cur.day = 1; day(); };
  toTop(); $('go').focus({ preventScroll: true });
}

/* ---------- charts ---------- */
function frame(n, ymax, base, unit, w, h) {
  const L = 38, B = 20, T = 8, R = 6, pw = w - L - R, ph = h - B - T;
  const y = v => T + ph - ph * (v / ymax), x = i => L + pw * (i + 0.5) / n;
  let s = '';
  [0, 0.5, 1].forEach(f => { const yy = y(ymax * f); s += `<line class="ax" x1="${L}" x2="${w - R}" y1="${yy}" y2="${yy}"/><text x="${L - 4}" y="${yy + 4}" text-anchor="end">${fmt(ymax * f)}</text>`; });
  for (let i = 0; i < n; i++) if (n <= 8 || i % 2 === 0 || i === n - 1) s += `<text x="${x(i)}" y="${h - 5}" text-anchor="middle">${i + 1}</text>`;
  if (base > 0) s += `<line class="base" x1="${L}" x2="${w - R}" y1="${y(base)}" y2="${y(base)}"/><text x="${w - R}" y="${y(base) - 3}" text-anchor="end">normal</text>`;
  return { s, x, y, pw, L, T, ph };
}
function chartBars(vals, n, base, label) {
  const w = 300, h = 130, ymax = nice(Math.max(base * 2, ...vals) * 1.15), F = frame(n, ymax, base, '', w, h), bw = Math.max(4, F.pw / n * 0.62);
  let s = F.s; vals.forEach((v, i) => { const yy = F.y(v); s += `<rect class="bar${i === vals.length - 1 ? ' today' : ''}" x="${F.x(i) - bw / 2}" y="${yy}" width="${bw}" height="${Math.max(0, F.y(0) - yy)}" rx="2"/>`; });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${s}</svg>`;
}
function chartLine(vals, n, base, cls, label) {
  const w = 300, h = 130, ymax = nice(Math.max(base * 2, ...vals, 1) * 1.15), F = frame(n, ymax, base, '', w, h);
  let s = F.s, pts = vals.map((v, i) => `${F.x(i)},${F.y(v)}`).join(' ');
  if (vals.length > 1) s += `<polyline class="ln ${cls}" points="${pts}"/>`;
  vals.forEach((v, i) => { s += `<circle class="dot ${cls}" cx="${F.x(i)}" cy="${F.y(v)}" r="${i === vals.length - 1 ? 5 : 3}"/>`; });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${s}</svg>`;
}
function chartDepth(vals, n, base, label) {
  const w = 300, h = 130, L = 38, B = 20, T = 14, R = 6, pw = w - L - R, ph = h - B - T, dmax = nice(Math.max(base, ...vals, 5));
  const y = d => T + ph * (d / dmax), x = i => L + pw * (i + 0.5) / n;
  let s = `<line class="surf" x1="${L}" x2="${w - R}" y1="${T}" y2="${T}"/><text x="${w - R}" y="${T - 3}" text-anchor="end">surface</text>`;
  [0, 0.5, 1].forEach(f => { const yy = y(dmax * f); if (f) s += `<line class="ax" x1="${L}" x2="${w - R}" y1="${yy}" y2="${yy}"/>`; s += `<text x="${L - 4}" y="${yy + 4}" text-anchor="end">${fmt(dmax * f)} km</text>`; });
  for (let i = 0; i < n; i++) if (n <= 8 || i % 2 === 0 || i === n - 1) s += `<text x="${x(i)}" y="${h - 5}" text-anchor="middle">${i + 1}</text>`;
  vals.forEach((d, i) => { s += `<circle class="dep" cx="${x(i)}" cy="${y(d)}" r="${i === vals.length - 1 ? 6 : 4}" opacity="${i === vals.length - 1 ? 1 : 0.6}"/>`; });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${s}</svg>`;
}
function change(a, b, unit, lowerIsUp) {
  if (a === undefined) return '';
  if (Math.abs(b - a) < 1e-9) return ` <span class="fl">● same as yesterday</span>`;
  const up = b > a;
  if (lowerIsUp) return up ? ` <span class="dn">▼ deeper than yesterday (${fmt(a)} km)</span>` : ` <span class="up">▲ shallower than yesterday (${fmt(a)} km)</span>`;
  return up ? ` <span class="up">▲ up from ${fmt(a)}${unit}</span>` : ` <span class="dn">▼ down from ${fmt(a)}${unit}</span>`;
}
function dashboard(v, d) {
  const n = v.q.length + (v.E ? 1 : 0), i = d - 1, sl = k => v[k].slice(0, d);
  const uu = v.uUnit === 'm' ? ' m' : ' cm';
  const cards = [
    ['📈 Earthquakes per day', `<b>${fmt(v.q[i])}</b> today${change(v.q[i - 1], v.q[i], '')}`, chartBars(sl('q'), n, v.base.q, `Earthquakes per day for days 1 to ${d}: ${sl('q').join(', ')}`)],
    ['⬆️ How deep are the quakes?', `<b>${fmt(v.dep[i])} km</b> deep${change(v.dep[i - 1], v.dep[i], '', true)}`, chartDepth(sl('dep'), n, v.base.dep, `Average earthquake depth in kilometers for days 1 to ${d}: ${sl('dep').join(', ')}`)],
    ['💨 ' + v.gLabel, `<b>${fmt(v.g[i])}</b> tons today${change(v.g[i - 1], v.g[i], ' t')}`, chartLine(sl('g'), n, v.base.g, 'g', `${v.gLabel} in tons per day for days 1 to ${d}: ${sl('g').join(', ')}`)],
    ['🎈 ' + v.uLabel, `<b>${fmt(v.u[i])}${uu}</b> total${change(v.u[i - 1], v.u[i], uu)}`, chartLine(sl('u'), n, v.base.u, 'u', `${v.uLabel} in ${v.uUnit === 'm' ? 'meters' : 'centimeters'} since day 1, for days 1 to ${d}: ${sl('u').join(', ')}`)]
  ];
  return `<div class="charts">${cards.map(c => `<div class="ch"><h3>${c[0]}</h3><p class="now">${c[1]}</p>${c[2]}</div>`).join('')}</div>`;
}

/* ---------- side panel ---------- */
function townCard(v) {
  const low = cur.trust < 50;
  return `<section class="card map"><h3>${esc(v.town)}</h3><p class="k" style="margin:2px 0 6px">${esc(v.people)} · ${esc(v.dist)}</p>${mapSVG(v)}
    <p style="margin:8px 0 0"><b>Evacuation:</b> ${Math.round(cur.evac)}% out</p><div class="meter" role="img" aria-label="Evacuation ${Math.round(cur.evac)} percent"><i style="--p:${cur.evac}%"></i></div>
    <p style="margin:6px 0 0"><b>Town trust:</b> ${cur.trust}%${low ? ' (low: people leave more slowly)' : ''}</p><div class="meter trust${low ? ' low' : ''}" role="img" aria-label="Town trust ${cur.trust} percent"><i style="--p:${cur.trust}%"></i></div>
    <p class="k" style="margin:6px 0 0">Needs ${v.L} ${v.L === 1 ? 'day' : 'days'} of Warning to get everyone out.</p></section>`;
}

/* ---------- a day at the observatory ---------- */
function day() {
  const v = VOLC[cur.ch], d = cur.day, q = v.Q[d], qDone = !q || cur.qs[d];
  cur.pick = null; cur.sent = false;
  const nowLvl = cur.calls.length ? cur.calls[cur.calls.length - 1] : null;
  app.innerHTML = `<div class="wrap"><section class="card stage">
    <div class="hud"><span class="pill">${v.e} ${esc(v.t)}</span><span class="pill">Day ${d}</span><span class="pill">Current alert: ${nowLvl === null ? 'not set yet' : lvlTag(nowLvl)}</span></div>
    <div class="note"><b>Field report, day ${d}:</b> ${esc(v.notes[d - 1])}</div>
    ${dashboard(v, d)}
    <div id="task"></div>
  </section><aside class="side">${townCard(v)}${guideCard()}</aside></div>`;
  qDone ? chooser() : askQ(q, d, chooser);
  toTop();
}
function askQ(q, key, then) {
  const box = $('task');
  if (!q._ord) q._ord = shuffle(q.o.map((t, i) => i));
  let tries = 0;
  box.innerHTML = `<div class="card" style="background:var(--soft)"><h3>🔎 Science question</h3><p>${esc(q.t)}</p><div class="opts" id="opts">${q._ord.map(i => `<button type="button" data-o="${i}">${esc(q.o[i])}</button>`).join('')}</div><div id="qfb"></div></div>`;
  box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    const ok = +b.dataset.o === q.a; tries++;
    if (tries === 1) { cur.qN++; if (ok) cur.qRight++; GS.answer(q.std, ok); }
    if (!ok) { b.classList.add('no'); b.disabled = true; $('qfb').innerHTML = `<div class="fb no"><b class="not">Not quite.</b> Look at the data again and try another answer.</div>`; speak('Not quite. Try another answer.'); return; }
    b.classList.add('ok'); box.querySelectorAll('[data-o]').forEach(x => x.disabled = true);
    if (key !== null) cur.qs[key] = true;
    $('qfb').innerHTML = `<div class="fb ok"><b class="okt">${tries === 1 ? 'Right!' : 'That\'s it.'}</b> ${esc(q.why)}</div><div class="row end"><button type="button" id="qnext">Continue</button></div>`;
    speak((tries === 1 ? 'Right! ' : 'That is it. ') + q.why);
    $('qnext').onclick = then; $('qnext').focus();
  });
}
function chooser() {
  const v = VOLC[cur.ch], d = cur.day;
  $('task').innerHTML = `<h3>Set today's alert level</h3><p class="k" style="margin:2px 0">Look at all four signals. Compare today with yesterday and with the dashed "normal" line.</p>
    <div class="alerts" role="group" aria-label="Alert level">${LEVELS.map((L, i) => `<button type="button" data-l="${i}" aria-pressed="false"><span class="e" aria-hidden="true">${L.e}</span>${L.n}<small>${i === 3 ? 'Evacuate the danger zone' : ['All quiet', 'Above normal', 'Rising fast'][i]}</small></button>`).join('')}</div>
    <div class="row end"><button type="button" id="send" disabled>Send today's call</button></div><div id="fb"></div>`;
  $('task').querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
    if (cur.sent) return;
    cur.pick = +b.dataset.l; $('task').querySelectorAll('[data-l]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); $('send').disabled = false;
  });
  $('send').onclick = send;
}
function trendWords(v, d) {
  const i = d - 1, out = [];
  if (i > 0) {
    const r = (k) => v[k][i] - v[k][i - 1];
    const qr = r('q'), gr = r('g'), ur = r('u'), dr = r('dep');
    out.push(`earthquakes ${qr > 0 ? 'rose to' : qr < 0 ? 'fell to' : 'stayed at'} ${fmt(v.q[i])} a day`);
    if (dr < 0) out.push(`the quakes got shallower (${fmt(v.dep[i])} km)`);
    out.push(`gas ${gr > 0 ? 'rose to' : gr < 0 ? 'fell to' : 'stayed at'} ${fmt(v.g[i])} tons`);
    out.push(`the ground ${ur > 0.05 ? 'rose ' + fmt(ur) + (v.uUnit === 'm' ? ' m' : ' cm') : ur < -0.05 ? 'sank a little' : 'stopped rising'}`);
    let s = 'Since yesterday, ' + out.join(', ') + '.';
    if (gr < 0 && qr > 0 && ur > 0) s += ' Watch out: gas is falling while quakes and swelling rise. The vent may be plugged, trapping pressure.';
    if (qr < 0 && ur <= 0.05 && gr <= 0) s += ' The signals are settling back toward normal.';
    return s;
  }
  return `Today: ${fmt(v.q[0])} earthquakes, ${fmt(v.g[0])} tons of gas. Compare these with the dashed "normal" lines.`;
}
function send() {
  if (cur.pick === null || cur.sent) return;
  const v = VOLC[cur.ch], d = cur.day, l = cur.pick, [lo, hi] = v.lv[d - 1], fit = l >= lo && l <= hi;
  cur.sent = true; cur.calls.push(l); GS.answer('6.ESS3.2', fit);
  if (l > hi) cur.trust = Math.max(0, cur.trust - 10 * (l - hi));
  const step = 100 / v.L * (cur.trust < 50 ? 0.5 : 1);
  let evacMsg = '';
  if (l === 3) { cur.evac = Math.min(100, cur.evac + step); evacMsg = cur.evac >= 100 ? 'Everyone in the danger zone is out.' : `People are leaving: ${Math.round(cur.evac)}% out${cur.trust < 50 ? ', slowly, because trust is low' : ''}.`; }
  else if (cur.evac > 0) { cur.evac = 0; evacMsg = 'You lowered the alert, so people went back home. The evacuation starts over.'; }
  const fitWord = lo === hi ? lvlTag(lo) : `${lvlTag(lo)} or ${lvlTag(hi)}`;
  let head, cls;
  if (fit) { head = `<b class="okt">Good call.</b> Observatory scientists would choose ${fitWord} here.`; cls = 'ok'; }
  else if (l > hi) { head = `<b class="not">Higher than the data shows.</b> Scientists would choose ${fitWord}. Too-high alerts cost the town's trust (now ${cur.trust}%).`; cls = 'no'; }
  else { const nearE = v.E && v.E - d <= v.L + 1; head = `<b class="not">Lower than the data shows.</b> Scientists would choose ${fitWord}.${nearE ? ' People near the volcano need time to get out!' : ''}`; cls = 'no'; }
  const last = v.E ? d + 1 === v.E : d === v.q.length;
  $('task').querySelectorAll('[data-l]').forEach(b => b.disabled = true); $('send').disabled = true;
  $('fb').innerHTML = `<div class="fb ${cls}">${head}<br>${esc(trendWords(v, d))}${evacMsg ? `<br><b>${esc(evacMsg)}</b>` : ''}</div>
    <div class="row end"><button type="button" id="nextd">${last ? (v.E ? 'Next day…' : 'See what happens') : 'Next day →'}</button></div>`;
  speak((fit ? 'Good call. ' : 'Not quite. ') + trendWords(v, d) + ' ' + evacMsg);
  $('nextd').onclick = () => { cur.day++; if (v.E && cur.day === v.E) erupt(); else if (!v.E && cur.day > v.q.length) calmEnd(); else day(); };
  $('nextd').focus({ preventScroll: true });
  const side = app.querySelector('.side'); if (side) side.innerHTML = townCard(v) + guideCard();
  const hp = app.querySelectorAll('.hud .pill')[2]; if (hp) hp.innerHTML = 'Current alert: ' + lvlTag(l);
}

/* ---------- eruption and endings ---------- */
function erupt() {
  const v = VOLC[cur.ch];
  cur.outcome = cur.evac >= 100 ? 'safe' : cur.evac >= 50 ? 'part' : 'late';
  const msg = { safe: `<b class="okt">${esc(v.town)} was empty.</b> Your warning came in time, and everyone in the danger zone got out.`,
    part: `<b class="not">Only part of the town got out in time.</b> The roads were jammed when the eruption hit. One more day of Warning would have done it.`,
    late: `<b class="not">The warning came too late.</b> Most people were still in ${esc(v.town)} when the eruption hit.` }[cur.outcome];
  app.innerHTML = `<section class="card stage"><div class="hud"><span class="pill">${v.e} ${esc(v.t)}</span><span class="pill">Day ${cur.day}: eruption</span></div>
    <h2>The volcano erupts!</h2><div class="scene">${sceneSVG(v.kind, cur.outcome)}</div>
    <p>${esc(v.erupt)}</p><div class="fb ${cur.outcome === 'safe' ? 'ok' : 'no'}">${msg}</div>
    <div class="row end"><button type="button" id="cont">Continue</button></div></section>`;
  speak('The volcano erupts! ' + v.erupt);
  $('cont').onclick = endQ; toTop(); $('cont').focus({ preventScroll: true });
}
function calmEnd() {
  const v = VOLC[cur.ch], warned = cur.calls.some(l => l === 3);
  cur.outcome = warned ? 'false' : 'safe';
  app.innerHTML = `<section class="card stage"><div class="hud"><span class="pill">${v.e} ${esc(v.t)}</span><span class="pill">Day ${cur.day}</span></div>
    <h2>The unrest fades</h2><div class="scene">${sceneSVG('none', cur.outcome)}</div>
    <p>${esc(v.calm)}</p>
    <div class="fb ${warned ? 'no' : 'ok'}">${warned ? `<b class="not">False alarm.</b> You called a Warning and the town evacuated, but no eruption came. Hotels and ski lifts lost business, and some people say they won't leave next time.` : `<b class="okt">No false alarm.</b> You kept people informed and closed the dangerous spot without emptying the whole town.`}</div>
    <div class="row end"><button type="button" id="cont">Continue</button></div></section>`;
  $('cont').onclick = endQ; toTop(); $('cont').focus({ preventScroll: true });
}
function endQ() {
  const v = VOLC[cur.ch];
  app.innerHTML = `<section class="card stage"><h2>${v.e} One last question</h2><div id="task"></div></section>`;
  askQ(v.Q.end, 'end', debrief); toTop();
}
function debrief() {
  const v = VOLC[cur.ch], fits = cur.calls.map((l, i) => l >= v.lv[i][0] && l <= v.lv[i][1]), nfit = fits.filter(Boolean).length;
  const s1 = cur.outcome === 'safe', s2 = nfit / cur.calls.length >= 0.7, s3 = cur.qN ? cur.qRight / cur.qN >= 0.7 : true;
  const st = (s1 ? 1 : 0) + (s2 ? 1 : 0) + (s3 ? 1 : 0);
  P.stars[v.id] = Math.max(P.stars[v.id] || 0, st); saveP();
  GS.run(`${v.t}: ${st}/3 stars`);
  LOG.push(`${v.t}: ${cur.calls.map(l => LEVELS[l].n).join(', ')}. ${{ safe: 'Town safe', part: 'Part of town out', late: 'Warning too late', false: 'False alarm' }[cur.outcome]}. ${nfit}/${cur.calls.length} calls fit the data, ${cur.qRight}/${cur.qN} questions right first try.`);
  const nx = cur.ch + 1 < VOLC.length ? cur.ch + 1 : null;
  app.innerHTML = `<div class="wrap"><section class="card stage"><p class="k">${esc(v.where)}</p><h2>${v.e} ${esc(v.t)}: your report</h2>
    <p class="stars" style="font-size:30px" aria-label="${st} of 3 stars">${starStr(st)}</p>
    <ul class="guide">
      <li>${s1 ? '⭐' : '☆'} <b>Town safe:</b> ${v.E ? (s1 ? 'everyone got out before the eruption.' : `the town needed ${v.L} ${v.L === 1 ? 'day' : 'days'} of Warning in a row right before the eruption.`) : (s1 ? 'no false alarm.' : 'you called a Warning, but no eruption came.')}</li>
      <li>${s2 ? '⭐' : '☆'} <b>Good calls:</b> ${nfit} of ${cur.calls.length} days matched what scientists would choose (7 of 10 earns the star).</li>
      <li>${s3 ? '⭐' : '☆'} <b>Data reader:</b> ${cur.qRight} of ${cur.qN} science questions right on the first try.</li></ul>
    <h3 style="margin-top:10px">Your calls, day by day</h3>
    <div class="calls">${cur.calls.map((l, i) => `<span class="${fits[i] ? 'ok' : 'no'}" title="Scientists: ${LEVELS[v.lv[i][0]].n}${v.lv[i][1] !== v.lv[i][0] ? ' or ' + LEVELS[v.lv[i][1]].n : ''}">Day ${i + 1}: ${LEVELS[l].e} ${LEVELS[l].n}${fits[i] ? '' : ' ✗'}</span>`).join('')}</div>
    <p class="k">✗ means scientists would have picked a different level that day.</p>
    <div class="real"><b>What really happened:</b> ${esc(v.real)}</div>
    <div class="row end"><button type="button" class="g" id="list">Volcano list</button><button type="button" class="g" id="again">Play again</button>${nx !== null ? `<button type="button" id="nx">Next: ${esc(VOLC[nx].t)} →</button>` : ''}</div>
  </section><aside class="side">${signsCard()}</aside></div>`;
  speak(`Report: ${st} of 3 stars.`);
  $('list').onclick = menu; $('again').onclick = () => brief(cur.ch);
  if (nx !== null) $('nx').onclick = () => VOLC[nx].kind === 'design' ? designStart() : brief(nx);
  toTop();
}

/* ---------- chapter 6: design a warning system ---------- */
function designStart() {
  const ch = VOLC.findIndex(v => v.kind === 'design');
  cur = { ch, design: true, sel: {}, qi: 0, qRight: 0, qN: 0, qs: {} };
  app.innerHTML = `<div class="wrap"><section class="card stage"><p class="k">Mount Rowan (a made-up volcano)</p><h2>📡 Design a Warning System</h2>
    <p>Mount Rowan just woke up after 300 years. The town of Ash Creek sits at its foot, and the village of Mill Ford is down the river valley. You have <b>$10 million</b> to spend on sensors, alarms and plans. Then a test eruption will show whether your system saves both places.</p>
    <div class="note"><b>Two kinds of tools:</b> some find the eruption sooner (sensors), and some help people get out faster or block the danger (mitigation). You need both.</div>
    <p>First, three planning questions.</p>
    <div class="row end"><button type="button" class="g" id="back">← Volcano list</button><button type="button" id="go">Start planning</button></div>
  </section><aside class="side">${signsCard()}</aside></div>`;
  $('back').onclick = menu; $('go').onclick = designQ; toTop();
}
function designQ() {
  if (cur.qi >= DQ.length) return build();
  app.innerHTML = `<section class="card stage"><div class="hud"><span class="pill">📡 Warning System</span><span class="pill">Question ${cur.qi + 1} of ${DQ.length}</span></div><div id="task"></div></section>`;
  askQ(DQ[cur.qi], null, () => { cur.qi++; designQ(); }); toTop();
}
function spent() { return TOOLS.reduce((s, t) => s + (cur.sel[t.k] ? t.c : 0), 0); }
function build() {
  const sp = spent(), over = sp > BUDGET;
  app.innerHTML = `<div class="wrap"><section class="card stage"><div class="hud"><span class="pill">📡 Warning System</span><span class="pill">Spent: $${fmt(sp)}M of $${BUDGET}M</span></div>
    <h2>Build your system</h2><p class="k">Tap a tool to add or remove it. Ash Creek needs ${BASE_EVAC} days to evacuate unless you speed that up.</p>
    <div class="meter${over ? ' low' : ' trust'}" role="img" aria-label="Spent ${fmt(sp)} million of ${BUDGET} million dollars"><i style="--p:${Math.min(100, sp / BUDGET * 100)}%"></i></div>
    ${over ? `<div class="fb no"><b class="not">Over budget by $${fmt(sp - BUDGET)}M.</b> Remove something before you test.</div>` : ''}
    <div class="tools">${TOOLS.map(t => `<button type="button" data-t="${t.k}" aria-pressed="${!!cur.sel[t.k]}"><span class="e" aria-hidden="true">${t.e}</span><span><b>${esc(t.n)}</b><small>${esc(t.d)}</small></span><span class="c">$${fmt(t.c)}M</span></button>`).join('')}</div>
    <div class="row end"><button type="button" class="g" id="back">← Volcano list</button><button type="button" id="test" ${over || sp === 0 ? 'disabled' : ''}>Run the test eruption</button></div>
  </section><aside class="side"><section class="card map"><h3>Ash Creek and Mill Ford</h3>${mapSVG({ kind: 'design', town: 'Ash Creek' })}</section></aside></div>`;
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t; cur.sel[k] = !cur.sel[k]; const y = scrollY; build(); scrollTo(0, y); const nb = app.querySelector(`[data-t="${k}"]`); if (nb) nb.focus({ preventScroll: true }); });
  $('back').onclick = menu; $('test').onclick = runTest;
}
function simulate(sel) {
  const owned = TOOLS.filter(t => sel[t.k] && t.sees);
  let warn = ROWAN_E, why = 'No sensor saw it coming, so the first sign was the eruption itself.';
  for (let d = 1; d <= ROWAN_E; d++) {
    const kinds = new Set(owned.filter(t => t.sees <= d).map(t => t.s));
    if (kinds.size >= 2) { warn = d; why = `Two kinds of signals agreed on day ${d}, so scientists were sure enough to warn.`; break; }
  }
  if (warn === ROWAN_E && owned.length) {
    const first = Math.min(...owned.map(t => t.sees)), kinds = new Set(owned.map(t => t.s));
    if (kinds.size === 1) { warn = Math.min(ROWAN_E, first + 2); why = `Your sensors only measured ${[...kinds][0]}. With only one kind of signal, scientists waited 2 more days to be sure, until day ${warn}.`; }
  }
  const reach = sel.siren ? 0 : 1;
  const evacT = Math.max(1, BASE_EVAC - (sel.map ? 1 : 0) - (sel.drill ? 1 : 0) - (sel.bridge ? 2 : 0));
  const done = warn + reach + evacT, safe = done <= ROWAN_E, river = !!(sel.lahar || sel.sabo);
  return { warn, why, reach, evacT, done, safe, river };
}
function runTest() {
  const R = simulate(cur.sel), log = [];
  for (let d = 1; d <= ROWAN_E; d++) {
    const seen = TOOLS.filter(t => cur.sel[t.k] && t.sees === d).map(t => `${t.e} ${t.n} picks up ${t.s}`);
    const ev = [];
    if (seen.length) ev.push(seen.join('; '));
    if (d === R.warn && R.warn < ROWAN_E) ev.push('🔴 Warning issued');
    if (d === R.warn + R.reach && R.reach && R.warn < ROWAN_E) ev.push('📻 Word finally reaches everyone (no sirens)');
    if (d === Math.min(R.done, ROWAN_E) && R.safe) ev.push('✅ Ash Creek is empty');
    if (d === ROWAN_E) ev.push('🌋 Eruption! Lahars rush down the river');
    log.push(`<div><b>Day ${d}</b><span>${ev.length ? esc(ev.join(' · ')) : '<span class="k">No new signals.</span>'}</span></div>`);
  }
  const s1 = R.safe, s2 = R.river, s3 = cur.qN ? cur.qRight / cur.qN >= 0.7 : true, st = (s1 ? 1 : 0) + (s2 ? 1 : 0) + (s3 ? 1 : 0);
  const v = VOLC[cur.ch]; P.stars[v.id] = Math.max(P.stars[v.id] || 0, st); saveP();
  GS.answer('6.ESS3.2', s1 && s2); GS.run(`Warning System: ${st}/3 stars`);
  LOG.push(`Warning System: ${TOOLS.filter(t => cur.sel[t.k]).map(t => t.n).join(', ')} ($${fmt(spent())}M). Warning day ${R.warn}, everyone out day ${R.done}. ${s1 ? 'Ash Creek safe' : 'Ash Creek not out in time'}, ${s2 ? 'Mill Ford protected' : 'Mill Ford not protected'}.`);
  const outcome = s1 && s2 ? 'safe' : s1 || s2 ? 'part' : 'late';
  app.innerHTML = `<div class="wrap"><section class="card stage"><div class="hud"><span class="pill">📡 Warning System</span><span class="pill">Test eruption</span></div>
    <h2>Test results</h2><div class="scene">${sceneSVG('lahar', outcome)}</div>
    <p class="stars" style="font-size:30px" aria-label="${st} of 3 stars">${starStr(st)}</p>
    <ul class="guide">
      <li>${s1 ? '⭐' : '☆'} <b>Ash Creek:</b> ${s1 ? `everyone was out by day ${R.done}, before the day ${ROWAN_E} eruption.` : `people needed until day ${R.done} to get out, but the eruption came on day ${ROWAN_E}.`} ${esc(R.why)} Evacuation took ${R.evacT} ${R.evacT === 1 ? 'day' : 'days'}${R.reach ? ', plus 1 day for word to spread without sirens' : ''}.</li>
      <li>${s2 ? '⭐' : '☆'} <b>Mill Ford (down the river):</b> ${s2 ? (cur.sel.lahar ? 'lahar detectors set off the alarm and people climbed to high ground in time.' : 'sabo dams slowed and trapped the mudflow before it reached the village.') : 'nothing warned or protected the village from the lahar. Try lahar detectors or sabo dams.'}</li>
      <li>${s3 ? '⭐' : '☆'} <b>Planner:</b> ${cur.qRight} of ${cur.qN} planning questions right on the first try.</li></ul>
    <h3 style="margin-top:10px">Day by day</h3><div class="tl">${log.join('')}</div>
    <div class="real"><b>In real life:</b> volcano observatories use exactly these tools. Indonesia and Japan build sabo dams below volcanoes, and lahar detectors with sirens now guard river towns below Mount Rainier in Washington and Nevado del Ruiz in Colombia.</div>
    <div class="row end"><button type="button" class="g" id="list">Volcano list</button><button type="button" id="redo">Change my design</button></div>
  </section><aside class="side">${signsCard()}</aside></div>`;
  speak(`Test results: ${st} of 3 stars.`);
  $('list').onclick = menu; $('redo').onclick = build; toTop();
}

/* ---------- Graphics: Fancy pictures (only change how they look) ---------- */
const vwFancy = () => !!(window.WLGfx && WLGfx.q.fancy);
function vwPuff(cx, cy, r, n, c1, c2, seed) { let g = '', t = seed || 1; const R = () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
  for (let i = 0; i < n; i++) { const a = R() * 6.28, d = R() * r * .8, x = cx + Math.cos(a) * d * 1.4, y = cy + Math.sin(a) * d * .7, rr = r * (.35 + R() * .4); g += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(0)}" fill="url(#vwP${c1 === c2 ? 'a' : 'b'})"/>`; }
  return g; }
function vwScene(kind, outcome) {
  const quiet = kind === 'none';
  let s = `<svg viewBox="0 0 640 260" role="img" aria-label="${quiet ? 'A quiet volcano' : 'An erupting volcano'}"><defs>
<linearGradient id="vwSky" x1="0" y1="0" x2="0" y2="1">${quiet ? '<stop offset="0" stop-color="#6fb7e8"/><stop offset="1" stop-color="#d8eefa"/>' : '<stop offset="0" stop-color="#3a2f38"/><stop offset=".6" stop-color="#6b5058"/><stop offset="1" stop-color="#b07a5a"/>'}</linearGradient>
<linearGradient id="vwCone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6b58"/><stop offset=".45" stop-color="#735646"/><stop offset=".55" stop-color="#5a4236"/><stop offset="1" stop-color="#4a362c"/></linearGradient>
<linearGradient id="vwGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fae62"/><stop offset="1" stop-color="#5f7f3c"/></linearGradient>
<radialGradient id="vwGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".95"/><stop offset=".4" stop-color="#ff7a1a" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient>
<radialGradient id="vwPa" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#c9c9c9"/><stop offset="1" stop-color="#6e6e6e"/></radialGradient>
<radialGradient id="vwPb" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#b3aaa6"/><stop offset="1" stop-color="#55504d"/></radialGradient>
<radialGradient id="vwSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffe27a" stop-opacity=".6"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>
<rect width="640" height="260" fill="url(#vwSky)"/>`;
  if (quiet) s += `<circle cx="560" cy="50" r="60" fill="url(#vwSun)"/><circle cx="560" cy="50" r="22" fill="#ffe066"/>`;
  /* far ridges */
  s += `<path d="M0 200 L70 150 L120 175 L190 130 L240 170 L0 230Z" fill="${quiet ? '#8fa8b8' : '#5a4a50'}" opacity=".7"/><path d="M640 196 L590 140 L540 168 L480 150 L430 190 L640 230Z" fill="${quiet ? '#8fa8b8' : '#5a4a50'}" opacity=".7"/>`;
  /* the volcano */
  s += `<path d="M110 232 C200 170 250 110 296 72 L344 72 C392 112 440 168 530 232Z" fill="url(#vwCone)"/>`;
  s += `<g stroke="#3b2a22" stroke-opacity=".35" stroke-width="2" fill="none"><path d="M300 80 Q280 150 230 220"/><path d="M312 78 Q305 150 290 228"/><path d="M330 78 Q345 150 360 228"/><path d="M340 80 Q370 150 420 222"/></g>`;
  s += `<path d="M296 72 L344 72 L336 80 L304 80Z" fill="#2e211b"/>`;
  if (kind === 'lahar') s += `<path d="M282 86 L296 72 L344 72 L360 88 L346 92 L334 84 L320 94 L304 84 L292 92Z" fill="#fff"/>`;
  if (!quiet) s += `<ellipse cx="320" cy="74" rx="46" ry="24" fill="url(#vwGlow)"/>`;
  s += `<path d="M0 222 Q160 214 320 224 T640 220 V260 H0Z" fill="url(#vwGround)"/>`;
  for (let i = 0; i < 14; i++) { const x = 20 + i * 31 + (i % 3) * 7; if (x > 440 && x < 610) continue; s += `<rect x="${x - 1.5}" y="${228 + (i % 2) * 4}" width="3" height="8" fill="#4a3320"/><ellipse cx="${x}" cy="${224 + (i % 2) * 4}" rx="7" ry="10" fill="#3f6f34"/><ellipse cx="${x - 2}" cy="${221 + (i % 2) * 4}" rx="3" ry="5" fill="#6fa85a" opacity=".6"/>`; }
  if (kind === 'lava') s += `<g class="plume"><path d="M380 228 q9 -110 18 0z" fill="#ff7a1a"/><path d="M405 228 q11 -150 22 0z" fill="#ffb020"/><path d="M432 228 q8 -90 16 0z" fill="#ff7a1a"/><path d="M356 228 q6 -60 12 0z" fill="#ffb020"/><ellipse cx="404" cy="226" rx="60" ry="14" fill="url(#vwGlow)"/></g><path class="flow" d="M400 232 C460 236 520 240 640 238" stroke="#ff5a1a" stroke-width="10" fill="none" stroke-dasharray="400"/>`;
  if (kind === 'blast') s += `<g class="plume">${vwPuff(420, 140, 120, 26, 'a', 'b', 3)}${vwPuff(350, 92, 70, 14, 'a', 'b', 5)}</g>`;
  if (kind === 'ash' || kind === 'lahar') s += `<g class="plume"><path d="M300 74 C280 40 290 20 320 18 C350 20 360 40 340 74Z" fill="#7d7672"/>${vwPuff(320, 22, 90, 24, 'a', 'a', 7)}</g>`;
  if (kind === 'lahar') s += `<path class="flow" d="M320 90 C360 150 420 200 640 228" stroke="#6b4a2a" stroke-width="14" fill="none" stroke-dasharray="400"/>`;
  if (quiet) s += `<path d="M318 68 q-6 -14 2 -26 q-4 12 6 24" fill="#fff" opacity=".8"/>`;
  [470, 500, 530, 560, 590].forEach(x => { s += `<ellipse cx="${x + 12}" cy="225" rx="15" ry="3" fill="#000" opacity=".18"/><rect x="${x}" y="206" width="22" height="18" fill="#e6d4b4"/><rect x="${x + 11}" y="206" width="11" height="18" fill="#000" opacity=".1"/><rect x="${x + 4}" y="211" width="6" height="6" fill="#ffe9a8"/><polygon points="${x - 3},206 ${x + 11},194 ${x + 25},206" fill="#a8432e"/><polygon points="${x + 11},194 ${x + 25},206 ${x + 11},206" fill="#000" opacity=".15"/>`; });
  return s;
}
function vwMapDefs() { return `<defs><filter id="vwN" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .3 0 0 0 0 .1 0 0 0 .5 -.12"/></filter><radialGradient id="vwMc" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b08a6a"/><stop offset="1" stop-color="#5a4030"/></radialGradient></defs><rect width="320" height="200" filter="url(#vwN)"/>`; }
/* ---------- pictures ---------- */
function mapSVG(v) {
  const k = v.kind;
  let s = `<svg viewBox="0 0 320 200" role="img" aria-label="Hazard map of ${esc(v.town || '')}"><rect width="320" height="200" fill="#d9e6c3"/>`;
  const FZ = vwFancy();
  s += `<path d="M0 160 Q80 150 160 170 T320 160 V200 H0Z" fill="#c8d9ad"/>`;
  if (FZ) s += vwMapDefs();
  const volc = (x, y, sz) => (FZ ? `<ellipse cx="${x + 4}" cy="${y + sz * 0.75}" rx="${sz * 1.1}" ry="${sz * 0.22}" fill="#000" opacity=".2"/>` : '') + `<polygon points="${x - sz},${y + sz * 0.7} ${x},${y - sz * 0.6} ${x + sz},${y + sz * 0.7}" fill="${FZ ? 'url(#vwMc)' : '#8a6a55'}" stroke="#5a4030"/><polygon points="${x - sz * 0.25},${y - sz * 0.3} ${x},${y - sz * 0.6} ${x + sz * 0.25},${y - sz * 0.3}" fill="${k === 'lahar' || k === 'design' ? '#ffffff' : '#c0392b'}"/>`;
  const town = (x, y, n) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#2f6fde" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 20}" text-anchor="middle" font-size="12" font-family="Lexend,sans-serif" fill="#1d2a44" font-weight="600">${esc(n)}</text>`;
  const lab = (x, y, t, c) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" font-family="Lexend,sans-serif" fill="${c || '#7a1f10'}" font-weight="600">${esc(t)}</text>`;
  if (k === 'lava') {
    s += `<rect width="320" height="200" fill="#bfe0f0" opacity=".0"/><path d="M0 0 H320 V36 Q160 28 0 40Z" fill="#9fd0ea"/>${lab(280, 22, 'ocean', '#1d4f7a')}`;
    s += `<path d="M40 150 L300 70" stroke="#7a1f10" stroke-width="2" stroke-dasharray="6 5"/>${lab(100, 120, 'rift zone')}`;
    s += `<path d="M200 100 L230 92 L250 150 L215 160Z" fill="#e8701a" opacity=".55"/>${lab(232, 172, 'lava zone')}`;
    s += volc(60, 140, 26) + town(228, 120, 'Leilani');
  } else if (k === 'blast') {
    s += `<path d="M160 120 L60 10 L260 10Z" fill="#c0392b" opacity=".35"/>${lab(160, 30, 'blast zone (north side)')}`;
    s += `<ellipse cx="190" cy="60" rx="26" ry="12" fill="#9fd0ea"/>${lab(190, 64, 'Spirit Lake', '#1d4f7a')}`;
    s += volc(160, 130, 34) + `<text x="300" y="20" font-size="12" font-family="Lexend,sans-serif" fill="#333" text-anchor="middle">N ↑</text>`;
  } else if (k === 'ash') {
    s += `<circle cx="110" cy="100" r="95" fill="#c0392b" opacity=".12"/><circle cx="110" cy="100" r="55" fill="#c0392b" opacity=".22"/>${lab(110, 30, 'danger zone')}`;
    s += volc(110, 100, 30) + town(250, 140, 'Angeles City') + town(215, 70, 'Clark Air Base');
  } else if (k === 'none') {
    s += `<ellipse cx="160" cy="105" rx="140" ry="80" fill="none" stroke="#7a5a3a" stroke-width="3" stroke-dasharray="8 6"/>${lab(160, 40, 'caldera rim', '#5a4030')}`;
    s += `<ellipse cx="90" cy="120" rx="18" ry="9" fill="#9fd0ea"/><circle cx="90" cy="120" r="24" fill="#c0392b" opacity=".25"/>${lab(90, 152, 'CO₂ area')}`;
    s += volc(110, 92, 20) + town(210, 110, 'Mammoth Lakes');
  } else if (k === 'lahar' || k === 'design') {
    const tn = k === 'design' ? 'Mill Ford' : 'Armero';
    s += `<path d="M70 70 C120 90 140 140 200 140 S280 150 300 175" stroke="#4a90c8" stroke-width="6" fill="none"/>`;
    s += `<path d="M70 70 C120 90 140 140 200 140 S280 150 300 175" stroke="#7a5230" stroke-width="16" fill="none" opacity=".35"/>${lab(160, 118, 'lahar path (river)')}`;
    s += volc(60, 60, 30) + town(290, 160, tn);
    if (k === 'design') s += town(130, 40, 'Ash Creek'); else s += lab(250, 120, '74 km', '#1d2a44');
  }
  return s + '</svg>';
}
function sceneSVG(kind, outcome) {
  const sky = kind === 'none' ? '#9fd0ea' : '#5b4b52';
  if (vwFancy()) { let s = vwScene(kind, outcome); const badge = { safe: ['#1f7a3d', 'Town empty: everyone got out'], part: ['#b45309', 'Only part of the town got out'], late: ['#b42318', 'Warning came too late'], false: ['#b45309', 'False alarm: town evacuated for nothing'] }[outcome]; if (badge) s += `<rect x="16" y="16" rx="10" width="${badge[1].length * 7.6 + 24}" height="30" fill="${badge[0]}"/><text x="28" y="36" fill="#fff" font-size="15" font-family="Lexend,sans-serif" font-weight="600">${esc(badge[1])}</text>`; return s + '</svg>'; }
  let s = `<svg viewBox="0 0 640 260" role="img" aria-label="${kind === 'none' ? 'A quiet volcano' : 'An erupting volcano'}"><rect width="640" height="260" fill="${sky}"/>`;
  s += `<polygon points="120,230 300,70 340,70 520,230" fill="#6e5546"/><rect y="225" width="640" height="35" fill="#7f9a5a"/>`;
  if (kind === 'lahar') s += `<polygon points="290,82 320,62 350,82 330,90 310,90" fill="#fff"/>`;
  if (kind === 'lava') s += `<g class="plume"><path d="M380 228 q9 -110 18 0z" fill="#ff7a1a"/><path d="M405 228 q11 -150 22 0z" fill="#ffb020"/><path d="M432 228 q8 -90 16 0z" fill="#ff7a1a"/><path d="M356 228 q6 -60 12 0z" fill="#ffb020"/></g><path class="flow" d="M400 232 C460 236 520 240 640 238" stroke="#ff5a1a" stroke-width="10" fill="none" stroke-dasharray="400"/>`;
  if (kind === 'blast') s += `<g class="plume"><ellipse cx="420" cy="140" rx="160" ry="70" fill="#8d8d8d"/><ellipse cx="350" cy="90" rx="90" ry="50" fill="#a0a0a0"/></g>`;
  if (kind === 'ash' || kind === 'lahar') s += `<g class="plume"><path d="M300 72 C260 20 260 -10 320 -10 C380 -10 380 20 340 72Z" fill="#9b9b9b"/><ellipse cx="320" cy="10" rx="140" ry="40" fill="#8a8a8a"/></g>`;
  if (kind === 'lahar') s += `<path class="flow" d="M320 90 C360 150 420 200 640 228" stroke="#6b4a2a" stroke-width="14" fill="none" stroke-dasharray="400"/>`;
  if (kind === 'none') s += `<circle cx="560" cy="50" r="24" fill="#ffd34d"/><path d="M318 68 q-6 -14 2 -26 q-4 12 6 24" fill="#fff" opacity=".8"/>`;
  const hx = [470, 500, 530, 560, 590];
  hx.forEach(x => { s += `<rect x="${x}" y="206" width="22" height="18" fill="#d7c4a3"/><polygon points="${x - 3},206 ${x + 11},194 ${x + 25},206" fill="#9c3d2a"/>`; });
  const badge = { safe: ['#1f7a3d', 'Town empty: everyone got out'], part: ['#b45309', 'Only part of the town got out'], late: ['#b42318', 'Warning came too late'], false: ['#b45309', 'False alarm: town evacuated for nothing'] }[outcome];
  if (badge) s += `<rect x="16" y="16" rx="10" width="${badge[1].length * 7.6 + 24}" height="30" fill="${badge[0]}"/><text x="28" y="36" fill="#fff" font-size="15" font-family="Lexend,sans-serif" font-weight="600">${esc(badge[1])}</text>`;
  return s + '</svg>';
}

menu();
/* Graphics switch: tag pictures so they can be redrawn in place */
(function () {
  const vs = sceneSVG, vm = mapSVG;
  sceneSVG = function (k, o) { return vs(k, o).replace('<svg ', `<svg data-vs="${k}|${o || ''}" `); };
  mapSVG = function (v) { return vm(v).replace('<svg ', `<svg data-vm="${encodeURIComponent(JSON.stringify({ kind: v.kind, town: v.town }))}" `); };
  if (!window.WLGfx) return;
  WLGfx.button($('gfx'));
  WLGfx.onChange(() => {
    document.querySelectorAll('svg[data-vs]').forEach(e => { const p = e.dataset.vs.split('|'); e.outerHTML = sceneSVG(p[0], p[1] || undefined); });
    document.querySelectorAll('svg[data-vm]').forEach(e => { try { e.outerHTML = mapSVG(JSON.parse(decodeURIComponent(e.dataset.vm))); } catch (er) {} });
  });
})();

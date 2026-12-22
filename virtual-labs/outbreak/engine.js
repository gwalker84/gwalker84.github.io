/* Outbreak HQ simulation (no drawing). Simplified spread model for a classroom game:
   each place has healthy, sick and recovered people; sick people pass the illness to healthy people nearby,
   and travelers carry it along roads, flights and ships. */
(function (root) {
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.OB_DATA;
  const R = rng => (rng ? rng() : Math.random());
  const mapOf = id => (id === 'world' ? D.WORLD : D.COUNTY);
  const nodeInfo = (MAP, id) => MAP.nodes.find(n => n.id === id);
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function pick(a, rng) { return a[Math.floor(R(rng) * a.length)]; }
  function shuffle(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R(rng) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function neighbors(MAP, id) {
    const out = [];
    MAP.links.forEach(l => { if (l[0] === id) out.push([l[1], l[3]]); else if (l[1] === id) out.push([l[0], l[3]]); });
    return out.sort((a, b) => b[1] - a[1]);
  }

  /* =================== Stop the Outbreak =================== */
  function newStop(mid, rng) {
    const M = D.MISSIONS.find(m => m.id === mid), MAP = mapOf(M.map);
    const origin = pick(M.origins, rng);
    const nodes = MAP.nodes.map(n => ({ id: n.id, N: n.pop, S: n.pop, I: 0, R: 0, ever: 0, rep: 0, act: {}, vaxLeft: 0, capBoost: 1, freeTest: 0, over: false }));
    const st = { mid, M, MAP, week: 0, coins: M.coins, trust: 70, research: 0, vaxReady: false, fund: 0, honest: false, origin,
      nodes, hist: [], news: [], ev: null, overWeeks: 0, done: false, result: '', qN: 0, qRight: 0, used: {} };
    const N = id => st.nodes.find(n => n.id === id);
    /* seed: the origin, its two busiest neighbors, one place two steps away, and a big "decoy" city with many cases that started later */
    const nb = neighbors(MAP, origin).map(x => x[0]);
    const near = nb.slice(0, 2);
    const two = shuffle(nb.flatMap(x => neighbors(MAP, x).map(y => y[0])).filter(x => x !== origin && !near.includes(x)), rng)[0] || nb[2];
    const decoy = nb.slice().sort((a, b) => nodeInfo(MAP, b).pop - nodeInfo(MAP, a).pop).find(x => x !== origin);
    const seed = (id, k) => { const n = N(id); const v = Math.min(n.N * 0.02, M.seed * k * (0.85 + 0.3 * R(rng))); n.I += v; n.S -= v; n.ever += v; };
    seed(origin, 1); near.forEach(id => seed(id, id === decoy ? 1.3 : 0.3)); if (two) seed(two, 0.1);
    if (!near.includes(decoy)) seed(decoy, 1.3);
    const rows = [[origin, 2 + Math.floor(R(rng) * 2)]];
    rows.push([decoy, 6 + Math.floor(R(rng) * 2)]);
    const other = near.find(x => x !== decoy); if (other) rows.push([other, 7 + Math.floor(R(rng) * 3)]);
    if (two && two !== decoy && two !== other) rows.push([two, 10 + Math.floor(R(rng) * 3)]);
    st.clues = shuffle(rows.map(([id, day]) => ({ id, day, cases: Math.max(2, Math.round(N(id).I * M.rep)) })), rng);
    st.nodes.forEach(n => { n.rep = Math.round(n.I * M.rep); });
    st.hist.push(snap(st));
    return st;
  }
  function repRate(st, n) { return Math.min(0.95, st.M.rep + ((n.act.test || n.freeTest > 0) ? 0.5 : 0) + (n.act.clinic ? 0.05 : 0)); }
  function snap(st) {
    return { week: st.week, rep: Math.round(sum(st.nodes, n => n.rep)), real: Math.round(sum(st.nodes, n => n.I)), by: st.nodes.map(n => n.rep) };
  }
  function comp(st) { return 0.4 + 0.6 * st.trust / 100; }
  function capOf(st, n) { const info = nodeInfo(st.MAP, n.id); return n.N * st.MAP.cap * (0.5 + info.health) * (n.act.clinic ? 1.7 : 1) * n.capBoost; }
  function upkeep(st) { let c = st.fund; st.nodes.forEach(n => D.ACTIONS.forEach(a => { if (a.up && n.act[a.id]) c += a.up; })); return c; }
  function canDo(st, n, a) {
    if (st.done) return 'The mission is over.';
    if (a.needVax && !st.vaxReady) return 'No vaccine yet.';
    if (a.once && n.act[a.id]) return 'Already done here.';
    if (!a.once && n.act[a.id]) return '';
    if (st.coins < a.cost) return 'Not enough coins.';
    return '';
  }
  /* turn an action on (or a weekly one off). Returns an error string or '' */
  function act(st, nodeId, aid) {
    const n = st.nodes.find(x => x.id === nodeId), a = D.ACTIONS.find(x => x.id === aid);
    if (!a.once && n.act[aid]) { n.act[aid] = false; return ''; }
    const why = canDo(st, n, a); if (why) return why;
    st.coins -= a.cost; n.act[aid] = true; st.used[aid] = (st.used[aid] || 0) + 1;
    if (aid === 'vacc') n.vaxLeft = 8;
    if (aid === 'test') n.rep = Math.round(n.I * repRate(st, n));
    return '';
  }
  function honest(st) {
    if (st.honest) return 'Already posted this week.'; if (st.coins < 2) return 'Not enough coins.';
    st.coins -= 2; st.honest = true; st.trust = clamp(st.trust + 8, 0, 100); st.used.honest = (st.used.honest || 0) + 1; return '';
  }
  const EVENTS = [
    { k: 'crowd', w: 3, t: (n, MAP) => `A big ballgame in ${n} packs people together this week.` },
    { k: 'rumor', w: 2, t: () => 'A rumor online says the illness is fake. Some people stop listening.' },
    { k: 'gift', w: 2, t: () => 'A local business donates soap and masks: +4 coins.' },
    { k: 'nurses', w: 2, t: n => `Volunteer nurses arrive in ${n}. The hospital there has more room.` },
    { k: 'holiday', w: 2, t: () => 'Holiday week: lots of people travel to visit family.' },
    { k: 'share', w: 2, world: true, t: () => 'Scientists in many countries share their data. Vaccine research jumps ahead.' }
  ];
  function rollEvent(st, rng) {
    if (R(rng) > 0.45) return null;
    const list = EVENTS.filter(e => !e.world || (st.M.map === 'world' && !st.vaxReady && st.M.research));
    let t = sum(list, e => e.w), x = R(rng) * t, e = list[0];
    for (const c of list) { x -= c.w; if (x <= 0) { e = c; break; } }
    const node = e.k === 'crowd' ? st.nodes.slice().sort((a, b) => b.N - a.N)[Math.floor(R(rng) * 3)] : pick(st.nodes, rng);
    const nm = nodeInfo(st.MAP, node.id).n;
    return { k: e.k, node: node.id, text: e.t(nm, st.MAP) };
  }

  /* one week passes */
  function stopWeek(st, rng) {
    if (st.done) return st;
    const M = st.M, MAP = st.MAP, c = comp(st), hid = M.id === 'm3', ev = st.ev || {};
    const msgs = [];
    const I0 = {}; st.nodes.forEach(n => { I0[n.id] = n.I; });
    /* travel between places */
    const imports = {}; st.nodes.forEach(n => { imports[n.id] = 0; });
    MAP.links.forEach(([a, b, type, w]) => {
      const A = st.nodes.find(n => n.id === a), B = st.nodes.find(n => n.id === b);
      let ww = w * (A.act.travel ? 0.25 : 1) * (B.act.travel ? 0.25 : 1) * (ev.k === 'holiday' ? 2 : 1);
      imports[b] += ww * MAP.T * (I0[a] / A.N) * (B.S / B.N);
      imports[a] += ww * MAP.T * (I0[b] / B.N) * (A.S / A.N);
    });
    st.nodes.forEach(n => {
      const info = nodeInfo(MAP, n.id);
      let beta = M.beta * info.crowd * (info.clim === 'cold' ? 1.08 : info.clim === 'hot' ? 0.94 : 1);
      if (ev.k === 'crowd' && ev.node === n.id) beta *= 1.35;
      if (n.act.hand) beta *= 1 - 0.3 * c;
      if (n.act.quar) beta *= 1 - (hid ? 0.2 : 0.3) * c - ((n.act.test || n.freeTest > 0) ? 0.2 * c : 0);
      if (n.act.clinic) beta *= 0.93;
      const gamma = M.gamma * (n.act.clinic ? 1.3 : 1);
      let inf = Math.min(n.S, beta * n.S * I0[n.id] / n.N);
      let imp = Math.min(n.S - inf, imports[n.id]);
      if (I0[n.id] < 1 && imp < 1) { imp = R(rng) < 1 - Math.exp(-imp) ? Math.min(n.S - inf, Math.max(1, M.seed * 0.02)) : 0; }
      const rec = Math.min(I0[n.id], gamma * I0[n.id]);
      n.S -= inf + imp; n.I += inf + imp - rec; n.R += rec; n.ever += inf + imp;
      if (n.vaxLeft > 0) { const v = n.S * (st.MAP.towns ? 0.14 : 0.1) * c; n.S -= v; n.R += v; n.vaxLeft--; }
      if (n.I < 0.5) { n.R += n.I; n.I = 0; }
      if (n.freeTest > 0) n.freeTest--;
      n.rep = Math.round(n.I * repRate(st, n));
    });
    /* hospitals */
    let over = 0;
    st.nodes.forEach(n => { n.over = n.I * M.sev > capOf(st, n); if (n.over) over++; });
    if (over) { st.overWeeks++; msgs.push(`🏥 Hospitals are overfull in ${over === 1 ? nodeInfo(MAP, st.nodes.find(n => n.over).id).n : over + ' places'}. People are upset.`); }
    /* research */
    if (M.vaccineAt && !st.vaxReady && st.week + 1 >= M.vaccineAt) { st.vaxReady = true; msgs.push('💉 The state health lab sent a vaccine! Start vaccine drives.'); }
    if (M.research && !st.vaxReady) {
      st.research = Math.min(100, st.research + M.research + 2 * st.fund + (ev.k === 'share' ? 8 : 0));
      if (st.research >= 100) { st.vaxReady = true; msgs.push('💉 The vaccine is ready! Start vaccine drives.'); }
    }
    /* trust */
    let dt = over ? -Math.min(6, 2 * over) : 2;
    dt -= Math.min(3, st.nodes.filter(n => n.act.quar).length);
    dt -= Math.min(3, st.nodes.filter(n => n.act.travel).length);
    if (ev.k === 'rumor') dt -= st.honest ? 3 : 8;
    st.trust = clamp(st.trust + dt, 0, 100);
    if (st.trust > 0 && st.trust < 30) msgs.push('⚠️ Trust is low. If it reaches 0, people stop listening and the mission ends. Post an honest update or turn off some stay-home and travel rules.');
    /* coins */
    st.coins += M.income + (ev.k === 'gift' ? 4 : 0);
    const off = [];
    st.coins -= upkeep(st);
    for (const aid of ['travel', 'quar', 'test']) {
      for (const n of st.nodes) { if (st.coins >= 0) break; if (n.act[aid]) { n.act[aid] = false; st.coins += D.ACTIONS.find(a => a.id === aid).up; off.push(D.ACTIONS.find(a => a.id === aid).n + ' in ' + nodeInfo(MAP, n.id).n); } }
    }
    if (st.fund && st.coins < 0) { st.coins += st.fund; st.fund = 0; off.push('vaccine research money'); }
    if (off.length) msgs.push('💸 Out of coins, so these stopped: ' + off.join(', ') + '.');
    st.coins = Math.max(0, st.coins);
    st.week++; st.honest = false;
    st.hist.push(snap(st));
    /* end? */
    const totI = sum(st.nodes, n => n.I), totN = sum(st.nodes, n => n.N);
    if (st.trust <= 0) { st.done = true; st.result = 'trust'; }
    else if (totI < Math.max(1, totN * 1e-6)) { st.done = true; st.result = 'contained'; }
    else if (st.week >= M.weeks) { st.done = true; st.result = 'time'; }
    if (!st.done) {
      st.ev = rollEvent(st, rng);
      if (st.ev) { msgs.push('📰 ' + st.ev.text); if (st.ev.k === 'nurses') st.nodes.find(n => n.id === st.ev.node).capBoost *= 1.5; }
    } else st.ev = null;
    st.news = msgs.concat(st.news).slice(0, 12);
    st.lastMsgs = msgs;
    return st;
  }
  function stopScore(st) {
    const totN = sum(st.nodes, n => n.N), ever = sum(st.nodes, n => n.ever);
    const pct = 100 * ever / totN;
    let stars = 0;
    if (st.result !== 'trust') stars = pct < st.M.stars[0] && st.overWeeks <= 1 ? 3 : pct < st.M.stars[1] ? 2 : 1;
    return { pct, stars, ever, totN };
  }
  /* auto-made data questions from what happened in this game */
  function dataQuestion(st, rng) {
    const h = st.hist;
    const out = [];
    if (h.length >= 4) {
      const a = h[h.length - 4].rep, b = h[h.length - 1].rep;
      const trend = b > a * 1.2 ? 0 : b < a * 0.8 ? 1 : 2;
      const opts = ['Going up', 'Going down', 'Staying about the same'];
      out.push({ std: '7.LS2.4', data: true, q: `Look at the reported cases graph. Over the last 3 weeks (week ${h.length - 4} to week ${h.length - 1}), reported cases went from ${a.toLocaleString('en-US')} to ${b.toLocaleString('en-US')}. Which describes the trend?`,
        a: opts[trend], w: opts.filter((x, i) => i !== trend), why: trend === 0 ? 'More cases each week means the illness is still spreading faster than people recover.' : trend === 1 ? 'Fewer cases each week means your actions are working: people recover faster than new people get sick.' : 'The numbers barely changed, so new cases and recoveries are about balanced.' });
    }
    const by = st.nodes.map(n => ({ id: n.id, rep: n.rep, per: n.rep / n.N })).sort((x, y) => y.per - x.per);
    if (by[0].rep > 0 && by[0].per > by[1].per * 1.25) {
      const names = shuffle(by.slice(0, 4), rng);
      out.push({ std: '6.1', data: true, q: `Look at the map. Which ${st.MAP.unit} has the most reported cases for its number of people right now?`,
        a: nodeInfo(st.MAP, by[0].id).n, w: names.filter(x => x.id !== by[0].id).slice(0, 3).map(x => nodeInfo(st.MAP, x.id).n),
        why: `${nodeInfo(st.MAP, by[0].id).n} has about ${Math.max(1, Math.round(1000 * by[0].per))} reported cases for every 1,000 people. The darkest color on the map shows it.` });
    }
    return out.length ? pick(out, rng) : null;
  }

  /* =================== Germ Mode =================== */
  const T = id => D.TRAITS.find(t => t.id === id);
  let CURE = 1.05;
  function setCure(x) { CURE = x; }
  function newGerm(o, rng) {
    const MAP = D.WORLD;
    const st = { day: 0, name: o.name || 'Germy', look: o.look || 'blob', start: o.start, pts: 4, owned: {}, notice: 0, noticed: false, cure: 0, cureDone: false,
      nodes: MAP.nodes.map(n => ({ id: n.id, N: n.pop, S: n.pop, I: 0, D: 0, R: 0, hand: false, air: false, port: false, border: false, hit: false })),
      log: [], done: false, result: '', mileI: 3, mileD: 0, shiftUsed: false, qN: 0, qRight: 0, peakInf: 0 };
    const s = st.nodes.find(n => n.id === o.start); s.I = 5; s.S -= 5; s.hit = true;
    st.log.push({ d: 0, t: `${st.name} shows up in ${nodeInfo(MAP, o.start).n}. Nobody has noticed yet.` });
    return st;
  }
  function stats(st) {
    let vis = 0, sev = 0; Object.keys(st.owned).forEach(id => { const t = T(id); vis += t.vis || 0; sev += t.sev || 0; });
    if (st.owned.sneeze) vis += 3;
    return { vis, sev };
  }
  function canBuy(st, id) {
    const t = T(id);
    if (st.done) return 'Game over.'; if (st.owned[id]) return 'Already has it.';
    if (t.req && !st.owned[t.req]) return 'Needs ' + T(t.req).n + ' first.';
    if (st.pts < t.c) return 'Needs ' + t.c + ' boost points.';
    return '';
  }
  function buy(st, id) {
    const why = canBuy(st, id); if (why) return why;
    st.pts -= T(id).c; st.owned[id] = true;
    if (id === 'shift' && st.cure > 0) { st.cure = Math.max(0, st.cure - 15); st.log.unshift({ d: st.day, t: 'Your germ changed its costume. Scientists lost some cure progress.' }); }
    return '';
  }
  function germDay(st, rng) {
    if (st.done) return st;
    const MAP = D.WORLD, o = st.owned, { vis, sev } = stats(st);
    const totN = sum(st.nodes, n => n.N);
    const I0 = {}; st.nodes.forEach(n => { I0[n.id] = n.I; });
    const say = t => st.log.unshift({ d: st.day + 1, t });
    /* travel */
    st.nodes.forEach(n => { n.imp = 0; });
    MAP.links.forEach(([a, b, type, w]) => {
      const A = st.nodes.find(n => n.id === a), B = st.nodes.find(n => n.id === b);
      let k = type === 'air' ? (o.hitch ? 2 : 0.8) * (A.air || B.air ? 0.08 : 1) : type === 'sea' ? (o.puddle ? 2 : 0.7) * (A.port || B.port ? 0.1 : 1) : (A.border || B.border ? 0.3 : 1);
      const f = 1.2e4 * w * k;
      B.imp += f * I0[a] / A.N * (B.S / B.N); A.imp += f * I0[b] / B.N * (A.S / A.N);
    });
    let newHits = 0;
    st.nodes.forEach(n => {
      const info = nodeInfo(MAP, n.id);
      let b = 0.21 * info.crowd * (o.party ? Math.pow(Math.max(1, info.crowd), 2) * 1.05 : 1);
      if (info.clim === 'hot' && !o.sun) b *= 0.62;
      if (info.clim === 'cold' && !o.snow) b *= 0.62;
      if (info.dry && !o.desert) b *= 0.68;
      if (info.wet && o.puddle) b *= 1.1;
      if (o.sticky) b *= 1.15; if (o.sneeze) b *= 1.3; if (o.hic) b *= 1.05; if (o.spots) b *= 1.05;
      const alive = n.S + n.I + n.R, aliveF = alive / n.N;
      if (n.hand && aliveF > 0.3) b *= 1 - (o.soap ? 0.08 : 0.3);
      if (aliveF < 0.3 && !st.cureDone) b *= 1 + 1.5 * (1 - aliveF / 0.3);
      let inf = alive > 0 ? Math.min(n.S, b * n.S * I0[n.id] / alive) : 0;
      let imp = Math.min(n.S - inf, n.imp);
      if (I0[n.id] < 1 && imp < 1) imp = R(rng) < 1 - Math.exp(-imp) ? Math.min(n.S - inf, 2) : 0;
      const ko = Math.min(I0[n.id], I0[n.id] * sev * 0.01);
      n.S -= inf + imp; n.I += inf + imp - ko; n.D += ko;
      if (st.cureDone) { const v = n.S * 0.06 * (0.5 + info.health), r = n.I * 0.12 * (0.5 + info.health); n.S -= v; n.R += v; n.I -= r; n.R += r; }
      if (n.I < 1e-3) n.I = 0; if (n.S < 0.5) n.S = 0;
      if (n.S + n.I + n.R < Math.max(1, n.R > 0 ? 1 : n.N * 1e-3) && n.I > 0) { n.D += n.S + n.I + n.R; n.S = n.I = n.R = 0; say(`The last humans in ${info.n} are knocked out.`); }
      if (!n.hit && n.I >= 1) { n.hit = true; newHits++; say(`${st.name} reached ${info.n}.`); }
    });
    if (o.bird && R(rng) < 0.05) {
      const free = st.nodes.filter(n => !n.hit && n.S > 0);
      if (free.length) { const n = pick(free, rng); n.I += 3; n.S -= 3; n.hit = true; newHits++; say(`A flock of birds carried ${st.name} to ${nodeInfo(MAP, n.id).n}.`); }
    }
    const totI = sum(st.nodes, n => n.I), totD = sum(st.nodes, n => n.D), infF = totI / totN, koF = totD / totN;
    st.peakInf = Math.max(st.peakInf, infF);
    /* the world notices */
    st.notice += sum(st.nodes, n => (n.I / n.N) * (1 + vis) * nodeInfo(MAP, n.id).health) * 40 + koF * 3000 + (sev > 0 ? totD > 1000 ? 1 : 0 : 0);
    if (!st.noticed && st.notice >= 100) { st.noticed = true; st.noticeDay = st.day + 1; say(`Doctors spotted a new illness. The world names it after you: ${st.name}. Cure research begins.`); }
    if (st.noticed) {
      st.nodes.forEach(n => {
        const info = nodeInfo(MAP, n.id);
        const al = (n.I / n.N) * (1 + vis) * 0.6 + (n.D / n.N) * 40 + koF * 10 + (vis > 15 ? 0.1 : 0);
        if (!n.hand && al > 0.1) { n.hand = true; say(`${info.n} started handwashing campaigns.`); }
        if (!n.air && al > (info.health > 0.6 ? 0.3 : 0.55)) { n.air = true; say(`${info.n} closed its airports.`); }
        if (!n.port && al > 0.5) { n.port = true; say(`${info.n} closed its seaports.`); }
        if (!n.border && al > 0.85) { n.border = true; say(`${info.n} closed its borders.`); }
      });
      if (!st.cureDone) {
        const work = sum(st.nodes, n => nodeInfo(MAP, n.id).health * (n.S + n.R + 0.4 * n.I)) / sum(st.nodes, n => nodeInfo(MAP, n.id).health * n.N);
        const before = st.cure;
        st.cure = Math.min(100, st.cure + CURE * (0.15 + 0.85 * work) * (1 + 2.5 * koF + 0.03 * vis + 0.5 * Math.min(1, infF * 2)) * (o.mask ? 0.7 : 1) * (o.shift ? 0.8 : 1));
        [25, 50, 75].forEach(m => { if (before < m && st.cure >= m) say(`Cure research is ${m}% done.`); });
        if (st.cure >= 100) { st.cureDone = true; say('The cure is finished! Health teams start giving it out everywhere.'); }
      }
    }
    /* boost points */
    st.pts += newHits * 2;
    if ((st.day + 1) % 2 === 0) st.pts += 1;
    while (totI >= Math.pow(10, st.mileI) && st.mileI < 10) { st.pts += 1; st.mileI++; }
    while (koF >= (st.mileD + 1) * 0.1 && st.mileD < 10) { st.pts += 2; st.mileD++; }
    /* random mutation (free, random trait: it may help or hurt) */
    if (st.day > 10 && R(rng) < 0.012) {
      const can = D.TRAITS.filter(t => !o[t.id] && t.c <= 5 && (!t.req || o[t.req]));
      if (can.length) { const t = pick(can, rng); o[t.id] = true; say(`Random mutation! ${st.name} got ${t.e} ${t.n} for free.`); st.mutations = (st.mutations || 0) + 1; }
    }
    st.day++;
    const humans = sum(st.nodes, n => n.S + n.I + n.R);
    if (humans < 1) { st.done = true; st.result = 'win'; say(`Every human is knocked out. ${st.name} wins the game.`); }
    else if (totI < 0.5 || ((st.cureDone || st.peakInf > 0.01) && totI < totN * 1e-6)) { st.done = true; st.result = st.cureDone ? 'cured' : 'fizzled'; say(st.cureDone ? `The cure stopped ${st.name}.` : `${st.name} died out.`); }
    else if (st.day >= 500) { st.done = true; st.result = 'time'; }
    return st;
  }
  function germNumbers(st) {
    const totN = sum(st.nodes, n => n.N);
    return { totN, S: sum(st.nodes, n => n.S), I: sum(st.nodes, n => n.I), D: sum(st.nodes, n => n.D), R: sum(st.nodes, n => n.R), humans: sum(st.nodes, n => n.S + n.I + n.R) };
  }

  const OB = { D, mapOf, nodeInfo, neighbors, newStop, stopWeek, stopScore, act, honest, canDo, upkeep, repRate, capOf, comp, dataQuestion,
    newGerm, germDay, setCure, buy, canBuy, stats, germNumbers, shuffle, pick };
  if (typeof module !== 'undefined' && module.exports) module.exports = OB; else root.OB = OB;
})(typeof window !== 'undefined' ? window : globalThis);

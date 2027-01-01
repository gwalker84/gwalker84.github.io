/* Crown & Banner: random and historical events. Text is written for this game. */
(function () {
'use strict';
var CB = window.CB;
function S() { return CB.S; }
function rnd(n) { return Math.floor(Math.random() * n); }
function myProvs(id) { return CB.provsOf(id).filter(function (p) { return S().pv[p].c === id; }); }
function anyProv(id) { var a = myProvs(id); return a.length ? a[rnd(a.length)] : -1; }
function money(id, m) { return Math.max(15, Math.round(CB.incomeGross(id) * m)); }

var EV = CB.EVENTS = [
  { id: 'harvest', t: 'A bountiful harvest', e: '🌾', w: 3,
    txt: function () { return 'The fields gave more grain than anyone can remember. The storehouses are full.'; },
    o: [{ t: 'Fill the granaries for hard times', fx: function (id) { var n = S().N[id]; n.stab = Math.min(3, n.stab + 1); return '+1 stability'; } },
        { t: 'Sell the extra grain', fx: function (id) { var g = money(id, 4); S().N[id].gold += g; return '+' + g + ' gold'; } }] },
  { id: 'plague', t: 'Sickness in the streets', e: '🤒', w: 2,
    pre: function (id) { return anyProv(id) >= 0; },
    txt: function (id, ctx) { ctx.p = anyProv(id); return 'A sickness is spreading through ' + CB.P[ctx.p].n + '. People are fleeing the town.'; },
    o: [{ t: 'Pay doctors and close the gates', fx: function (id) { var g = money(id, 2); S().N[id].gold -= g; return '-' + g + ' gold'; } },
        { t: 'There is nothing we can do', fx: function (id, ctx) { var pv = S().pv[ctx.p]; if (pv.d > 1) pv.d--; return CB.P[ctx.p].n + ' loses 1 wealth'; } }] },
  { id: 'guild', t: 'The merchant guild wants a charter', e: '⚖️', w: 2,
    txt: function () { return 'The richest merchants offer a large loan that never needs to be repaid, if we grant them special rights over trade.'; },
    o: [{ t: 'Grant the charter', fx: function (id) { var g = money(id, 5); var n = S().N[id]; n.gold += g; n.stab = Math.max(-3, n.stab - 1); return '+' + g + ' gold, -1 stability'; } },
        { t: 'No one stands above the crown', fx: function (id) { S().N[id].pres += 8; return '+8 prestige'; } }] },
  { id: 'comet', t: 'A comet in the sky', e: '☄️', w: 1,
    txt: function () { return 'A bright star with a long tail hangs in the night sky. Some call it a warning, others a sign of glory.'; },
    o: [{ t: 'Declare it a sign of our greatness', fx: function (id) { S().N[id].pres += 10; return '+10 prestige'; } },
        { t: 'Hold feasts to calm the people', fx: function (id) { var n = S().N[id], g = money(id, 1.5); n.gold -= g; n.stab = Math.min(3, n.stab + 1); return '-' + g + ' gold, +1 stability'; } }] },
  { id: 'scholar', t: 'A famous scholar arrives', e: '🎓', w: 2,
    txt: function () { return 'A learned traveler asks to join our court. Which work should we ask them to do?'; },
    o: [{ t: '📜 Improve our laws', fx: function (id) { S().N[id].rp[0] += 45; return '+45 Statecraft progress'; } },
        { t: '⛵ Draw better sea charts', fx: function (id) { S().N[id].rp[1] += 45; return '+45 Seafaring progress'; } },
        { t: '🗡️ Write about war', fx: function (id) { S().N[id].rp[2] += 45; return '+45 Warfare progress'; } }] },
  { id: 'nobles', t: 'The nobles are restless', e: '🏰', w: 2,
    txt: function () { return 'The great families complain that the crown ignores them. They want gifts, or they will make trouble.'; },
    o: [{ t: 'Give them gold', fx: function (id) { var g = money(id, 3); S().N[id].gold -= g; return '-' + g + ' gold'; } },
        { t: 'Let them grumble', fx: function (id) { var n = S().N[id]; n.stab = Math.max(-3, n.stab - 1); return '-1 stability'; } }] },
  { id: 'heir', t: 'An heir is born', e: '👶', w: 1, pre: function (id) { return CB.NS[id].g === 'k'; },
    txt: function (id) { return 'Bells ring across ' + CB.NS[id].n + '. The royal family has a healthy heir, and the realm feels safer.'; },
    o: [{ t: 'Long live the family!', fx: function (id) { var n = S().N[id]; n.stab = Math.min(3, n.stab + 1); n.pres += 5; return '+1 stability, +5 prestige'; } }] },
  { id: 'builder', t: 'A master builder', e: '🧱', w: 2,
    txt: function () { return 'A skilled builder offers to improve our capital: new roads, wells and workshops.'; },
    o: [{ t: 'Pay for the work', fx: function (id) { var c = CB.capitalOf(id), g = money(id, 2); if (S().N[id].gold < g) return 'We could not pay. Nothing happened.'; S().N[id].gold -= g; S().pv[c].d++; return '-' + g + ' gold, capital +1 wealth'; } },
        { t: 'Not now', fx: function () { return 'Nothing happened.'; } }] },
  { id: 'bandits', t: 'Bandits in the hills', e: '🗡️', w: 2, pre: function (id) { return anyProv(id) >= 0; },
    txt: function (id, ctx) { ctx.p = anyProv(id); return 'A band of outlaws is raiding villages near ' + CB.P[ctx.p].n + '.'; },
    o: [{ t: 'Pay them to leave', fx: function (id) { var g = money(id, 1.5); S().N[id].gold -= g; return '-' + g + ' gold'; } },
        { t: 'Our soldiers will handle it', fx: function (id, ctx) { var regs = [{ t: 'i', s: 1000, m: 1.6 }, { t: 'i', s: 1000, m: 1.6 }]; CB.spawnArmy('REB', ctx.p, regs, id); return 'Bandits (2,000 men) appeared in ' + CB.P[ctx.p].n; } }] },
  { id: 'explorers', t: 'Sailors return with maps', e: '🧭', w: 2, pre: function (id) { return S().N[id].tech[1] >= 3 && CB.provsOf(id).some(function (p) { return CB.P[p].co; }); },
    txt: function () { return 'A crew comes home with stories of far coasts and careful charts of the winds.'; },
    o: [{ t: 'Study the charts', fx: function (id) { S().N[id].rp[1] += 35; return '+35 Seafaring progress'; } },
        { t: 'Celebrate the heroes', fx: function (id) { S().N[id].pres += 6; return '+6 prestige'; } }] },
  { id: 'mercs', t: 'Soldiers for hire', e: '💰', w: 2, pre: function (id) { return CB.inWar(id); },
    txt: function () { return 'A captain of hired soldiers offers four companies of foot soldiers, ready to march today.'; },
    o: [{ t: 'Hire them (60 gold)', fx: function (id) { var n = S().N[id]; if (n.gold < 60) return 'We could not pay.'; n.gold -= 60; var c = CB.capitalOf(id); var mm = CB.maxMorale(id); CB.spawnArmy(id, c, [0, 1, 2, 3].map(function () { return { t: 'i', s: 1000, m: mm }; })); return '4,000 hired soldiers wait in our capital'; } },
        { t: 'Send them away', fx: function () { return 'They marched off to find another war.'; } }] },
  { id: 'silver', t: 'Silver in the mountains', e: '⛏️', w: 1, pre: function (id) { return myProvs(id).some(function (p) { return CB.P[p].t === 'm' || CB.P[p].t === 'h'; }); },
    txt: function (id, ctx) { var a = myProvs(id).filter(function (p) { return CB.P[p].t === 'm' || CB.P[p].t === 'h'; }); ctx.p = a[rnd(a.length)]; return 'Miners found a rich silver vein near ' + CB.P[ctx.p].n + '.'; },
    o: [{ t: 'Open a royal mine', fx: function (id, ctx) { S().pv[ctx.p].d++; var g = money(id, 2); S().N[id].gold += g; return CB.P[ctx.p].n + ' +1 wealth, +' + g + ' gold'; } }] },
  { id: 'fire', t: 'Fire in the capital', e: '🔥', w: 1,
    txt: function (id) { return 'A fire broke out in ' + CB.P[CB.capitalOf(id)].n + ' and is spreading through the wooden houses.'; },
    o: [{ t: 'Pay for buckets and rebuilding', fx: function (id) { var g = money(id, 2.5); S().N[id].gold -= g; return '-' + g + ' gold'; } },
        { t: 'Let the people rebuild', fx: function (id) { var c = CB.capitalOf(id); if (S().pv[c].d > 2) S().pv[c].d--; return 'Capital -1 wealth'; } }] },
  { id: 'festival', t: 'A great festival', e: '🎉', w: 2,
    txt: function () { return 'The people ask for a festival with music, games and food for everyone.'; },
    o: [{ t: 'Let the celebration begin', fx: function (id) { var n = S().N[id], g = money(id, 1.5); n.gold -= g; n.we = Math.max(0, n.we - 2); n.pres += 3; return '-' + g + ' gold, less war weariness, +3 prestige'; } },
        { t: 'We cannot afford it', fx: function () { return 'The people grumble, but go back to work.'; } }] },
  { id: 'engineers', t: 'Clever siege engineers', e: '🛠️', w: 1,
    txt: function () { return 'Engineers show us new ways to dig trenches and build siege towers.'; },
    o: [{ t: 'Train our officers', fx: function (id) { S().N[id].rp[2] += 40; return '+40 Warfare progress'; } }] }
];

function choose(id) {
  var list = EV.filter(function (e) { return !e.pre || e.pre(id); });
  var tot = 0; list.forEach(function (e) { tot += e.w; });
  var r = Math.random() * tot;
  for (var k = 0; k < list.length; k++) { r -= list[k].w; if (r <= 0) return list[k]; }
  return list[0];
}
CB.fireEvent = function (id, ev) {
  ev = ev || choose(id);
  var ctx = {};
  var text = ev.txt(id, ctx);
  if (CB.isHuman(id) && CB.onEvent) CB.onEvent(ev, text, ctx, id);
  else { var o = ev.o[rnd(ev.o.length)]; o.fx(id, ctx); }
};
CB.applyEvent = function (ev, k, ctx, id) { return ev.o[k].fx(id || S().player, ctx || {}); };
function tellAll(t, k, who, at, test) { CB.humansOf().forEach(function (h) { if (S().N[h] && S().N[h].alive && (!test || test(h))) CB.msg(t, k, who, at, h); }); }
CB.tellAll = tellAll;

var PROT = ['SAX', 'BRA', 'HES', 'POM', 'MEC', 'SWE', 'DEN', 'HAN', 'BRU', 'PAL', 'WUR', 'OLD', 'SWI'];
function provs(names) { return names.map(CB.provByName).filter(function (i) { return i >= 0; }); }
function history1300(st, y, d) {
  var H = CB.isHuman;
  // the Hundred Years' War begins
  if (!st.flags.hyw && y >= 1337 && d.m >= 4) {
    st.flags.hyw = 1;
    var fr = provs(['Bordeaux', 'Bayonne', 'Auch', 'Calais']).filter(function (i) { return st.pv[i].o === 'ENG'; });
    if (st.N.ENG.alive && st.N.FRA.alive && fr.length && !CB.atWar('ENG', 'FRA') && !CB.allied('ENG', 'FRA')) {
      provs(['Paris', 'Rouen', 'Caen', 'Poitiers', 'Limoges']).forEach(function (i) { if (st.pv[i].o === 'FRA') st.N.ENG.claims[i] = st.day + 30 * 365; });
      if (H('ENG')) CB.msg('Our king claims the crown of France! We have claims on French lands and can declare war without losing stability.', 'good', 'FRA', -1, 'ENG');
      else { CB.declareWar('ENG', 'FRA'); CB.humansOf().forEach(function (h) { CB.msg('The Hundred Years\' War has begun: England claims the French crown and attacks France.', h === 'FRA' ? 'war' : 'info', 'ENG', -1, h); }); }
    }
  }
  // the Ilkhanate breaks apart after its last strong khan dies
  if (!st.flags.ilk && y >= 1335 && d.m >= 11) {
    st.flags.ilk = 1;
    if (st.N.ILK.alive) {
      if (H('ILK')) { st.N.ILK.stab = Math.max(-3, st.N.ILK.stab - 2); CB.msg('Our khan died with no heir. Nobles fight over the throne (-2 stability).', 'bad', '', -1, 'ILK'); }
      else {
        CB.releaseNation('DUL', 'ILK', provs(['Kayseri', 'Sivas', 'Ankara', 'Amasya', 'Tokat', 'Malatya']), 'Eretna', 'k');
        CB.releaseNation('TIM', 'ILK', provs(['Herat', 'Mashhad', 'Nishapur', 'Merv', 'Ghor', 'Zaranj', 'Gorgan', 'Sari']), 'Kartids', 'k');
        CB.rename('ILK', 'Jalayirids', 'k');
        tellAll('The Ilkhanate in Persia broke apart. Eretna in Anatolia and the Kartids in the east are now free, and the Jalayirids hold the rest.', 'info');
      }
    }
  }
  // the Black Death
  if (!st.flags.bd && y >= 1347 && d.m >= 9) {
    st.flags.bd = 1;
    var hit = {};
    st.pv.forEach(function (pv, i) {
      var p = CB.P[i]; if (!pv.o || p.lo < -25 || p.lo > 62 || p.la < 18) return;
      var r = Math.random(); var loss = r < 0.2 ? 2 : r < 0.65 ? 1 : 0; if (!loss) return;
      pv.d = Math.max(1, pv.d - loss); hit[pv.o] = 1;
    });
    Object.keys(hit).forEach(function (id) { st.N[id].mp *= 0.4; });
    if (CB.onMapChange) CB.onMapChange();
    CB.humansOf().forEach(function (pl) { CB.msg('The Black Death: a terrible plague swept across Europe, North Africa and the Middle East. ' + (hit[pl] ? 'Many of our people died. Our provinces lost wealth and most of our manpower.' : 'Our lands were spared.'), hit[pl] ? 'bad' : 'info', '', -1, pl); });
  }
  // the Yuan dynasty falls and the Ming rises
  if (!st.flags.ming && y >= 1368 && d.m >= 1) {
    st.flags.ming = 1;
    var bj = CB.provByName('Beijing');
    if (st.N.MNG.alive && st.pv[bj].o === 'MNG') {
      if (H('MNG')) { st.N.MNG.stab = Math.max(-3, st.N.MNG.stab - 2); CB.msg('Red Turban rebels rise across our empire (-2 stability).', 'bad', '', -1, 'MNG'); }
      else {
        CB.releaseNation('MON', 'MNG', provs(['Karakorum', 'Kerulen', 'Selenge', 'Hulunbuir', 'Khorchin', 'Chahar', 'Hohhot', 'Ordos']), 'Northern Yuan', 'h');
        CB.rename('MNG', 'Ming', 'k');
        tellAll('The Yuan dynasty fell. China is now ruled by the Ming, and the Mongols went back to the steppe as the Northern Yuan.', 'info');
      }
    }
  }
}
CB.eventsMonthly = function () {
  var st = S(); var y = CB.year(), d = CB.dateOf(st.day);
  // the player's random event
  CB.humansOf().forEach(function (h) { if (st.N[h] && st.N[h].alive && Math.random() < 1 / 22 && y > CB.START_Y) CB.fireEvent(h); });
  // computer nations: occasional small events
  CB.NIDS.forEach(function (id) { if (!CB.isHuman(id) && st.N[id].alive && Math.random() < 1 / 60) CB.fireEvent(id); });
  // history: the Sultan marches on Constantinople (spring 1453)
  if (!st.flags) st.flags = {};
  if (!st.flags.konst && (y > 1453 || (y === 1453 && d.m >= 3))) {
    st.flags.konst = 1;
    var k = CB.P.findIndex(function (p) { return p.n === 'Konstantinopolis'; });
    if (st.N.OTT.alive && st.N.BYZ.alive && st.pv[k].o === 'BYZ') {
      st.N.OTT.claims[k] = st.day + 25 * 365;
      if (CB.isHuman('OTT')) CB.msg('Our sultan claims Constantinople, the greatest city in the world. We can declare war on Byzantium without losing stability.', 'good', 'BYZ', k, 'OTT');
      else if (!CB.atWar('OTT', 'BYZ')) { CB.declareWar('OTT', 'BYZ'); }
    }
  }
  // printing press
  if (!st.flags.press && y >= 1456) {
    st.flags.press = 1;
    CB.NIDS.forEach(function (id) { if (st.N[id].alive && CB.NS[id].t === 'w') st.N[id].rp[0] += 30; });
    tellAll('Printed books are spreading from Mainz. Our scholars learn faster (+30 Statecraft progress).', 'good', '', -1, function (h) { return CB.NS[h].t === 'w'; });
  }
  // reformation
  if (!st.flags.ref && y >= 1517 && d.m >= 9) {
    st.flags.ref = 1;
    PROT.forEach(function (id) { if (!CB.isHuman(id) && st.N[id] && st.N[id].alive && st.N[id].rel === 'cat' && Math.random() < 0.7) { st.N[id].rel = 'prot'; CB.provsOf(id).forEach(function (p) { if (Math.random() < 0.6) st.pv[p].r = 'prot'; }); } });
    var refH = CB.humansOf().filter(function (h) { return st.N[h] && st.N[h].alive && st.N[h].rel === 'cat' && CB.NS[h].t === 'w'; });
    CB.humansOf().forEach(function (h) { if (refH.indexOf(h) < 0) CB.msg('The Reformation began: several northern realms turned Protestant.', 'info', '', -1, h); });
    if (refH.length && CB.onEvent) {
      var ev = { id: 'ref', t: 'A monk challenges the Church', e: '📜', o: [
        { t: 'Stay loyal to the Pope', fx: function (id) { S().N[id].pres += 10; return '+10 prestige'; } },
        { t: 'Join the new Protestant faith', fx: function (id) { var n = S().N[id]; n.rel = 'prot'; n.stab = Math.max(-3, n.stab - 1); CB.provsOf(id).forEach(function (p) { if (Math.random() < 0.5) S().pv[p].r = 'prot'; }); return 'Your faith is now Protestant. -1 stability while the provinces convert.'; } }] };
      refH.forEach(function (h) { CB.onEvent(ev, 'A monk named Martin Luther posted ideas that split the Church. Many rulers in the north are leaving the Pope. What will we do?', {}, h); });
    }
  }
  if (st.sy === 1300) history1300(st, y, d);
  // steam and factories
  if (!st.flags.ind && y >= 1760) {
    st.flags.ind = 1;
    CB.NIDS.forEach(function (id) { var n = st.N[id]; if (n.alive && CB.NS[id].t === 'w') { n.rp[0] += 80; n.rp[1] += 40; } });
    tellAll('Steam engines and factories are spreading from Britain. Western realms research faster (+80 Statecraft, +40 Seafaring progress).', 'info');
  }
  // railways and steamships
  if (!st.flags.rail && y >= 1830) {
    st.flags.rail = 1;
    CB.NIDS.forEach(function (id) { var n = st.N[id]; if (n.alive) { n.rp[1] += 60; n.rp[2] += 60; } });
    tellAll('Railways and steamships are changing the world. Every nation gets +60 Seafaring and +60 Warfare progress.', 'info');
  }
  // the New World is found
  if (!st.flags.nw && y >= 1492 && d.m >= 9) {
    st.flags.nw = 1;
    tellAll('Sailors have reached lands across the ocean. With Seafaring 7, our ships can cross oceans and settle far coasts.', 'info', '', -1, function (h) { return CB.NS[h].t === 'w'; });
  }
};
})();

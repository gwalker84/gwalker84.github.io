/* Crown & Banner: game rules (state, calendar, economy, armies, battles, sieges, wars, diplomacy, saves). */
(function () {
'use strict';
var CB = window.CB = window.CB || {};
var M = window.CB_MAP, DP = window.CB_PROV;

// ---------------- static data ----------------
var TER = CB.TER = {
  p: { n: 'Plains', mv: 1, w: 22, pen: 0, sup: 1 },
  g: { n: 'Steppe', mv: 0.9, w: 24, pen: 0, sup: 0.8 },
  f: { n: 'Forest', mv: 1.3, w: 16, pen: 1, sup: 0.9 },
  h: { n: 'Hills', mv: 1.25, w: 18, pen: 1, sup: 0.9 },
  m: { n: 'Mountains', mv: 1.6, w: 14, pen: 2, sup: 0.6 },
  d: { n: 'Desert', mv: 1.2, w: 20, pen: 0, sup: 0.5 },
  j: { n: 'Jungle', mv: 1.4, w: 14, pen: 1, sup: 0.7 },
  s: { n: 'Marsh', mv: 1.4, w: 16, pen: 1, sup: 0.7 }
};
var REL = CB.REL = { cat: 'Catholic', prot: 'Protestant', orth: 'Orthodox', sun: 'Sunni', shia: 'Shia', cop: 'Coptic', hin: 'Hindu', bud: 'Buddhist', conf: 'Confucian', shin: 'Shinto', trad: 'Traditional' };
var RELGRP = CB.RELGRP = { cat: 'chr', prot: 'chr', orth: 'chr', cop: 'chr', sun: 'mus', shia: 'mus', hin: 'dh', bud: 'dh', conf: 'ea', shin: 'ea', trad: 'tr' };
var TG = CB.TG = { w: { n: 'Western', k: 1, f: 1 }, e: { n: 'Eastern', k: 1.08, f: 0.95 }, m: { n: 'Islamic', k: 1.08, f: 1 }, i: { n: 'Indian', k: 1.15, f: 0.9 }, c: { n: 'East Asian', k: 1.12, f: 0.92 }, a: { n: 'African', k: 1.3, f: 0.82 }, n: { n: 'American', k: 1.45, f: 0.6 } };
var GOV = CB.GOV = { k: 'Kingdom', r: 'Republic', t: 'Church state', h: 'Horde', o: 'Knightly order', tr: 'Tribal federation' };
var UNIT = CB.UNIT = {
  i: { n: 'Infantry', cost: 10, up: 0.12, sp: 1 },
  c: { n: 'Cavalry', cost: 25, up: 0.3, sp: 1.25 },
  a: { n: 'Artillery', cost: 30, up: 0.25, sp: 0.9 }
};
var BLD = CB.BLD = [
  { k: 'market', n: 'Market', e: '🪙', cost: 60, tech: [0, 0], d: 'Province pays 50% more taxes' },
  { k: 'barracks', n: 'Barracks', e: '⚔️', cost: 50, tech: [2, 0], d: 'Double manpower here, +1 army limit' },
  { k: 'fort', n: 'Fortress', e: '🏰', cost: 90, tech: [2, 2], d: 'Fort level +2, sieges take much longer. Costs 0.5 a month' },
  { k: 'harbor', n: 'Harbor', e: '⚓', cost: 60, tech: [1, 1], co: 1, d: 'Doubles trade income from this coast' },
  { k: 'temple', n: 'Temple', e: '⛪', cost: 50, tech: [0, 0], d: 'Less unrest, +0.1 prestige a month' }
];
var FIELDS = CB.FIELDS = [
  { k: 'adm', n: 'Statecraft', e: '📜', d: 'More taxes, cheaper stability, new buildings' },
  { k: 'dip', n: 'Seafaring', e: '⛵', d: 'Trade, sea crossings (level 3), ocean voyages and far colonies (level 7)' },
  { k: 'mil', n: 'Warfare', e: '🗡️', d: 'Stronger troops and morale, cannons (level 3), wider battle lines' }
];
var MONTHS = CB.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var MLEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
var START_Y = CB.START_Y = 1453, END_Y = CB.END_Y = 1910;
CB.STARTS = [1300, 1453];
var ST13 = window.CB_START1300 || null, NS0 = {};
// a game can start in 1300 or 1453; renames and the start year follow the game being played
function setStart(y) {
  START_Y = CB.START_Y = y;
  NIDS.forEach(function (id) { var o = NS0[id]; NS[id].n = o.n; NS[id].g = o.g; NS[id].c = o.c; if (NS[id].cus) { NS[id].r = o.r; NS[id].t = o.t; NS[id].k = o.k; } });
  if (y === 1300 && ST13) Object.keys(ST13.ren).forEach(function (id) { var r = ST13.ren[id]; if (!NS[id]) return; NS[id].n = r.n; if (r.g) NS[id].g = r.g; });
  if (S && S.ren) Object.keys(S.ren).forEach(function (id) { var r = S.ren[id]; if (!NS[id]) return; NS[id].n = r.n; if (r.g) NS[id].g = r.g; if (r.c) NS[id].c = r.c; });
  if (S && S.cus) Object.keys(S.cus).forEach(function (id) { var c = S.cus[id]; if (!NS[id]) return; NS[id].n = c.n; NS[id].c = c.c; NS[id].r = c.r; NS[id].t = c.t; NS[id].g = c.g; NS[id].k = c.k; });
}
CB.rename = function (id, n, g, c) { S.ren = S.ren || {}; S.ren[id] = g ? { n: n, g: g } : { n: n }; if (c) S.ren[id].c = c; NS[id].n = n; if (g) NS[id].g = g; if (c) { NS[id].c = c; if (CB.onRecolor) CB.onRecolor(id); } };
// history: a nation breaks away with the given provinces (used by events)
CB.releaseNation = function (id, from, provs, name, g) {
  provs = provs.filter(function (i) { return S.pv[i].o === from; }); if (!provs.length || !S.N[id]) return false;
  var old = S.N[id]; S.N[id] = makeNation(id); S.N[id].tech = S.N[from].tech.slice(); S.N[id].rel = S.N[from].rel; if (old && old.claims) S.N[id].claims = {};
  if (name) CB.rename(id, name, g);
  provs.forEach(function (i, k) { var pv = S.pv[i]; pv.o = id; pv.c = id; pv.cap = k === 0 ? 1 : 0; pv.sep = 0; });
  S.queue = S.queue.filter(function (q) { return provs.indexOf(q.p) < 0; });
  CB.ownDirty = true; rebuildWarCache();
  var n = S.N[id]; n.gold = Math.round(20 + devOf(id) * 0.8); n.mp = Math.round(mpMax(id) * 0.5);
  var regs = [], target = Math.max(2, Math.round(forceLimit(id) * 0.6)); for (var k = 0; k < target; k++) regs.push(newReg(k < target * 0.3 ? 'c' : 'i', id));
  spawnArmy(id, provs[0], regs);
  S.N[from].truce[id] = S.day + 365 * 5; n.truce[from] = S.day + 365 * 5;
  if (CB.onMapChange) CB.onMapChange();
  return true;
};
CB.provByName = function (nm) { return P.findIndex(function (p) { return p.n === nm; }); };
CB.setStart = setStart;
var DPY = 365;

var NAMES = CB.NAMES = {
  ib: 'Juan Enrique Fernando Alfonso Pedro Manuel Felipe Carlos Isabel Juana João Sancho', fr: 'Louis Charles François Henri Philippe Jean René Anne Marie Antoine', en: 'Henry Edward Richard James William Elizabeth Mary Robert Charles John',
  no: 'Christian Eric Gustav Karl Hans Frederik Magnus Margaret Sten Johan', de: 'Friedrich Albrecht Ludwig Johann Ernst Wilhelm Heinrich Maximilian Georg Otto Philipp Moritz',
  sl: 'Kazimierz Wladyslaw Zygmunt Jan Stefan Vladislav Jiri Alexander Anna Boleslaw', it: 'Francesco Lorenzo Cosimo Ludovico Giovanni Ercole Galeazzo Pietro Leonardo Federico Andrea',
  hu: 'Matyas Janos Laszlo Ulaszlo Lajos Istvan Gabor', ro: 'Vlad Stefan Radu Mircea Bogdan Petru Alexandru Mihai', gr: 'Konstantinos Thomas Demetrios Ioannes Manuel David Alexios Andronikos',
  tu: 'Mehmed Bayezid Selim Suleiman Murad Ahmed Ibrahim Osman Mustafa Mengli Devlet', ar: 'Qaitbay Barsbay Muhammad Uthman Ahmad Yahya Hassan Ali Abdallah Faraj Idris',
  ka: 'Giorgi Bagrat Alexander Konstantine Levan David Teimuraz', pe: 'Jahan Shah Uzun Hasan Abu Said Husayn Ismail Tahmasp Babur Yaqub Khalil Abbas',
  ru: 'Vasily Ivan Dmitry Boris Mikhail Fyodor Yury Alexei Andrei', mo: 'Esen Dayan Altan Mandukhai Toghtoa Batu Bars Galdan Erdeni', in: 'Bahlul Sikandar Krishna Deva Raya Kumbha Mahmud Ahmad Husain Kapilendra Purushottama Jodha Ibrahim',
  ti: 'Kunga Drakpa Tashi Sonam Lobsang Ngawang', zh: 'Jingtai Chenghua Hongzhi Zhengde Jiajing Longqing Wanli Tianqi', ko: 'Danjong Sejo Seongjong Jungjong Myeongjong Seonjo', ja: 'Yoshimasa Yoshihisa Yoshitane Yoshizumi Yoshiharu Yoshiteru',
  vi: 'Nhan Tong Thanh Tong Hien Tong Tuc Tong Uy Muc Tuong Duc', th: 'Trailokanat Ramathibodi Tilokaraj Bayinnaung Narapati Minkhaung Thado Dhammazedi', ma: 'Muzaffar Mansur Mahmud Kertawijaya Rajasawardhana Bolkiah Zainal Alauddin Sri',
  et: 'Zara Yaqob Baeda Maryam Eskender Naod Lebna Dengel Gelawdewos', so: 'Badlay Muhammad Mahfuz Ahmad Umar Yusuf', sw: 'Sulaiman Hasan Ibrahim Ali Fadl Yusuf', ba: 'Nyatsimba Matope Nzinga Afonso Mvemba Ilunga Chikuyo Mukombero',
  wa: 'Sulayman Ali Askia Uli Muhammadu Ewuare Ozolua Musa Dunama Idris', na: 'Itzcoatl Moctezuma Axayacatl Tizoc Ahuitzotl Tangaxuan Zuangua Cocijoeza Tutul Xiu Kanek', qu: 'Pachacuti Tupac Huayna Capac Huascar Minchancaman Nemequene Quemuenchatocha Anccu'
};
var HIST = {
  FRA: ['Charles', 4, 3, 4, 49], ENG: ['Henry', 1, 1, 0, 31], SCO: ['James', 3, 3, 4, 22], CAS: ['Juan', 1, 2, 1, 48], ARA: ['Alfonso', 3, 4, 4, 57], POR: ['Afonso', 2, 3, 3, 20], NAV: ['Juan', 3, 3, 2, 55],
  BUR: ['Philippe', 4, 5, 3, 56], DEN: ['Christian', 2, 3, 2, 27], SWE: ['Karl', 2, 2, 3, 44], AUS: ['Ladislaus', 2, 2, 1, 13], HUN: ['Ladislaus', 2, 2, 1, 13], BOH: ['Ladislaus', 2, 2, 1, 13], POL: ['Kazimierz', 4, 4, 3, 25], LIT: ['Kazimierz', 4, 4, 3, 25],
  MOS: ['Vasily', 2, 2, 2, 37], OTT: ['Mehmed', 5, 4, 6, 20], BYZ: ['Konstantinos', 3, 3, 4, 48], VEN: ['Francesco Foscari', 4, 5, 2, 79], MIL: ['Francesco Sforza', 4, 4, 6, 51], FLO: ['Cosimo', 6, 5, 1, 63], PAP: ['Nicholas', 4, 5, 1, 55], NAP: ['Alfonso', 3, 4, 4, 57],
  MAM: ['Inal', 2, 2, 3, 70], MNG: ['Jingtai', 3, 2, 2, 24], JOS: ['Danjong', 1, 1, 1, 12], JAP: ['Yoshimasa', 1, 4, 0, 17], TIM: ['Abu Said', 3, 2, 4, 29], QAR: ['Jahan Shah', 3, 3, 4, 56], AQQ: ['Uzun Hasan', 4, 3, 5, 30],
  VIJ: ['Mallikarjuna', 2, 2, 2, 30], DEL: ['Bahlul', 3, 3, 4, 50], ETH: ['Zara Yaqob', 5, 4, 3, 54], INC: ['Pachacuti', 6, 4, 6, 35], AZT: ['Moctezuma', 5, 4, 5, 55], CRI: ['Hajji Giray', 3, 4, 4, 56],
  TEU: ['Ludwig', 2, 2, 2, 50], WAL: ['Vladislav', 2, 2, 3, 40], SER: ['Durad', 3, 3, 2, 76], ALB: ['Skanderbeg', 4, 4, 6, 48], GEO: ['Giorgi', 2, 2, 3, 35], TRE: ['Ioannes', 2, 3, 2, 50], KAR: ['Ibrahim', 3, 2, 3, 40],
  SAX: ['Friedrich', 3, 3, 2, 41], BRA: ['Friedrich', 3, 2, 3, 40], BAV: ['Albrecht', 3, 3, 2, 52], PAL: ['Friedrich', 3, 3, 5, 28], SAV: ['Louis', 1, 2, 1, 40], GRA: ['Muhammad', 2, 2, 3, 40], MOR: ['Abd al-Haqq', 1, 2, 2, 34]
};
var HIST1300 = {
  FRA: ['Philippe', 4, 5, 3, 32], ENG: ['Edward', 4, 3, 6, 61], SCO: ['John Comyn', 2, 2, 3, 30], CAS: ['Fernando', 2, 2, 2, 15], ARA: ['Jaume', 4, 4, 3, 33], POR: ['Dinis', 5, 4, 2, 39], NAV: ['Juana', 3, 3, 1, 27],
  DEN: ['Erik', 2, 2, 2, 26], SWE: ['Birger', 2, 2, 2, 20], NOR: ['Haakon', 3, 3, 3, 30], AUS: ['Albrecht', 4, 3, 4, 45], BOH: ['Vaclav', 5, 4, 2, 29], POL: ['Vaclav', 5, 4, 2, 29], HUN: ['Andras', 2, 3, 3, 35],
  BYZ: ['Andronikos', 2, 3, 1, 41], OTT: ['Osman', 3, 3, 5, 42], MAM: ['al-Nasir Muhammad', 3, 3, 3, 15], ILK: ['Ghazan', 5, 4, 5, 29], GHO: ['Toqta', 3, 3, 4, 30], MNG: ['Temur', 3, 3, 3, 35], JOS: ['Chungnyeol', 2, 2, 1, 64],
  JAP: ['Go-Fushimi', 2, 3, 1, 12], DEL: ['Alauddin', 3, 3, 6, 34], MAL: ['Sakura', 3, 3, 5, 40], ETH: ['Wedem Arad', 3, 3, 3, 40], VEN: ['Pietro Gradenigo', 4, 5, 2, 49], PAP: ['Boniface', 3, 5, 1, 65], NAP: ['Carlo', 3, 3, 2, 46],
  SIC: ['Federico', 3, 3, 4, 28], SER: ['Stefan Milutin', 4, 4, 4, 47], BUL: ['Todor Svetoslav', 3, 3, 4, 30], LIT: ['Vytenis', 3, 3, 5, 40], MOS: ['Daniil', 3, 3, 2, 39], TVE: ['Mikhail', 3, 3, 3, 29], VLA: ['Andrei', 2, 2, 3, 45],
  MOG: ['Duwa', 3, 3, 5, 50], MIL: ['Matteo Visconti', 4, 4, 3, 50], MAJ: ['Jaume', 3, 3, 2, 57], GAL: ['Yuri', 3, 3, 3, 48], VIJ: ['Ballala', 3, 3, 3, 40], BAH: ['Ramachandra', 3, 3, 2, 60], KAK: ['Prataparudra', 3, 3, 4, 40],
  PAN: ['Kulasekara', 4, 3, 4, 50], DAI: ['Tran Anh Tong', 3, 3, 3, 24], MJP: ['Kertarajasa', 4, 3, 5, 40], KHM: ['Indravarman', 3, 3, 2, 40], AYU: ['Loe Thai', 3, 3, 2, 30], LNA: ['Mangrai', 4, 4, 5, 61], FLA: ['Gwijde', 2, 3, 3, 74], HOL: ['Jan', 2, 2, 2, 53]
};
var HIST_SUB = { WAL: 'OTT', SER: 'OTT', ATH: 'OTT', DUL: 'MAM', RAG: 'HUN', MOL: 'POL' };
var HIST_SUB1300 = { GEO: 'ILK', SHI: 'ILK', JOS: 'MNG', TIB: 'MNG', RAG: 'VEN', PSK: 'NOV' };
var HIST_ALLY1300 = [['FRA', 'SCO'], ['ENG', 'FLA'], ['ARA', 'SIC'], ['NAP', 'PAP'], ['MAM', 'GHO'], ['POL', 'BOH'], ['FRA', 'NAV'], ['BYZ', 'GEN'], ['CAS', 'POR']];
var HIST_RM1300 = [['FRA', 'NAV'], ['POL', 'BOH'], ['CAS', 'POR']];
var HIST_ALLY = [['POL', 'LIT'], ['FRA', 'SCO'], ['ARA', 'NAP'], ['AUS', 'HUN'], ['HUN', 'BOH'], ['MIL', 'FLO'], ['ALB', 'NAP'], ['MOS', 'TVE'], ['CAS', 'FRA'], ['VEN', 'BYZ'], ['ENG', 'POR'], ['AZT', 'TLX']];
var HIST_RM = [['POL', 'LIT'], ['ARA', 'NAP'], ['AUS', 'BOH'], ['FRA', 'SCO'], ['CAS', 'POR']];

var P = CB.P = [];     // static province info
var NS = CB.NS = {};   // static nation info
var NIDS = CB.NIDS = [];
var S = null;          // live state

function hav(lo1, la1, lo2, la2) { var r = Math.PI / 180; var dl = (la2 - la1) * r, dn = (lo2 - lo1) * r; var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 12742 * Math.asin(Math.sqrt(h)); }
CB.hav = hav;
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(a) { return a[rnd(a.length)]; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
CB.clamp = clamp;

CB.dailyHooks = []; CB.monthlyHooks = []; CB.loadHooks = []; CB.newHooks = [];
CB.boot = function () {
  if (P.length) return;
  DP.nations.forEach(function (n) { NS[n.id] = { id: n.id, n: n.n, c: n.c, r: n.r, t: n.t, g: n.g, k: n.k }; NIDS.push(n.id); });
  if (ST13) ST13.extra.forEach(function (n) { if (NS[n.id]) return; NS[n.id] = { id: n.id, n: n.n, c: n.c, r: n.r, t: n.t, g: n.g, k: n.k }; NIDS.push(n.id); });
  // four open slots for nations that players design themselves
  ['CU1', 'CU2', 'CU3', 'CU4'].forEach(function (id, k) { NS[id] = { id: id, n: 'Custom nation ' + (k + 1), c: ['#b04ad0', '#2aa198', '#d2691e', '#6b8e23'][k], r: 'cat', t: 'w', g: 'k', k: 'en', cus: 1 }; NIDS.push(id); });
  NIDS.forEach(function (id) { NS0[id] = { n: NS[id].n, g: NS[id].g, c: NS[id].c, r: NS[id].r, t: NS[id].t, k: NS[id].k }; });
  DP.provs.forEach(function (d, i) {
    var m = M.p[i];
    P.push({ i: i, n: d.n, t: d.t, co: d.co, x: d.x, la: d.la, lo: d.lo, lx: m.lx, ly: m.ly, lr: m.lr, a: m.a, nb: [], d0: d.d, o0: d.o, c0: d.c, rel: d.o ? NS[d.o].r : 'trad' });
  });
  function link(a, b, k, km) {
    if (P[a].nb.some(function (e) { return e.to === b; })) return;
    var days;
    if (k === 'l') days = km / 26 * (TER[P[a].t].mv + TER[P[b].t].mv) / 2;
    else if (k === 's') days = km / 26 + 4;
    else if (k === 'e') days = km / 80 + 8;
    else days = km / 140 + 16;
    days = Math.max(2, Math.round(days));
    P[a].nb.push({ to: b, k: k, km: km, days: days });
    P[b].nb.push({ to: a, k: k, km: km, days: days });
  }
  M.adj.forEach(function (list, a) { list.forEach(function (b) { if (b > a) link(a, b, 'l', Math.max(40, hav(P[a].lo, P[a].la, P[b].lo, P[b].la))); }); });
  M.strait.forEach(function (s) { link(s[0], s[1], 's', Math.max(20, s[2])); });
  M.sea.forEach(function (s) { link(s[0], s[1], 'e', s[2]); });
  M.ocean.forEach(function (s) { link(s[0], s[1], 'o', s[2]); });
};

// ---------------- calendar ----------------
CB.dateOf = function (day) {
  var y = START_Y + Math.floor(day / DPY), r = day % DPY, m = 0;
  while (r >= MLEN[m]) { r -= MLEN[m]; m++; }
  return { y: y, m: m, d: r + 1 };
};
CB.dateStr = function (day, short) { var d = CB.dateOf(day); return short ? MONTHS[d.m].slice(0, 3) + ' ' + d.y : d.d + ' ' + MONTHS[d.m] + ' ' + d.y; };
CB.year = function () { return START_Y + Math.floor(S.day / DPY); };

// ---------------- new game ----------------
// ---------------- ruler traits ----------------
var TRAITS = {
  war: { n: 'Warrior', e: '⚔️', g: 1, d: 'Soldiers fight harder (+10% morale) and generals are better.' },
  bld: { n: 'Builder', e: '🏗️', g: 1, d: 'Buildings and investments cost 20% less.' },
  sch: { n: 'Scholar', e: '📚', g: 1, d: 'Research goes 15% faster.' },
  dip: { n: 'Charmer', e: '🤝', g: 1, d: 'Other rulers like us more (+15).' },
  mer: { n: 'Shrewd', e: '💰', g: 1, d: '10% more gold every month.' },
  jus: { n: 'Just', e: '⚖️', g: 1, d: 'Less unrest in every province.' },
  cru: { n: 'Cruel', e: '🩸', g: 0, d: 'More unrest, and other rulers like us less (-10).' },
  laz: { n: 'Lazy', e: '💤', g: 0, d: 'Research goes 15% slower.' },
  spd: { n: 'Spendthrift', e: '🍷', g: 0, d: '10% less gold every month.' },
  cow: { n: 'Timid', e: '😰', g: 0, d: 'Soldiers fight with less spirit (-10% morale).' },
  sic: { n: 'Sickly', e: '🤒', g: 0, d: 'Likely to die young.' },
  fol: { n: 'Foolish', e: '🤡', g: 0, d: 'Raising stability costs 25% more.' }
};
var GOODT = ['war', 'bld', 'sch', 'dip', 'mer', 'jus'], BADT = ['cru', 'laz', 'spd', 'cow', 'sic', 'fol'];
CB.TRAITS = TRAITS;
function hasT(id, k) { var n = S.N[id]; if (!n || !n.ruler || !n.ruler.tr) return false; return n.ruler.tr.indexOf(k) >= 0; }
CB.hasT = hasT;
// pick traits: good chance rises with skill, bad chance falls
function rollTraits(a, d, m, badOdds) {
  var tr = [], cnt = Math.random() < 0.15 ? 0 : Math.random() < 0.6 ? 1 : 2, tot = a + d + m;
  var favored = m >= 5 ? 'war' : a >= 5 ? (Math.random() < 0.5 ? 'sch' : 'bld') : d >= 5 ? (Math.random() < 0.5 ? 'dip' : 'mer') : null;
  if (favored && cnt) { tr.push(favored); cnt--; }
  var bad = badOdds === undefined ? clamp(0.55 - tot * 0.03, 0.1, 0.5) : badOdds;
  for (var k = 0; k < 6 && cnt > 0; k++) {
    var t = Math.random() < bad ? pick(BADT) : pick(GOODT);
    if (tr.indexOf(t) >= 0 || (t === 'cow' && tr.indexOf('war') >= 0) || (t === 'war' && tr.indexOf('cow') >= 0) || (t === 'laz' && tr.indexOf('sch') >= 0) || (t === 'sch' && tr.indexOf('laz') >= 0) || (t === 'spd' && tr.indexOf('mer') >= 0) || (t === 'mer' && tr.indexOf('spd') >= 0) || (t === 'cru' && tr.indexOf('jus') >= 0) || (t === 'jus' && tr.indexOf('cru') >= 0)) continue;
    tr.push(t); cnt--;
  }
  return tr;
}
CB.rollTraits = rollTraits;
function makeHeir(id, born) {
  var ns = NS[id], list = (NAMES[ns.k] || NAMES.en).split(' ');
  var r = function () { return Math.min(6, rnd(4) + rnd(4)); };
  var h = { n: pick(list), a: r(), d: r(), m: r(), age: born ? 0 : rnd(14), edu: 0 };
  h.tr = rollTraits(h.a, h.d, h.m, 0.45);
  return h;
}
CB.makeHeir = makeHeir;
function makeRuler(id, first) {
  var rr = makeRuler0(id, first); if (!rr.council && !rr.tr) rr.tr = rollTraits(rr.a, rr.d, rr.m); if (!rr.tr) rr.tr = [];
  return rr;
}
function makeRuler0(id, first) {
  var ns = NS[id];
  var HH = START_Y === 1300 ? HIST1300 : HIST;
  if (first && HH[id]) { var h = HH[id]; return { n: h[0], a: h[1], d: h[2], m: h[3], age: h[4] }; }
  if (ns.t === 'n' && ns.g === 'tr') return { n: 'Council of Elders', a: 2 + rnd(3), d: 2 + rnd(3), m: 2 + rnd(3), age: 40, council: 1 };
  var list = (NAMES[ns.k] || NAMES.en).split(' ');
  var r = function () { return Math.min(6, rnd(4) + rnd(4)); };
  return { n: pick(list), a: r(), d: r(), m: r(), age: first ? 20 + rnd(35) : 15 + rnd(25) };
}
function startTech(t) { var v = { w: [3, 3, 3], e: [2, 2, 3], m: [3, 2, 3], i: [2, 2, 2], c: [3, 2, 2], a: [1, 1, 1], n: [0, 0, 0] }[t].slice(); if (START_Y === 1300) v = v.map(function (x) { return Math.max(0, x - 2); }); return v; }
function makeNation(id) {
  var ns = NS[id];
  return { alive: 1, gold: 40, mp: 0, pres: 0, stab: 1, we: 0, tech: startTech(ns.t), rp: [0, 0, 0], focus: 2, ruler: makeRuler(id, true),
    allies: [], rm: [], loans: 0, ae: {}, om: {}, ir: {}, truce: {}, claims: {}, env: [], cols: [], lastWar: -9999, aggr: Math.random(), rel: ns.r,
    score: 0, warsWon: 0, lost: 0, rejected: {}, heir: (ns.t === 'n' && ns.g === 'tr') ? null : makeHeir(id, false) };
}

CB.newGame = function (player, opts) {
  CB.boot();
  opts = opts || {};
  var sy = opts.start === 1300 && ST13 ? 1300 : 1453;
  S = null; setStart(sy);
  S = CB.S = {
    v: 1, sy: sy, day: 0, player: player || null, diff: opts.diff || 'normal', speed: 2, paused: true,
    N: {}, pv: [], A: [], wars: [], battles: [], sieges: {}, queue: [], sub: {}, coal: [], msgs: [], nextId: 1, seen: {}, ended: false, rebN: 0
  };
  S.fair = opts.fair !== false; if (S.fair) S.graceEnd = 3650;
  rebuildWarCache(); CB.ownDirty = true;
  NIDS.forEach(function (id) { S.N[id] = makeNation(id); });
  DP.provs.forEach(function (d, i) {
    var o = d.o || '', cap = d.c ? 1 : 0, r = P[i].rel;
    if (sy === 1300) { o = ST13.o[i] || ''; cap = ST13.c[i]; if (o) r = NS[o].r; else if (d.o) r = NS[d.o].r; }
    S.pv.push({ o: o, c: o, d: d.d, b: 0, u: 0, sep: 0, col: 0, colBy: '', cap: cap, nat: o ? 0 : (d.x ? 0 : d.d + rnd(3)), r: r });
  });
  CB.ownDirty = true;
  if (opts.custom && CB.placeCustom) CB.placeCustom(opts.custom, sy);
  if (opts.humans) S.humans = opts.humans.filter(function (h) { return h && h !== player; });
  // nations with no land in this start sit it out
  NIDS.forEach(function (id) { if (!provsOf(id).length) S.N[id].alive = 0; });
  // starting buildings: capitals get a fort, rich provinces a market
  S.pv.forEach(function (pv, i) { if (!pv.o) return; if (pv.cap && pv.d >= 6) pv.b |= 4; if (pv.d >= 9) pv.b |= 1; if (pv.d >= 12) pv.b |= 16; });
  var live = function (id) { return S.N[id] && S.N[id].alive; };
  (sy === 1300 ? HIST_ALLY1300 : HIST_ALLY).forEach(function (a) { if (live(a[0]) && live(a[1])) { ally(a[0], a[1]); } });
  (sy === 1300 ? HIST_RM1300 : HIST_RM).forEach(function (a) { if (live(a[0]) && live(a[1])) { S.N[a[0]].rm.push(a[1]); S.N[a[1]].rm.push(a[0]); } });
  var hs = sy === 1300 ? HIST_SUB1300 : HIST_SUB;
  Object.keys(hs).forEach(function (c) { if (live(c) && live(hs[c])) S.sub[c] = { o: hs[c], since: -3650, annex: 0 }; });
  // starting gold, manpower, armies
  NIDS.forEach(function (id) {
    var n = S.N[id]; if (!n.alive) return; var dev = devOf(id);
    n.mp = Math.round(mpMax(id) * 0.6); n.gold = Math.round(20 + dev * 0.8);
    var fl = forceLimit(id); var target = Math.max(1, Math.round(fl * (NS[id].t === 'n' ? 0.6 : 0.75)));
    var cap = capitalOf(id); if (cap < 0) return;
    var regs = [];
    var cavShare = NS[id].g === 'h' ? 0.5 : NS[id].t === 'n' ? 0 : 0.2;
    for (var k = 0; k < target; k++) regs.push(newReg(k < target * cavShare ? 'c' : 'i', id));
    if (n.tech[2] >= 3 && dev > 60) regs.push(newReg('a', id));
    // big nations get two armies
    if (regs.length > 14) { var h = Math.floor(regs.length / 2); spawnArmy(id, cap, regs.slice(0, h)); var p2 = biggestBorderProv(id, cap); spawnArmy(id, p2, regs.slice(h)); }
    else spawnArmy(id, cap, regs);
  });
  // wars already going on when the game starts
  if (!opts.noHist) {
    if (sy === 1300) [['ENG', 'SCO'], ['FRA', 'FLA'], ['SIC', 'NAP'], ['MAM', 'ILK']].forEach(function (w) { if (live(w[0]) && live(w[1])) startWar(w[0], w[1], 'claim', true); });
    else startWar('DEN', 'SWE', 'claim', true);
  }
  rebuildWarCache();
  NIDS.forEach(function (id) { S.N[id].score = scoreOf(id); });
  if (player) S.seen[player] = 1;
  CB.newHooks.forEach(function (f) { f(opts); });
  CB.msg('The year is ' + sy + '. ' + (player ? 'You rule ' + NS[player].n + '.' : 'You are watching the world.'), 'info');
  return S;
};
CB.state = function () { return S; };

function biggestBorderProv(id, cap) {
  var best = cap, bd = -1;
  S.pv.forEach(function (pv, i) { if (pv.o !== id || i === cap) return; var border = P[i].nb.some(function (e) { var o = S.pv[e.to].o; return e.k === 'l' && o && o !== id; }); if (border && pv.d > bd) { bd = pv.d; best = i; } });
  return best;
}
function newReg(t, id) { return { t: t, s: 1000, m: maxMorale(id) }; }
function spawnArmy(o, p, regs, reb) {
  var a = { id: S.nextId++, o: o, p: p, regs: regs, path: [], prog: 0, ed: 0, gen: genSkill(o), ret: 0, reb: reb || '' };
  S.A.push(a); return a;
}
CB.spawnArmy = function (o, p, regs, reb) { return spawnArmy(o, p, regs, reb); };
function genSkill(o) { if (o === 'REB') return 1; var r = S.N[o].ruler; return clamp(Math.round((r.m + rnd(4)) / 2) + (hasT(o, 'war') ? 1 : 0) - (hasT(o, 'cow') ? 1 : 0), 0, 6); }

// ---------------- helpers ----------------
var ownCache = null, ownDay = -1;
function owned() {
  if (ownCache && ownDay === S.day && !CB.ownDirty) return ownCache;
  ownCache = {}; for (var i = 0; i < S.pv.length; i++) { var o = S.pv[i].o; if (o) (ownCache[o] = ownCache[o] || []).push(i); }
  ownDay = S.day; CB.ownDirty = false; return ownCache;
}
function devOf(id) { var l = owned()[id]; if (!l) return 0; var t = 0; for (var k = 0; k < l.length; k++) t += S.pv[l[k]].d; return t; }
CB.devOf = devOf;
function provsOf(id) { var l = owned()[id]; return l ? l.slice() : []; }
CB.provsOf = provsOf;
function capitalOf(id) { var l = owned()[id]; if (!l || !l.length) return -1; for (var k = 0; k < l.length; k++) if (S.pv[l[k]].cap) return l[k]; var ps = l.slice(); ps.sort(function (a, b) { return S.pv[b].d - S.pv[a].d; }); S.pv[ps[0]].cap = 1; return ps[0]; }
CB.capitalOf = capitalOf;
function has(i, bit) { return (S.pv[i].b & bit) !== 0; }
CB.hasB = function (i, k) { var idx = BLD.findIndex(function (b) { return b.k === k; }); return has(i, 1 << idx); };
function bitOf(k) { return 1 << BLD.findIndex(function (b) { return b.k === k; }); }
function mpMax(id) { var t = 3000 + underdog(id) * 8000, l = owned()[id] || []; for (var k = 0; k < l.length; k++) { var pv = S.pv[l[k]]; t += pv.d * 140 * ((pv.b & 2) ? 2 : 1) * (pv.sep > 0 ? 0.5 : 1); } return Math.round(t); }
CB.mpMax = mpMax;
// men who become ready each month: a full refill takes about 2 years (it was 7 and a half)
function mpGain(id) { return mpMax(id) / 24 * (1 + Math.max(0, S.N[id].stab) * 0.05); }
CB.mpGain = mpGain;
function forceLimit(id) { var t = 5, nb = 0, l = owned()[id] || []; for (var k = 0; k < l.length; k++) { var pv = S.pv[l[k]]; t += pv.d / 5; if (pv.b & 2) nb++; } t += nb; Object.keys(S.sub).forEach(function (c) { if (S.sub[c].o === id) t += devOf(c) / 15; }); return Math.round(t + S.N[id].tech[2] * 0.6 + underdog(id) * 6); }
CB.forceLimit = forceLimit;
function maxMorale(id) { if (id === 'REB') return 1.8; var n = S.N[id]; return (2 + n.tech[2] * 0.12 + n.pres / 500 + n.stab * 0.05) * (hasT(id, 'war') ? 1.1 : hasT(id, 'cow') ? 0.9 : 1); }
CB.maxMorale = maxMorale;
// ---------- help for small realms (players only) ----------
// 1 for a one-province realm, fading to 0 by about 45 wealth, so it only matters while the player is small
function underdog(id) { if (!S || S.fair === false || !id || id === 'REB' || !isHuman(id) || !S.N[id] || !S.N[id].alive) return 0; return clamp((45 - devOf(id)) / 40, 0, 1); }
CB.underdog = underdog;
// the early peace promise: neighbors leave a small player alone for the first years, until the player starts a war
function sheltered(id) { return !!(S && S.graceEnd && S.day < S.graceEnd && isHuman(id) && S.N[id] && !S.N[id].brokeGrace && underdog(id) > 0); }
CB.sheltered = sheltered;
function regsOf(id) { var t = 0; for (var k = 0; k < S.A.length; k++) if (S.A[k].o === id) t += S.A[k].regs.length; return t; }
CB.regsOf = regsOf;
function strengthOf(id) { var t = 0; for (var k = 0; k < S.A.length; k++) { var a = S.A[k]; if (a.o !== id) continue; for (var j = 0; j < a.regs.length; j++) t += a.regs[j].s * (a.regs[j].t === 'c' ? 1.4 : a.regs[j].t === 'a' ? 1.2 : 1); } var m = TG[NS[id].t].f * (1 + S.N[id].tech[2] * 0.08); return t / 1000 * m; }
CB.strengthOf = strengthOf;
function armyStr(a) { var t = 0; for (var j = 0; j < a.regs.length; j++) t += a.regs[j].s * (a.regs[j].t === 'c' ? 1.4 : a.regs[j].t === 'a' ? 1.2 : 1) * (0.4 + 0.6 * a.regs[j].m / 2.5); if (a.o === 'REB') return t / 1000 * 0.8; return t / 1000 * TG[NS[a.o].t].f * (1 + S.N[a.o].tech[2] * 0.08); }
CB.armyStr = armyStr;
function menOf(a) { var t = 0; for (var j = 0; j < a.regs.length; j++) t += a.regs[j].s; return t; }
CB.menOf = menOf;
function overlordOf(id) { var s = S.sub[id]; return s ? s.o : null; }
CB.overlordOf = overlordOf;
function topLord(id) { var g = 0; while (S.sub[id] && g++ < 5) id = S.sub[id].o; return id; }
CB.topLord = topLord;
function subjectsOf(id) { return Object.keys(S.sub).filter(function (c) { return S.sub[c].o === id && S.N[c].alive; }); }
CB.subjectsOf = subjectsOf;
function allied(a, b) { return S.N[a].allies.indexOf(b) >= 0; }
CB.allied = allied;
function friendly(a, b) { if (a === b) return true; if (a === 'REB' || b === 'REB') return false; return allied(a, b) || overlordOf(a) === b || overlordOf(b) === a || (overlordOf(a) && overlordOf(a) === overlordOf(b)); }
CB.friendly = friendly;
function ally(a, b) { if (!allied(a, b)) { S.N[a].allies.push(b); S.N[b].allies.push(a); } }
function unally(a, b) { S.N[a].allies = S.N[a].allies.filter(function (x) { return x !== b; }); S.N[b].allies = S.N[b].allies.filter(function (x) { return x !== a; }); }
CB.neighbors = function (id) {
  var set = {};
  for (var i = 0; i < S.pv.length; i++) { if (S.pv[i].o !== id) continue; var nb = P[i].nb; for (var k = 0; k < nb.length; k++) { if (nb[k].k === 'e' || nb[k].k === 'o') continue; var o = S.pv[nb[k].to].o; if (o && o !== id) set[o] = 1; } }
  return Object.keys(set);
};
function bordering(a, b) {
  for (var i = 0; i < S.pv.length; i++) { if (S.pv[i].o !== a) continue; var nb = P[i].nb; for (var k = 0; k < nb.length; k++) if ((nb[k].k === 'l' || nb[k].k === 's') && S.pv[nb[k].to].o === b) return true; }
  return false;
}
CB.bordering = bordering;
function capDist(a, b) { var ca = capitalOf(a), cb = capitalOf(b); if (ca < 0 || cb < 0) return 1e5; return hav(P[ca].lo, P[ca].la, P[cb].lo, P[cb].la); }
CB.capDist = capDist;

// to: the nation a message is for (friends games); none means the host's own player
CB.msg = function (t, kind, who, at, to) {
  var m = { t: t, k: kind || 'info', d: S.day, w: who || '', p: at === undefined ? -1 : at };
  if (to && to !== S.player) m.o = to;
  S.msgs.push(m);
  if (S.msgs.length > 200) S.msgs.splice(0, S.msgs.length - 200);
  if (CB.onMsg) CB.onMsg(S.msgs[S.msgs.length - 1]);
};
function isHuman(id) { return !!id && (id === S.player || (!!S.humans && S.humans.indexOf(id) >= 0)); }
CB.isHuman = isHuman;
function humansOf() { var h = S.humans ? S.humans.slice() : []; if (S.player && h.indexOf(S.player) < 0) h.unshift(S.player); return h; }
CB.humansOf = humansOf;
function involvesPlayer() { for (var i = 0; i < arguments.length; i++) { var x = arguments[i]; if (!x) continue; if (typeof x === 'string' && isHuman(x)) return true; if (Array.isArray(x) && x.some(isHuman)) return true; } return false; }

// ---------------- opinion ----------------
CB.opinion = function (a, b, why) {
  // how much a likes b
  var na = S.N[a], parts = [];
  var add = function (v, t) { if (v) parts.push([t, Math.round(v)]); };
  var ra = na.rel, rb = S.N[b].rel;
  if (ra === rb) add(20, 'Same faith'); else if (RELGRP[ra] === RELGRP[rb]) add(0, ''); else add(-15, 'Different faith');
  if (allied(a, b)) add(60, 'Allies');
  if (na.rm.indexOf(b) >= 0) add(25, 'Royal marriage');
  if (overlordOf(a) === b) add(20, 'Our overlord');
  if (overlordOf(b) === a) add(20, 'Our vassal');
  if (atWar(a, b)) add(-150, 'At war');
  if (na.truce[b] > S.day) add(-25, 'Recent war');
  if (na.ir[b]) add(na.ir[b], 'Good relations');
  if (na.om[b]) add(na.om[b], na.om[b] > 0 ? 'Friendly acts' : 'Bad blood');
  if (na.ae[b]) add(-na.ae[b], 'Fear of their conquests');
  if (hasT(b, 'dip')) add(15, 'Their charming ruler');
  if (hasT(b, 'cru')) add(-10, 'Their cruel ruler');
  var cl = 0; Object.keys(S.N[b].claims).forEach(function (p) { if (S.N[b].claims[p] > S.day && S.pv[p].o === a) cl++; });
  if (cl) add(-20 - cl * 5, 'They claim our land');
  var t = 0; parts.forEach(function (x) { t += x[1]; });
  t = clamp(t, -200, 200);
  if (why) return { v: t, parts: parts.filter(function (x) { return x[0]; }) };
  return t;
};
function addOm(a, b, v) { var n = S.N[a]; n.om[b] = clamp((n.om[b] || 0) + v, -150, 150); }
CB.addOm = addOm;

// ---------------- wars ----------------
var warPair = {}, IDX = null, NN = 0, WM = null;
function rebuildWarCache() {
  if (!IDX) { IDX = {}; NIDS.forEach(function (id, k) { IDX[id] = k; }); IDX.REB = NIDS.length; NN = NIDS.length + 1; WM = new Uint8Array(NN * NN); }
  warPair = {}; WM.fill(0);
  S.wars.forEach(function (w) { w.A.forEach(function (a) { w.D.forEach(function (d) { warPair[a + '|' + d] = w; warPair[d + '|' + a] = w; WM[IDX[a] * NN + IDX[d]] = 1; WM[IDX[d] * NN + IDX[a]] = 1; }); }); });
}
CB.rebuildWarCache = rebuildWarCache;
function atWar(a, b) { var i = IDX[a], j = IDX[b]; if (i === undefined || j === undefined) return false; return WM[i * NN + j] === 1; }
CB.atWar = atWar;
function warOf(a, b) { return warPair[a + '|' + b] || null; }
CB.warOf = warOf;
function inWar(id) { return S.wars.some(function (w) { return w.A.indexOf(id) >= 0 || w.D.indexOf(id) >= 0; }); }
CB.inWar = inWar;
function warsOf(id) { return S.wars.filter(function (w) { return w.A.indexOf(id) >= 0 || w.D.indexOf(id) >= 0; }); }
CB.warsOf = warsOf;
function hostile(a, b, armyA, armyB) {
  // a and b are owners of two armies (armyA/armyB optional)
  if (a === b && a !== 'REB') return false;
  if (a === 'REB' || b === 'REB') {
    var ra = armyA && armyA.reb, rb = armyB && armyB.reb;
    if (a === 'REB' && b === 'REB') return false;
    var target = a === 'REB' ? ra : rb, other = a === 'REB' ? b : a;
    return other === target || friendly(other, target) && (other === topLord(target) || subjectsOf(target).indexOf(other) >= 0 || allied(other, target));
  }
  return atWar(a, b);
}
CB.hostile = hostile;

CB.canDeclare = function (a, b) {
  var why = [];
  if (a === b) return { ok: false, why: ['That is you.'] };
  if (!S.N[b] || !S.N[b].alive) return { ok: false, why: ['That nation no longer exists.'] };
  if (atWar(a, b)) return { ok: false, why: ['You are already at war with them.'] };
  if (allied(a, b)) return { ok: false, why: ['You are allies. Break the alliance first.'] };
  if (overlordOf(a)) return { ok: false, why: ['As a vassal, you cannot declare wars.'] };
  if (overlordOf(b) === a) return { ok: false, why: ['They are your vassal.'] };
  var lord = topLord(b); if (lord === a) return { ok: false, why: ['They serve you.'] };
  var cb = hasClaimOn(a, b) ? 'claim' : 'none';
  if (cb === 'none') why.push('No claim: you lose 1 stability and some prestige.');
  if (S.N[a].truce[b] > S.day) why.push('Breaking the truce costs 2 more stability.');
  if (lord !== b) why.push('Their overlord, ' + NS[lord].n + ', will lead their side.');
  return { ok: true, cb: cb, why: why };
};
function hasClaimOn(a, b) {
  var c = S.N[a].claims;
  for (var p in c) { if (c[p] > S.day) { var o = S.pv[p].o; if (o === b || topLord(o) === topLord(b)) return true; } }
  return false;
}
CB.hasClaimOn = hasClaimOn;
function callAccept(ally_, caller, enemyLeader) {
  if (isHuman(ally_)) return true; // player always honors by default (can leave later)
  if (atWar(ally_, enemyLeader) || allied(ally_, enemyLeader) || friendly(ally_, enemyLeader)) return false;
  var o = CB.opinion(ally_, caller);
  var w = S.N[ally_].we;
  var score = o / 3 + 25 - w * 2 - (inWar(ally_) ? 25 : 0) + (strengthOf(caller) > strengthOf(enemyLeader) ? 10 : -5);
  return score > 0;
}
// which of the attacker's allies answer the call. A player may call all allies; a computer nation
// calls at most one computer ally (the keenest one, preferring a neighbor of the enemy), never a player,
// and the allies it does not call stay allied.
function attackCalls(a, dl, D) {
  var r = { join: [], refuse: [], sheltered: [] };
  var list = S.N[a].allies.filter(function (al) { if (D.indexOf(al) >= 0) return false; if (sheltered(al)) { r.sheltered.push(al); return false; } return true; });
  if (isHuman(a)) { list.forEach(function (al) { (callAccept(al, a, dl) ? r.join : r.refuse).push(al); }); return r; }
  var best = null, bv = -1e9;
  list.forEach(function (al) {
    if (isHuman(al) || !callAccept(al, a, dl)) return;
    var v = CB.opinion(al, a) + (bordering(al, dl) ? 40 : 0) + strengthOf(al) * 0.5;
    if (v > bv) { bv = v; best = al; }
  });
  if (best) r.join.push(best);
  return r;
}
function startWar(a, b, cb, quiet) {
  var check = CB.canDeclare(a, b); if (!check.ok) return null;
  var dl = topLord(b);
  if (sheltered(a)) { S.N[a].brokeGrace = 1; CB.msg('We started a war, so our neighbors\' promise of peace is over.', 'bad', null, -1, a); }
  if (cb !== 'claim' && cb !== 'holy') { S.N[a].stab = Math.max(-3, S.N[a].stab - 1); S.N[a].pres -= 10; }
  if (S.N[a].truce[dl] > S.day || S.N[a].truce[b] > S.day) { S.N[a].stab = Math.max(-3, S.N[a].stab - 2); S.N[a].pres -= 15; }
  var w = { id: S.nextId++, la: a, ld: dl, A: [a], D: [dl], bs: 0, start: S.day, cb: cb, name: NS[a].n + ' against ' + NS[dl].n, ws: 0 };
  var addSide = function (side, id) { if (w.A.indexOf(id) < 0 && w.D.indexOf(id) < 0) side.push(id); };
  subjectsOf(a).forEach(function (s) { addSide(w.A, s); });
  subjectsOf(dl).forEach(function (s) { addSide(w.D, s); subjectsOf(s).forEach(function (s2) { addSide(w.D, s2); }); });
  if (b !== dl) addSide(w.D, b);
  var stayedOut = [];
  // defensive allies
  S.N[dl].allies.slice().forEach(function (al) {
    if (w.A.indexOf(al) >= 0 || allied(al, a) || overlordOf(al)) return;
    if (sheltered(al)) { stayedOut.push(al); return; }
    if (isHuman(al) || CB.opinion(al, dl) > -30) { addSide(w.D, al); subjectsOf(al).forEach(function (s) { addSide(w.D, s); }); }
  });
  // coalition against the attacker
  S.coal.forEach(function (c) { if (c.t === a) c.m.forEach(function (m) { if (S.N[m].alive && w.A.indexOf(m) < 0 && !allied(m, a) && !sheltered(m)) addSide(w.D, m); }); });
  // attacker's allies (call to arms)
  var calls = attackCalls(a, dl, w.D);
  stayedOut = stayedOut.concat(calls.sheltered);
  calls.join.forEach(function (al) { addSide(w.A, al); subjectsOf(al).forEach(function (s) { addSide(w.A, s); }); });
  calls.refuse.forEach(function (al) { unally(al, a); addOm(a, al, -30); if (involvesPlayer(a, al)) CB.msg(NS[al].n + ' refused the call to arms. The alliance is broken.', 'bad', al); });
  S.wars.push(w);
  S.N[a].lastWar = S.day;
  stayedOut.forEach(function (h) { CB.msg(NS[a].n + ' declared war on ' + NS[dl].n + '. As a small realm under the peace promise, we stayed out of it. Our alliance still stands.', 'info', a, -1, h); });
  rebuildWarCache();
  w.A.concat(w.D).forEach(function (x) { S.N[x].rm.forEach(function (y) { if (w.A.indexOf(y) >= 0 !== (w.A.indexOf(x) >= 0) && (w.A.indexOf(y) >= 0 || w.D.indexOf(y) >= 0)) {} }); });
  if (!quiet || involvesPlayer(w.A, w.D)) {
    var txt = NS[a].n + ' declared war on ' + NS[dl].n + '.';
    humansOf().forEach(function (pl) {
      if (!S.N[pl] || !S.N[pl].alive) return;
      if (w.D.indexOf(pl) >= 0) CB.msg(txt + ' You must defend!', 'war', a, capitalOf(pl), pl);
      else if (w.A.indexOf(pl) >= 0 && a !== pl) CB.msg(txt + ' You joined as their ally.', 'war', a, -1, pl);
      else if (a === pl) CB.msg('You declared war on ' + NS[dl].n + '. ' + (w.D.length > 1 ? 'Their side: ' + w.D.map(function (x) { return NS[x].n; }).join(', ') + '.' : ''), 'war', dl, -1, pl);
      else if (bordering(pl, a) || bordering(pl, dl) || S.N[pl].allies.indexOf(dl) >= 0) CB.msg(txt, 'info', a, -1, pl);
    });
  }
  if (CB.onWar) CB.onWar(w);
  return w;
}
// who would fight on each side if a declared war on b now (same rules as startWar, changes nothing)
CB.warPreview = function (a, b) {
  var dl = topLord(b), A = [a], D = [dl];
  var add = function (side, id) { if (A.indexOf(id) < 0 && D.indexOf(id) < 0) side.push(id); };
  subjectsOf(a).forEach(function (s) { add(A, s); });
  subjectsOf(dl).forEach(function (s) { add(D, s); subjectsOf(s).forEach(function (s2) { add(D, s2); }); });
  if (b !== dl) add(D, b);
  S.N[dl].allies.forEach(function (al) {
    if (A.indexOf(al) >= 0 || allied(al, a) || overlordOf(al) || sheltered(al)) return;
    if (isHuman(al) || CB.opinion(al, dl) > -30) { add(D, al); subjectsOf(al).forEach(function (s) { add(D, s); }); }
  });
  S.coal.forEach(function (c) { if (c.t === a) c.m.forEach(function (m) { if (S.N[m].alive && A.indexOf(m) < 0 && !allied(m, a) && !sheltered(m)) add(D, m); }); });
  var calls = attackCalls(a, dl, D), refuse = calls.refuse;
  calls.join.forEach(function (al) { add(A, al); subjectsOf(al).forEach(function (s) { add(A, s); }); });
  var men = function (id) { var t = 0; for (var k = 0; k < S.A.length; k++) if (S.A[k].o === id) t += menOf(S.A[k]); return Math.round(t); };
  var row = function (id) { return { id: id, men: men(id), ships: (S.F || []).filter(function (f) { return f.o === id; }).reduce(function (t, f) { return t + f.ships.length; }, 0) }; };
  var sum = function (l) { return l.reduce(function (t, r) { return t + r.men; }, 0); };
  var us = A.map(row), them = D.map(row);
  return { us: us, them: them, usMen: sum(us), themMen: sum(them), refuse: refuse };
};
CB.declareWar = function (a, b, cb) { var c = CB.canDeclare(a, b); if (!c.ok) return null; return startWar(a, b, cb || c.cb); };
CB.startWar = startWar;

function sideOf(w, id) { if (w.A.indexOf(id) >= 0) return 'A'; if (w.D.indexOf(id) >= 0) return 'D'; return null; }
CB.sideOf = sideOf;
function warTotals(w) {
  var devA = 0, devD = 0, occA = 0, occD = 0, capA = 0, capD = 0;
  var inA = {}, inD = {}; w.A.forEach(function (x) { inA[x] = 1; }); w.D.forEach(function (x) { inD[x] = 1; });
  for (var i = 0; i < S.pv.length; i++) {
    var pv = S.pv[i]; if (!pv.o) continue;
    if (inA[pv.o]) { devA += pv.d; if (inD[pv.c] || (pv.c === 'REB' && false)) { occD += pv.d; if (pv.cap && pv.o === w.la) capD = 1; } }
    else if (inD[pv.o]) { devD += pv.d; if (inA[pv.c]) { occA += pv.d; if (pv.cap && pv.o === w.ld) capA = 1; } }
  }
  return { devA: devA, devD: devD, occA: occA, occD: occD, capA: capA, capD: capD };
}
function warScore(w) {
  var t = warTotals(w);
  var s = 100 * t.occA / Math.max(1, t.devD) * 1.2 - 100 * t.occD / Math.max(1, t.devA) * 1.2 + clamp(w.bs, -40, 40) + (t.capA ? 10 : 0) - (t.capD ? 10 : 0);
  return Math.round(clamp(s, -100, 100));
}
CB.warScore = function (w) { return warScore(w); };
CB.updateWarScores = function () { S.wars.forEach(function (w) { w.ws = warScore(w); }); };

// peace: winner side 'A' or 'D' gets terms {provs:[], gold, vassal, white}
CB.peaceCost = function (w, side, terms) {
  var loserLead = side === 'A' ? w.ld : w.la, loserSide = side === 'A' ? w.D : w.A, winSide = side === 'A' ? w.A : w.D;
  var tot = 0; loserSide.forEach(function (x) { tot += devOf(x); }); tot = Math.max(1, tot);
  var cost = 0;
  (terms.provs || []).forEach(function (p) {
    var pv = S.pv[p]; var c = 100 * pv.d / tot * 1.1;
    var occ = winSide.indexOf(pv.c) >= 0;
    var claimed = winSide.some(function (x) { return S.N[x].claims[p] > S.day; });
    if (!occ) c *= 1.6; if (claimed) c *= 0.75; if (pv.cap && pv.o === loserLead) c *= 1.5;
    cost += c;
  });
  if (terms.gold) { var inc = Math.max(1, CB.income(loserLead).net + CB.income(loserLead).exp); cost += terms.gold / (inc * 12) * 30; }
  if (terms.vassal) cost += 60 + devOf(loserLead) / tot * 20;
  return Math.round(Math.min(100, cost));
};
function lastHome(o) { return underdog(o) > 0 && (owned()[o] || []).length <= 3; }
CB.lastHome = lastHome;
CB.peaceValidProvs = function (w, side) {
  var loserSide = side === 'A' ? w.D : w.A, winSide = side === 'A' ? w.A : w.D, r = [];
  for (var i = 0; i < S.pv.length; i++) { var pv = S.pv[i]; if (loserSide.indexOf(pv.o) >= 0 && (winSide.indexOf(pv.c) >= 0 || winSide.some(function (x) { return S.N[x].claims[i] > S.day; }))) { if (pv.cap && lastHome(pv.o)) continue; r.push(i); } }
  return r;
};
CB.aiAcceptPeace = function (w, side, terms) {
  // would the losing side's leader accept?
  var ws = side === 'A' ? w.ws : -w.ws;
  var loser = side === 'A' ? w.ld : w.la;
  var cost = CB.peaceCost(w, side, terms);
  var months = (S.day - w.start) / 30;
  var n = S.N[loser];
  var will = ws + n.we * 1.5 + Math.min(20, months / 3) - 10;
  var t = warTotals(w); var capLost = side === 'A' ? t.capA : t.capD;
  if (capLost) will += 10;
  var myStr = 0, theirStr = 0; (side === 'A' ? w.D : w.A).forEach(function (x) { myStr += strengthOf(x); }); (side === 'A' ? w.A : w.D).forEach(function (x) { theirStr += strengthOf(x); });
  if (myStr > theirStr * 1.3) will -= 15;
  if (terms.white) return { ok: ws >= -5 || will > 5 || months > 36, cost: 0, will: Math.round(will) };
  return { ok: cost <= Math.max(0, ws) + 5 && (cost <= will + 25 || ws >= 90), cost: cost, will: Math.round(will) };
};
CB.makePeace = function (w, side, terms) {
  terms = terms || {};
  var winSide = side === 'A' ? w.A : w.D, loseSide = side === 'A' ? w.D : w.A;
  var winLead = side === 'A' ? w.la : w.ld, loseLead = side === 'A' ? w.ld : w.la;
  var taken = [];
  if (!terms.white) {
    (terms.provs || []).forEach(function (p) {
      var pv = S.pv[p]; var from = pv.o;
      var to = winSide.indexOf(pv.c) >= 0 && pv.c !== 'REB' ? pv.c : winLead;
      if (S.sub[to] && S.sub[to].o === winLead) {} // vassal keeps what it took
      transferProv(p, to);
      taken.push(p);
      // fear: everyone who sees it
      aeFor(to, p, 100 * pv.d / Math.max(1, devOf(from) + pv.d));
    });
    if (terms.gold) { var g = Math.min(terms.gold, Math.max(0, S.N[loseLead].gold + 50)); S.N[loseLead].gold -= g; S.N[winLead].gold += g; }
    if (terms.vassal && S.N[loseLead].alive) { makeSubject(loseLead, winLead); }
    S.N[winLead].pres = Math.min(100, S.N[winLead].pres + 10); S.N[loseLead].pres = Math.max(-100, S.N[loseLead].pres - 10);
    S.N[winLead].warsWon++;
    if (w.holy && w.la === winLead) S.N[winLead].holyWon = 1;
  }
  // truces
  w.A.forEach(function (a) { w.D.forEach(function (d) { S.N[a].truce[d] = S.day + 5 * DPY; S.N[d].truce[a] = S.day + 5 * DPY; }); });
  endWar(w);
  humansOf().forEach(function (pl) {
  if (!S.N[pl] || !S.N[pl].alive) return;
  if (w.A.indexOf(pl) >= 0 || w.D.indexOf(pl) >= 0) {
    var won = winSide.indexOf(pl) >= 0;
    var txt = terms.white ? 'White peace: the war against ' + NS[won ? loseLead : (winSide.indexOf(pl) >= 0 ? loseLead : winLead)].n + ' ended with no changes.'
      : (won ? 'Victory! ' : 'Defeat. ') + NS[winLead].n + ' made peace with ' + NS[loseLead].n + '.' + (taken.length ? ' Provinces handed over: ' + taken.map(function (p) { return P[p].n; }).join(', ') + '.' : '') + (terms.gold ? ' Gold paid: ' + terms.gold + '.' : '') + (terms.vassal ? ' ' + NS[loseLead].n + ' became a vassal.' : '');
    CB.msg(txt, terms.white ? 'info' : won ? 'good' : 'bad', won ? loseLead : winLead, -1, pl);
  } else if (taken.some(function (p) { return bordering(pl, S.pv[p].o); })) {
    CB.msg(NS[winLead].n + ' won a war against ' + NS[loseLead].n + ' and took ' + taken.length + ' province' + (taken.length === 1 ? '' : 's') + '.', 'info', winLead, -1, pl);
  }
  });
};
function endWar(w) {
  S.wars = S.wars.filter(function (x) { return x !== w; });
  rebuildWarCache();
  // occupations revert where sides no longer at war
  S.pv.forEach(function (pv, i) {
    if (pv.c && pv.c !== pv.o && pv.c !== 'REB' && !atWar(pv.c, pv.o)) pv.c = pv.o;
  });
  // armies standing where they may no longer be go home
  S.A.forEach(function (a) { if (a.o !== 'REB' && !canEnter(a.o, a.p)) sendHome(a); });
  S.battles.forEach(function (b) { b.check = 1; });
  Object.keys(S.sieges).forEach(function (p) { var sg = S.sieges[p]; if (sg && sg.o !== 'REB' && !atWar(sg.o, S.pv[p].c)) delete S.sieges[p]; });
  w.A.concat(w.D).forEach(function (x) { if (S.N[x]) S.N[x].lastWar = S.day; });
  if (CB.onWar) CB.onWar(null);
}
CB.leaveWar = function (id, w) {
  // a non-leader leaves the war with a separate white peace
  if (w.la === id || w.ld === id) return false;
  var other = w.A.indexOf(id) >= 0 ? w.D : w.A;
  w.A = w.A.filter(function (x) { return x !== id; }); w.D = w.D.filter(function (x) { return x !== id; });
  other.forEach(function (o) { S.N[id].truce[o] = S.day + 5 * DPY; S.N[o].truce[id] = S.day + 5 * DPY; });
  S.N[id].pres -= 10;
  rebuildWarCache();
  S.pv.forEach(function (pv) { if (pv.c !== pv.o && pv.c !== 'REB' && !atWar(pv.c, pv.o)) pv.c = pv.o; });
  S.A.forEach(function (a) { if (a.o !== 'REB' && !canEnter(a.o, a.p)) sendHome(a); });
  return true;
};
function transferProv(p, to) {
  var pv = S.pv[p]; var from = pv.o;
  var wasCap = pv.cap;
  pv.o = to; pv.c = to; pv.sep = 120; pv.cap = 0; pv.u = 0; CB.ownDirty = true;
  if (S.sieges[p]) delete S.sieges[p];
  S.queue = S.queue.filter(function (q) { return q.p !== p; });
  Object.keys(S.N).forEach(function (id) { delete S.N[id].claims[p]; });
  if (wasCap && from) capitalOf(from);
  if (from && !provsOf(from).length) killNation(from, to);
  if (CB.onMapChange) CB.onMapChange();
}
CB.transferProv = transferProv;
function aeFor(taker, p, size) {
  var tr = S.N[taker].rel;
  NIDS.forEach(function (id) {
    if (id === taker || !S.N[id].alive || friendly(id, taker)) return;
    var d = hav(P[p].lo, P[p].la, P[capitalOf(id)] ? P[capitalOf(id)].lo : 0, P[capitalOf(id)] ? P[capitalOf(id)].la : 0);
    if (d > 1800) return;
    var f = d < 500 ? 1 : d < 1000 ? 0.6 : 0.3;
    if (S.N[id].rel === tr) f *= 1.4;
    if (S.pv[p].o === id) f = 0;
    var v = size * 0.6 * f;
    v *= 1 - underdog(taker) * 0.6;
    if (v > 0.5) S.N[id].ae[taker] = Math.min(150, (S.N[id].ae[taker] || 0) + v);
  });
}
function killNation(id, by) {
  var n = S.N[id]; if (!n.alive) return;
  n.alive = 0;
  S.A = S.A.filter(function (a) { return a.o !== id; });
  n.allies.slice().forEach(function (b) { unally(id, b); });
  delete S.sub[id];
  Object.keys(S.sub).forEach(function (c) { if (S.sub[c].o === id) delete S.sub[c]; });
  S.wars.slice().forEach(function (w) {
    if (w.la === id || w.ld === id) { if (S.wars.indexOf(w) >= 0) endWar(w); }
    else { w.A = w.A.filter(function (x) { return x !== id; }); w.D = w.D.filter(function (x) { return x !== id; }); }
  });
  rebuildWarCache();
  S.queue = S.queue.filter(function (q) { return q.o !== id; });
  humansOf().forEach(function (pl) {
    if (pl === id) { CB.msg('Your realm has fallen. ' + NS[id].n + ' is no more.', 'bad', '', -1, pl); if (CB.onPlayerDead) CB.onPlayerDead(pl); }
    else if (S.N[pl] && S.N[pl].alive && (by === pl || allied(pl, id) || (by && NS[by] && capDist(pl, by) < 1400))) CB.msg(NS[id].n + ' has fallen' + (by && NS[by] ? ' to ' + NS[by].n : '') + '.', 'info', by, -1, pl);
  });
}
CB.killNation = killNation;
function makeSubject(c, o) {
  S.sub[c] = { o: o, since: S.day, annex: 0 };
  S.N[c].allies.slice().forEach(function (b) { unally(c, b); });
  S.wars.slice().forEach(function (w) { if (w.A.indexOf(c) >= 0 || w.D.indexOf(c) >= 0) { if (w.la !== c && w.ld !== c) { w.A = w.A.filter(function (x) { return x !== c; }); w.D = w.D.filter(function (x) { return x !== c; }); } } });
  rebuildWarCache();
}
CB.makeSubject = makeSubject;
CB.release = function (c) { delete S.sub[c]; };

// ---------------- movement and access ----------------
function canEnter(o, p) {
  if (P[p].x) return false;
  var pv = S.pv[p];
  if (!pv.o) return true;
  if (o === 'REB') return true;
  if (pv.o === o || friendly(o, pv.o)) return true;
  if (atWar(o, pv.o)) return true;
  if (pv.c && pv.c !== pv.o && (pv.c === o || friendly(o, pv.c) || atWar(o, pv.c))) return true;
  return false;
}
CB.canEnter = canEnter;
function edgeOk(o, e) {
  if (o === 'REB') return e.k === 'l';
  var d = S.N[o].tech[1];
  if (e.k === 'e') return d >= 3;
  if (e.k === 'o') return d >= 7;
  return true;
}
CB.edgeOk = edgeOk;
// binary heap dijkstra
function Heap() { this.a = []; }
Heap.prototype.push = function (c, v) { var a = this.a; a.push([c, v]); var i = a.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; var t = a[p]; a[p] = a[i]; a[i] = t; i = p; } };
Heap.prototype.pop = function () { var a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; var t = a[m]; a[m] = a[i]; a[i] = t; i = m; } } return top; };
var DIST = null, PREV = null, STAMP = null, stampN = 0;
function search(o, from, goal, maxDays, speed) {
  var n = P.length;
  if (!DIST) { DIST = new Float64Array(n); PREV = new Int32Array(n); STAMP = new Int32Array(n); }
  stampN++;
  var h = new Heap(); DIST[from] = 0; PREV[from] = -1; STAMP[from] = stampN; h.push(0, from);
  speed = speed || 1;
  while (h.a.length) {
    var top = h.pop(), c = top[0], u = top[1];
    if (c > DIST[u]) continue;
    if (u !== from && goal(u, c)) { var path = []; var x = u; while (x !== from) { path.push(x); x = PREV[x]; } path.reverse(); return { path: path, days: c, to: u }; }
    if (c > maxDays) break;
    var nb = P[u].nb;
    for (var k = 0; k < nb.length; k++) {
      var e = nb[k], v = e.to;
      if (!edgeOk(o, e)) continue;
      if (e.k !== 'l' && CB.seaLane && !CB.seaLane(o, u, v)) continue;
      if (!canEnter(o, v)) continue;
      var nc = c + e.days / speed;
      if (STAMP[v] !== stampN || nc < DIST[v]) { STAMP[v] = stampN; DIST[v] = nc; PREV[v] = u; h.push(nc, v); }
    }
  }
  return null;
}
CB.search = search;
CB.pathTo = function (a, to) {
  if (a.p === to) return { path: [], days: 0 };
  if (!canEnter(a.o, to)) return null;
  return search(a.o, a.p, function (u) { return u === to; }, 400, armySpeed(a));
};
function armySpeed(a) { var cav = a.regs.length && a.regs.every(function (r) { return r.t === 'c'; }); var art = a.regs.some(function (r) { return r.t === 'a'; }); return cav ? 1.25 : art ? 0.92 : 1; }
CB.armySpeed = armySpeed;
CB.moveArmy = function (a, to) {
  if (a.ret || inBattle(a)) return false;
  var r = CB.pathTo(a, to); if (!r) return false;
  if (a.path.length && a.prog > 0 && r.path[0] !== a.path[0]) { a.prog = 0; }
  a.path = r.path; if (!a.path.length) { a.prog = 0; } else if (a.prog === 0) a.ed = edgeDays(a, a.p, a.path[0]);
  return true;
};
function edgeDays(a, u, v) { var nb = P[u].nb; for (var k = 0; k < nb.length; k++) if (nb[k].to === v) return Math.max(1, Math.round(nb[k].days / armySpeed(a))); return 10; }
CB.edgeDays = edgeDays;
function sendHome(a) {
  var r = search(a.o, a.p, function (u) { var pv = S.pv[u]; return pv.o === a.o && pv.c === a.o; }, 600, 1);
  if (r) { a.path = r.path; a.prog = 0; a.ed = r.path.length ? edgeDays(a, a.p, r.path[0]) : 0; }
  else { var c = capitalOf(a.o); if (c >= 0) { a.p = c; a.path = []; a.prog = 0; } else S.A = S.A.filter(function (x) { return x !== a; }); }
}
CB.sendHome = sendHome;
function inBattle(a) { return S.battles.some(function (b) { return b.s[0].indexOf(a.id) >= 0 || b.s[1].indexOf(a.id) >= 0; }); }
CB.inBattle = inBattle;
function armyById(id) { for (var k = 0; k < S.A.length; k++) if (S.A[k].id === id) return S.A[k]; return null; }
CB.armyById = armyById;
CB.armiesAt = function (p) { return S.A.filter(function (a) { return a.p === p; }); };

function tickMovement() {
  for (var k = 0; k < S.A.length; k++) {
    var a = S.A[k];
    if (!a.path.length) continue;
    if (inBattle(a)) continue;
    if (!a.ed) a.ed = edgeDays(a, a.p, a.path[0]);
    a.prog++;
    if (a.prog >= a.ed) {
      var nx = a.path[0];
      if (!canEnter(a.o, nx) || !P[a.p].nb.some(function (e) { return e.to === nx && edgeOk(a.o, e) && (e.k === 'l' || !CB.seaLane || CB.seaLane(a.o, a.p, nx)); })) { if (isHuman(a.o) && P[a.p].nb.some(function (e) { return e.to === nx && e.k !== 'l'; })) CB.msg('An enemy fleet blocks the sea crossing from ' + P[a.p].n + '. Our army stopped.', 'bad', '', a.p, a.o); a.path = []; a.prog = 0; a.ed = 0; continue; }
      a.p = nx; a.path.shift(); a.prog = 0;
      a.ed = a.path.length ? edgeDays(a, a.p, a.path[0]) : 0;
      if (!a.path.length && a.ret) a.ret = 0;
      if (!a.ret) arrive(a);
    }
  }
}
function arrive(a) {
  // check for hostile armies here
  var here = S.A.filter(function (b) { return b !== a && b.p === a.p && !b.ret && hostile(a.o, b.o, a, b); });
  if (here.length) { a.path = []; a.prog = 0; a.ed = 0; joinOrStartBattle(a, here); }
}

// ---------------- battles ----------------
function joinOrStartBattle(a, foes) {
  var b = S.battles.find(function (x) { return x.p === a.p; });
  if (b) {
    // join the side that is hostile to a's foes
    var s0 = b.s[0].map(armyById).filter(Boolean), s1 = b.s[1].map(armyById).filter(Boolean);
    var vs0 = s0.some(function (x) { return hostile(a.o, x.o, a, x); }), vs1 = s1.some(function (x) { return hostile(a.o, x.o, a, x); });
    if (vs0 && !vs1) { b.s[1].push(a.id); return; }
    if (vs1 && !vs0) { b.s[0].push(a.id); return; }
    return;
  }
  var defs = S.A.filter(function (x) { return x.p === a.p && x !== a && !x.ret && foes.some(function (f) { return f === x || (!hostile(f.o, x.o, f, x) && !hostile(a.o, x.o, a, x) ? false : !hostile(f.o, x.o, f, x)); }); });
  defs = foes.slice();
  // friendly armies of the attacker in the province join too
  var atts = S.A.filter(function (x) { return x.p === a.p && !x.ret && defs.indexOf(x) < 0 && foes.every(function (f) { return hostile(x.o, f.o, x, f); }); });
  if (atts.indexOf(a) < 0) atts.push(a);
  atts.forEach(function (x) { x.path = []; x.prog = 0; });
  defs.forEach(function (x) { x.path = []; x.prog = 0; });
  var bt = { id: S.nextId++, p: a.p, s: [atts.map(function (x) { return x.id; }), defs.map(function (x) { return x.id; })], day: 0, roll: [5, 5], loss: [0, 0], men0: [0, 0] };
  bt.men0[0] = atts.reduce(function (t, x) { return t + menOf(x); }, 0);
  bt.men0[1] = defs.reduce(function (t, x) { return t + menOf(x); }, 0);
  S.battles.push(bt);
  var owners = atts.concat(defs).map(function (x) { return x.o; });
  if (owners.some(isHuman)) { if (CB.onBattle) CB.onBattle(bt, owners); }
}
function fire(t, tech) { if (t === 'i') return 0.32 + tech * 0.05; if (t === 'c') return 0.1 + tech * 0.02; return 0.9 + tech * 0.1; }
function shock(t, tech) { if (t === 'i') return 0.4 + tech * 0.035; if (t === 'c') return 0.95 + tech * 0.07; return 0.1; }
CB.unitPower = function (t, tech) { return { f: fire(t, tech), s: shock(t, tech) }; };
function sideInfo(ids) {
  var arms = ids.map(armyById).filter(function (x) { return x && x.regs.length; });
  var regs = []; var o = arms.length ? arms[0].o : 'REB'; var gen = 0; var tech = 0, tg = 1;
  arms.forEach(function (a) { a.regs.forEach(function (r) { regs.push({ r: r, a: a }); }); gen = Math.max(gen, a.gen + (a.ldr && CB.ldrBonus ? CB.ldrBonus(a) : 0)); });
  if (o !== 'REB' && S.N[o]) { tech = S.N[o].tech[2]; tg = TG[NS[o].t].f; } else tech = Math.max(0, Math.floor(CB.year() - START_Y) / 25);
  return { arms: arms, regs: regs, o: o, gen: gen, tech: tech, tg: tg };
}
function tickBattles() {
  for (var bi = S.battles.length - 1; bi >= 0; bi--) {
    var b = S.battles[bi];
    var sides = [sideInfo(b.s[0]), sideInfo(b.s[1])];
    if (!sides[0].regs.length || !sides[1].regs.length || b.check) {
      if (b.check) { b.check = 0; var still = sides[0].arms.some(function (x) { return sides[1].arms.some(function (y) { return hostile(x.o, y.o, x, y); }); }); if (!still) { S.battles.splice(bi, 1); continue; } }
      if (!sides[0].regs.length || !sides[1].regs.length) { endBattle(b, sides[0].regs.length ? 0 : 1, sides); continue; }
    }
    var ter = TER[P[b.p].t];
    if (b.day % 3 === 0) {
      for (var s = 0; s < 2; s++) b.roll[s] = rnd(10) + sides[s].gen - (s === 0 ? ter.pen : 0) + (s === 1 ? Math.max(0, sides[1].gen - sides[0].gen) * 0 : 0);
    }
    var phase = Math.floor(b.day / 3) % 2; // 0 volley, 1 charge
    b.phase = phase;
    var dmg = [0, 0], fronts = [];
    for (s = 0; s < 2; s++) {
      var w = ter.w + Math.floor(sides[s].tech / 2) * 2;
      var front = sides[s].regs.filter(function (x) { return x.r.t !== 'a' && x.r.s > 0; }).sort(function (x, y) { return (x.r.t === 'i' ? 0 : 1) - (y.r.t === 'i' ? 0 : 1); });
      var cavCount = front.filter(function (x) { return x.r.t === 'c'; }).length;
      front = front.slice(0, w);
      var back = sides[s].regs.filter(function (x) { return x.r.t === 'a' && x.r.s > 0; }).slice(0, w);
      if (!front.length) front = back.splice(0, w);
      fronts.push(front);
      var tech = sides[s].tech;
      var total = 0;
      front.forEach(function (x) { var st = phase === 0 ? fire(x.r.t, tech) : shock(x.r.t, tech); total += st * x.r.s / 1000 * (0.4 + 0.6 * Math.max(0, x.r.m) / 2.5); });
      if (phase === 0) back.forEach(function (x) { total += fire('a', tech) * 0.5 * x.r.s / 1000; });
      if (phase === 1 && cavCount > 0) total *= 1 + Math.min(0.25, cavCount / Math.max(1, front.length) * 0.3);
      dmg[s] = total * (5 + b.roll[s]) * 11 * sides[s].tg;
    }
    var broken = [false, false];
    for (s = 0; s < 2; s++) {
      var foeFront = fronts[1 - s]; if (!foeFront.length) continue;
      var share = dmg[s] / foeFront.length;
      foeFront.forEach(function (x) {
        var c = Math.min(x.r.s, share);
        x.r.s -= c; b.loss[1 - s] += c;
        x.r.m -= c / 1000 * 2.4 + 0.02;
      });
      sides[1 - s].regs.forEach(function (x) { if (foeFront.indexOf(x) < 0) x.r.m -= 0.01; });
    }
    for (s = 0; s < 2; s++) {
      var alive = sides[s].regs.filter(function (x) { return x.r.s > 30; });
      var mm = 0, mx = 0; alive.forEach(function (x) { mm += Math.max(0, x.r.m); mx += 2.5; });
      if (!alive.length || mm / Math.max(1, mx) < 0.04 || fronts[s].every(function (x) { return x.r.m <= 0 || x.r.s <= 30; })) broken[s] = true;
    }
    b.day++;
    // drop dead regiments
    sides.forEach(function (sd) { sd.arms.forEach(function (a) { a.regs = a.regs.filter(function (r) { return r.s > 30; }); }); });
    if (broken[0] || broken[1]) {
      var winner;
      if (broken[0] && broken[1]) { var r0 = 0, r1 = 0; sides[0].regs.forEach(function (x) { r0 += Math.max(0, x.r.m); }); sides[1].regs.forEach(function (x) { r1 += Math.max(0, x.r.m); }); winner = r0 >= r1 ? 0 : 1; }
      else winner = broken[0] ? 1 : 0;
      endBattle(b, winner, sides);
    } else if (b.day > 60) endBattle(b, b.loss[0] <= b.loss[1] ? 0 : 1, sides);
  }
}
function endBattle(b, win, sides) {
  S.battles = S.battles.filter(function (x) { return x !== b; });
  var lose = 1 - win;
  var W_ = sides[win], L = sides[lose];
  // pursuit
  var wCav = W_.regs.filter(function (x) { return x.r.t === 'c'; }).length, lCav = L.regs.filter(function (x) { return x.r.t === 'c'; }).length;
  var extra = (b.day < 12 ? 0.12 : 0.05) + (wCav > lCav ? 0.05 : 0);
  L.arms.forEach(function (a) { a.regs.forEach(function (r) { var c = r.s * extra; r.s -= c; b.loss[lose] += c; r.m = Math.max(0, r.m); }); a.regs = a.regs.filter(function (r) { return r.s > 60; }); });
  var lossW = Math.round(b.loss[win]), lossL = Math.round(b.loss[lose]);
  // war score and prestige
  var wo = W_.o, lo = L.o;
  if (wo !== 'REB' && lo !== 'REB') {
    var w = warOf(wo, lo);
    if (w) {
      var val = clamp(1 + lossL / 1200 + (lossL > lossW * 2 ? 2 : 0), 1, 12);
      var sideW = sideOf(w, wo);
      w.bs += sideW === 'A' ? val : -val;
    }
    S.N[wo].pres = Math.min(100, S.N[wo].pres + Math.min(4, 0.5 + lossL / 3000));
    S.N[lo].pres = Math.max(-100, S.N[lo].pres - Math.min(4, 0.5 + lossL / 3000));
  }
  if (lo !== 'REB') S.N[lo].we = Math.min(20, S.N[lo].we + lossL / Math.max(5000, mpMax(lo)) * 3);
  if (wo !== 'REB') S.N[wo].we = Math.min(20, S.N[wo].we + lossW / Math.max(5000, mpMax(wo)) * 2);
  // losers retreat
  L.arms.forEach(function (a) {
    if (!a.regs.length) { S.A = S.A.filter(function (x) { return x !== a; }); return; }
    retreat(a);
  });
  W_.arms.forEach(function (a) { if (!a.regs.length) S.A = S.A.filter(function (x) { return x !== a; }); });
  var res = { p: b.p, win: wo, lose: lo, lossW: lossW, lossL: lossL, days: b.day, menW: b.men0[win], menL: b.men0[lose] };
  S.lastBattle = res;
  humansOf().forEach(function (pl) {
    if (!(wo === pl || lo === pl || W_.arms.concat(L.arms).some(function (a) { return a.o === pl; }))) return;
    var pw = W_.arms.some(function (a) { return a.o === pl; });
    CB.msg((pw ? 'Victory at ' : 'Defeat at ') + P[b.p].n + '! ' + (pw ? 'We lost ' + fmtMen(lossW) + ', the enemy lost ' + fmtMen(lossL) + '.' : 'We lost ' + fmtMen(lossL) + ', the enemy lost ' + fmtMen(lossW) + '. Our army is retreating.'), pw ? 'good' : 'bad', pw ? lo : wo, b.p, pl);
    if (CB.onBattleEnd) CB.onBattleEnd(res, pw, pl);
  });
  // remaining winners may now siege / keep fighting others
  W_.arms.forEach(function (a) { arrive(a); });
}
function fmtMen(n) { return n >= 1000 ? (Math.round(n / 100) / 10) + 'k men' : Math.round(n) + ' men'; }
CB.fmtMen = fmtMen;
function retreat(a) {
  a.ret = 1; a.path = []; a.prog = 0;
  var o = a.o;
  var safe = function (u) {
    var pv = S.pv[u];
    var mine = o === 'REB' ? (!pv.o || pv.c === 'REB') : (pv.o === o || friendly(o, pv.o)) && (pv.c === pv.o || pv.c === o);
    if (!mine) return false;
    return !S.A.some(function (x) { return x.p === u && hostile(o, x.o, a, x); });
  };
  var r = search(o, a.p, function (u) { return safe(u); }, 120, 1);
  if (!r) r = search(o, a.p, function (u) { return !S.A.some(function (x) { return x.p === u && hostile(o, x.o, a, x); }); }, 60, 1);
  if (!r || !r.path.length) { S.A = S.A.filter(function (x) { return x !== a; }); if (isHuman(o)) CB.msg('An army had nowhere to retreat and was destroyed.', 'bad', '', -1, o); return; }
  a.path = r.path; a.ed = edgeDays(a, a.p, a.path[0]);
}

// ---------------- sieges ----------------
function fortLevel(i) { var pv = S.pv[i]; return Math.min(4, (pv.cap ? 1 : 0) + ((pv.b & 4) ? 2 : 0) + (pv.d >= 14 ? 1 : 0) + (pv.cap && pv.o && underdog(pv.o) > 0.3 ? 1 : 0)); }
CB.fortLevel = fortLevel;
function rebelHeld(id) { var l = owned()[id] || [], r = []; for (var k = 0; k < l.length; k++) if (S.pv[l[k]].c === 'REB') r.push(l[k]); return r; }
CB.rebelHeld = rebelHeld;
// rebels hold walls badly: with no rebel army left inside, a rebel-held province falls after a short siege
function rebelGarrison(i) { return S.A.some(function (x) { return x.o === 'REB' && x.p === i; }); }
function hostileToProvince(a, i) {
  var pv = S.pv[i];
  if (!pv.o) return false;
  if (a.o === 'REB') return pv.o === a.reb && pv.c !== 'REB';
  if (pv.c === 'REB') return pv.o === a.o || friendly(a.o, pv.o);
  return atWar(a.o, pv.c);
}
CB.hostileToProvince = hostileToProvince;
function tickSieges() {
  var byProv = {};
  for (var k = 0; k < S.A.length; k++) { var a = S.A[k]; if (a.path.length || a.ret) continue; (byProv[a.p] = byProv[a.p] || []).push(a); }
  // remove sieges with no besiegers
  Object.keys(S.sieges).forEach(function (p) { var l = byProv[p]; if (!l || !l.some(function (a) { return hostileToProvince(a, +p); })) delete S.sieges[p]; });
  for (var p in byProv) {
    p = +p;
    var list = byProv[p];
    var bes = list.filter(function (a) { return hostileToProvince(a, p) && !inBattle(a); });
    if (!bes.length) continue;
    // defenders present (not in battle) stop the siege
    if (S.A.some(function (x) { return x.p === p && !x.ret && bes.some(function (b) { return hostile(b.o, x.o, b, x); }); })) continue;
    var sg = S.sieges[p];
    var lead = bes[0];
    if (!sg) sg = S.sieges[p] = { o: lead.o, reb: lead.reb || '', days: 0, bonus: 0, prog: 0 };
    sg.days++;
    var fl = fortLevel(p);
    if (S.pv[p].c === 'REB' && !rebelGarrison(p)) fl = 0;
    var regs = 0, art = 0; bes.forEach(function (a) { regs += a.regs.length; art += a.regs.filter(function (r) { return r.t === 'a'; }).length; });
    var done = false;
    if (fl === 0) { sg.prog = Math.min(100, sg.days / 20 * 100); if (sg.days >= 20) done = true; }
    else {
      var need = 30 + fl * 6;
      sg.prog = Math.min(99, (sg.bonus / 12) * 100 + (sg.days % need) / need * 8);
      if (sg.days % need === 0) {
        var roll = 1 + rnd(14) + sg.bonus + Math.min(3, Math.floor(art / Math.max(1, fl))) + (regs >= fl * 3 ? 1 : -2) + Math.floor(lead.gen / 2) - fl + (CB.blockaded && CB.blockaded(p) ? 2 : 0);
        if (roll >= 13) done = true; else if (roll >= 4) sg.bonus = Math.min(12, sg.bonus + 1);
      }
    }
    if (done) occupy(p, lead);
  }
}
function occupy(p, a) {
  var pv = S.pv[p];
  delete S.sieges[p];
  var prev = pv.c;
  if (a.o === 'REB') { pv.c = 'REB'; pv.rebOf = a.reb; }
  else if (pv.c === 'REB') { pv.c = pv.o; }
  else {
    var w = warOf(a.o, pv.c);
    // return to owner if the occupier is on the owner's side
    if (pv.o !== pv.c && w && sideOf(w, a.o) === sideOf(w, pv.o)) pv.c = pv.o;
    else if (pv.o === a.o) pv.c = a.o;
    else pv.c = a.o;
  }
  humansOf().forEach(function (pl) {
    if (!(pv.o === pl || a.o === pl || prev === pl)) return;
    if (a.o === pl) CB.msg(prev === 'REB' && pv.o === pl ? 'We won ' + P[p].n + ' back from the rebels.' : pv.c === pl ? 'We captured ' + P[p].n + '.' : 'We freed ' + P[p].n + '.', 'good', pv.o, p, pl);
    else if (pv.c === 'REB') CB.msg('Rebels took ' + P[p].n + '! Move an army there to win it back.', 'bad', '', p, pl);
    else if (prev === pl) CB.msg('The enemy captured ' + P[p].n + '!', 'bad', a.o, p, pl);
  });
  if (CB.onMapChange) CB.onMapChange();
}

// ---------------- recruiting ----------------
CB.canRecruit = function (id, p, t) {
  var pv = S.pv[p], n = S.N[id];
  if (pv.o !== id || pv.c !== id) return { ok: false, why: 'Only in your own provinces that are not occupied.' };
  if (t === 'a' && n.tech[2] < 3) return { ok: false, why: 'Cannons need Warfare level 3.' };
  if (t === 'c' && NS[id].t === 'n') return { ok: false, why: 'Your people have no horses yet.' };
  if (S.sieges[p]) return { ok: false, why: 'The province is under siege.' };
  if (n.gold < UNIT[t].cost) return { ok: false, why: 'Not enough gold (' + UNIT[t].cost + ' needed).' };
  if (n.mp < 1000) return { ok: false, why: 'Not enough manpower (1,000 men needed).' };
  return { ok: true };
};
CB.recruit = function (id, p, t) {
  var c = CB.canRecruit(id, p, t); if (!c.ok) return c;
  var n = S.N[id]; n.gold -= UNIT[t].cost; n.mp -= 1000;
  S.queue.push({ p: p, o: id, t: t, done: S.day + 30 });
  return { ok: true };
};
// recruit up to n regiments at once; stops at the first thing that runs out
CB.recruitMany = function (id, p, t, n) {
  var k = 0, why = '';
  for (; k < n; k++) { var r = CB.recruit(id, p, t); if (!r.ok) { why = r.why; break; } }
  return { ok: k > 0, n: k, why: why };
};
// the best place to recruit: the capital if it can, else the richest free province
CB.recruitSpot = function (id) {
  var c = CB.capitalOf(id); if (c >= 0 && S.pv[c].o === id && S.pv[c].c === id && !S.sieges[c]) return c;
  var best = -1, bd = -1; for (var i = 0; i < S.pv.length; i++) { var pv = S.pv[i]; if (pv.o === id && pv.c === id && !S.sieges[i] && pv.d > bd) { bd = pv.d; best = i; } }
  return best;
};
function tickQueue() {
  for (var k = S.queue.length - 1; k >= 0; k--) {
    var q = S.queue[k]; if (q.done > S.day) continue;
    S.queue.splice(k, 1);
    var pv = S.pv[q.p]; if (pv.o !== q.o || !S.N[q.o].alive) continue;
    var here = S.A.find(function (a) { return a.o === q.o && a.p === q.p && !a.path.length && !inBattle(a) && !a.ret; });
    var reg = newReg(q.t, q.o);
    if (here) here.regs.push(reg); else { var a = spawnArmy(q.o, q.p, [reg]); arrive(a); }
  }
}

// ---------------- economy ----------------
// income is worked out once a day while the clock runs
var incC = {}, incD = -1;
CB.income = function (id) {
  if (CB.inTick) { if (incD !== S.day) { incC = {}; incD = S.day; } if (incC[id]) return incC[id]; return (incC[id] = income0(id)); }
  return income0(id);
};
function income0(id) {
  var n = S.N[id], tax = 0, trade = 0, forts = 0, ol = owned()[id] || [];
  for (var oi = 0; oi < ol.length; oi++) {
    var i = ol[oi], pv = S.pv[i];
    if (pv.b & 4) forts++;
    if (pv.c !== id) continue;
    var m = ((pv.b & 1) ? 1.5 : 1) * (pv.sep > 0 ? 0.5 : 1) * (1 - Math.min(0.5, Math.max(0, pv.u) * 0.05));
    tax += pv.d * 0.1 * m;
    if (P[i].co && !(CB.blockaded && CB.blockaded(i))) trade += pv.d * 0.035 * ((pv.b & 8) ? 2 : 1) * (1 + n.tech[1] * 0.04);
  }
  var mult = 1 + n.tech[0] * 0.03 + n.stab * 0.05 + (NS[id].g === 'r' ? 0.1 : 0) + (hasT(id, 'mer') ? 0.1 : 0) - (hasT(id, 'spd') ? 0.1 : 0);
  var trib = 0; subjectsOf(id).forEach(function (c) { trib += Math.max(0, CB.incomeGross(c) * 0.2); });
  var ex = CB.incomeExtra ? CB.incomeExtra(id) : { routes: 0, fleet: 0 };
  var help = underdog(id) * 4;
  var gross = (tax + trade + ex.routes) * mult + 1 + help;
  var army = 0, regs = 0, merc = 0;
  S.A.forEach(function (a) { if (a.o !== id) return; a.regs.forEach(function (r) { if (r.mer) merc += UNIT[r.t].up * 2.5; else army += UNIT[r.t].up; regs++; }); });
  var fl = forceLimit(id); if (regs > fl) army *= 1 + (regs - fl) / Math.max(1, fl) * 1.5;
  if (!inWar(id)) army *= 0.85;
  if (!inWar(id)) merc *= 0.85;
  var exp = army + merc + ex.fleet + forts * 0.5 + n.loans * 0.4 + n.cols.length * 0.5;
  var out = overlordOf(id) ? gross * 0.2 : 0;
  return { help: help, tax: tax * mult, trade: trade * mult, routes: ex.routes * mult, merc: merc, fleet: ex.fleet, trib: trib, gross: gross + trib, army: army, forts: forts * 0.5, loans: n.loans * 0.4, cols: n.cols.length * 0.5, out: out, exp: exp + out, net: gross + trib - exp - out };
}
CB.incomeGross = function (id) {
  var n = S.N[id], t = 0;
  var ol = owned()[id] || []; for (var oi = 0; oi < ol.length; oi++) { var i = ol[oi], pv = S.pv[i]; if (pv.c !== id) continue; t += pv.d * 0.1 * ((pv.b & 1) ? 1.5 : 1) * (pv.sep > 0 ? 0.5 : 1) + (P[i].co ? pv.d * 0.035 : 0); }
  return t * (1 + n.tech[0] * 0.03) + 1;
};
// research gets dearer the further a nation is ahead of its time, and cheaper when it is behind
var ERA = [[1300, 1], [1400, 2.5], [1453, 3.5], [1500, 6], [1600, 11], [1700, 16], [1800, 22], [1910, 30]];
function eraLevel(y) { if (y <= ERA[0][0]) return ERA[0][1]; for (var k = 1; k < ERA.length; k++) if (y <= ERA[k][0]) { var a = ERA[k - 1], b = ERA[k]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return ERA[ERA.length - 1][1] + (y - 1910) / 15; }
CB.eraLevel = eraLevel;
CB.techCost = function (id, f) { var lvl = S.N[id].tech[f]; var era = Math.max(0.4, Math.min(20, Math.pow(2, 1.2 * (lvl - eraLevel(CB.year()))))); return Math.round((70 + lvl * 32) * TG[NS[id].t].k * era); };
CB.researchRate = function (id, f) { var n = S.N[id]; var r = 1.6 + [n.ruler.a, n.ruler.d, n.ruler.m][f] * 0.55 + Math.min(4, devOf(id) / 160); if (n.focus === f) r *= 1.5; if (n.stab < 0) r *= 0.85; if (hasT(id, 'sch')) r *= 1.15; if (hasT(id, 'laz')) r *= 0.85; r *= 1 + underdog(id) * 0.5; return r; };
CB.eduCost = function (id) { return Math.round(40 + devOf(id) * 0.6); };
CB.canEducate = function (id) {
  var n = S.N[id]; if (!n.heir) return { ok: false, why: 'We have no heir yet.' };
  if (n.heir.edu && n.heir.edu > S.day) return { ok: false, why: 'The tutors need time. Try again in ' + Math.ceil((n.heir.edu - S.day) / 30) + ' months.' };
  if (n.gold < CB.eduCost(id)) return { ok: false, why: 'Costs ' + CB.eduCost(id) + ' gold.' };
  return { ok: true };
};
// tutors: may drop a bad trait, add a good one or raise a skill
CB.educateHeir = function (id) {
  var c = CB.canEducate(id); if (!c.ok) return c;
  var n = S.N[id], h = n.heir; n.gold -= CB.eduCost(id); h.edu = S.day + 3 * 365;
  var bad = h.tr.filter(function (t) { return BADT.indexOf(t) >= 0; }), roll = Math.random(), txt;
  if (bad.length && roll < 0.5) { var t = pick(bad); h.tr.splice(h.tr.indexOf(t), 1); txt = h.n + ' is no longer ' + TRAITS[t].n.toLowerCase() + '.'; }
  else if (roll < 0.75 && h.tr.length < 3) { var g = GOODT.filter(function (x) { return h.tr.indexOf(x) < 0; }); var t2 = pick(g); h.tr.push(t2); txt = h.n + ' learned to be ' + TRAITS[t2].n.toLowerCase() + '.'; }
  else if (roll < 0.92) { var k = pick(['a', 'd', 'm']); if (h[k] < 6) h[k]++; txt = h.n + ' grew more skilled.'; }
  else txt = 'The tutors did their best, but ' + h.n + ' learned nothing.';
  return { ok: true, txt: txt };
};
CB.stabCost = function (id) { var n = S.N[id]; return Math.round((40 + Math.sqrt(devOf(id)) * 6) * (n.stab + 4) / 4 * (1 - n.tech[0] * 0.02) * (hasT(id, 'fol') ? 1.25 : 1)); };
CB.investCost = function (p) { return Math.round((25 + S.pv[p].d * 9) * (hasT(S.pv[p].o, 'bld') ? 0.8 : 1)); };
CB.buildCost = function (p, k) { var b = BLD.find(function (x) { return x.k === k; }); return Math.round(b.cost * (1 + S.pv[p].d / 40) * (hasT(S.pv[p].o, 'bld') ? 0.8 : 1)); };
CB.canBuild = function (id, p, k) {
  var pv = S.pv[p], b = BLD.find(function (x) { return x.k === k; }), n = S.N[id];
  if (pv.o !== id || pv.c !== id) return { ok: false, why: 'Not in your control.' };
  if (pv.b & bitOf(k)) return { ok: false, why: 'Already built.' };
  if (b.co && !P[p].co) return { ok: false, why: 'Needs a coast.' };
  if (n.tech[0] < b.tech[0] || n.tech[2] < b.tech[1]) return { ok: false, why: 'Needs Statecraft ' + b.tech[0] + (b.tech[1] ? ' and Warfare ' + b.tech[1] : '') + '.' };
  var c = CB.buildCost(p, k); if (n.gold < c) return { ok: false, why: 'Costs ' + c + ' gold.' };
  return { ok: true, cost: c };
};
CB.build = function (id, p, k) { var c = CB.canBuild(id, p, k); if (!c.ok) return c; S.N[id].gold -= c.cost; S.pv[p].b |= bitOf(k); return { ok: true }; };
CB.invest = function (id, p) { var pv = S.pv[p], c = CB.investCost(p); if (pv.o !== id || pv.c !== id) return { ok: false, why: 'Not yours.' }; if (pv.d >= 30) return { ok: false, why: 'Already as rich as it can be.' }; if (S.N[id].gold < c) return { ok: false, why: 'Costs ' + c + ' gold.' }; S.N[id].gold -= c; pv.d++; return { ok: true }; };
CB.raiseStab = function (id) { var n = S.N[id], c = CB.stabCost(id); if (n.stab >= 3) return { ok: false, why: 'Stability is already at its best.' }; if (n.gold < c) return { ok: false, why: 'Costs ' + c + ' gold.' }; n.gold -= c; n.stab++; return { ok: true }; };
CB.takeLoan = function (id) { var n = S.N[id]; if (n.loans >= 8) return { ok: false, why: 'No banker will lend more.' }; n.loans++; n.gold += 100; return { ok: true }; };
CB.repayLoan = function (id) { var n = S.N[id]; if (!n.loans) return { ok: false }; if (n.gold < 100) return { ok: false, why: 'You need 100 gold.' }; n.loans--; n.gold -= 100; return { ok: true }; };

// ---------------- colonies ----------------
CB.canColonize = function (id, p) {
  var pv = S.pv[p], n = S.N[id];
  if (pv.o || P[p].x) return { ok: false, why: 'Not empty land.' };
  if (pv.colBy) return { ok: false, why: (pv.colBy === id ? 'You are already settling here.' : NS[pv.colBy].n + ' is settling here.') };
  var max = 1 + (n.tech[1] >= 4 ? 1 : 0) + (n.tech[1] >= 8 ? 1 : 0) + (n.tech[1] >= 12 ? 1 : 0);
  if (n.cols.length >= max) return { ok: false, why: 'All your settlers are busy (' + max + ' at a time).' };
  var reach = P[p].nb.some(function (e) { var o = S.pv[e.to]; return (o.o === id) && (e.k === 'l' || e.k === 's' || (e.k === 'e' && n.tech[1] >= 3)); });
  if (!reach && P[p].co && n.tech[1] >= 7) reach = provsOf(id).some(function (i) { return P[i].co; });
  if (!reach && P[p].co && n.tech[1] >= 3) reach = P[p].nb.some(function (e) { return e.k !== 'l' && (S.pv[e.to].o === id); });
  if (!reach) return { ok: false, why: n.tech[1] < 7 ? 'Too far. Settle next to your land, or reach Seafaring 7 for far coasts.' : 'Too far from your coasts.' };
  if (n.gold < 40) return { ok: false, why: 'Settlers cost 40 gold.' };
  return { ok: true };
};
CB.colonize = function (id, p) { var c = CB.canColonize(id, p); if (!c.ok) return c; S.N[id].gold -= 40; S.pv[p].colBy = id; S.pv[p].col = 0; S.N[id].cols.push(p); return { ok: true }; };
function tickColonies(id) {
  var n = S.N[id];
  n.cols = n.cols.filter(function (p) {
    var pv = S.pv[p];
    if (pv.o || pv.colBy !== id) return false;
    pv.col += (6 + n.tech[1] * 0.6) / (1 + pv.nat * 0.25);
    if (pv.col >= 100) {
      CB.ownDirty = true; pv.o = id; pv.c = id; pv.d = Math.max(1, Math.round(pv.nat * 0.6) + 1); pv.nat = 0; pv.colBy = ''; pv.col = 0; pv.sep = 60;
      if (isHuman(id)) CB.msg('Our settlers founded a new province in ' + P[p].n + '.', 'good', '', p, id);
      if (CB.onMapChange) CB.onMapChange();
      return false;
    }
    return true;
  });
}

// ---------------- diplomacy ----------------
CB.envoys = function (id) { return 2 + Math.floor(S.N[id].tech[1] / 5); };
CB.allianceScore = function (from, to) {
  var parts = [];
  var add = function (v, t) { parts.push([t, Math.round(v)]); };
  var o = CB.opinion(to, from); add(o / 2, 'Their opinion of you (' + o + ')');
  var ratio = (strengthOf(from) + devOf(from) / 20) / Math.max(1, strengthOf(to) + devOf(to) / 20);
  add(clamp((ratio - 1) * 12, -20, 25), ratio > 1 ? 'You are strong' : 'You are weak');
  // shared threats
  var threat = 0;
  NIDS.forEach(function (x) { if (!S.N[x].alive || x === from || x === to) return; var aTo = S.N[to].ae[x] || 0, aFrom = S.N[from].ae[x] || 0; if (aTo > 20 && aFrom > 10) threat += 15; if (atWar(to, x) && !atWar(from, x)) threat += 0; });
  if (threat) add(Math.min(30, threat), 'You fear the same rival');
  if (inWar(from)) add(-25, 'You are at war');
  if (S.N[to].allies.length >= 2) add(-15 * (S.N[to].allies.length - 1), 'They have many allies');
  var dist = capDist(from, to); if (dist > 2500 && !bordering(from, to)) add(-25, 'Too far away'); else if (bordering(from, to)) add(5, 'Neighbors');
  if (overlordOf(to)) add(-1000, 'They are a vassal');
  if (S.N[to].rejected[from] > S.day) add(-50, 'Asked too recently');
  var ud = underdog(from); if (ud > 0 && !isHuman(to)) add(ud * 30, 'They want to protect a small realm');
  add(-12, 'Base reluctance');
  var t = 0; parts.forEach(function (x) { t += x[1]; });
  return { v: t, parts: parts };
};
CB.offerAlliance = function (from, to) {
  if (allied(from, to)) return { ok: false, why: 'Already allies.' };
  if (atWar(from, to)) return { ok: false, why: 'You are at war with them.' };
  if (S.N[from].allies.length >= 3 + Math.floor(S.N[from].tech[1] / 5)) return { ok: false, why: 'You have too many allies to keep.' };
  if (isHuman(to)) { if (CB.onAsk) CB.onAsk('alliance', from, to); return { ok: true, pending: true }; }
  var s = CB.allianceScore(from, to);
  if (s.v > 0) { ally(from, to); if (involvesPlayer(from, to)) CB.msg(NS[to].n + ' accepted our alliance.', 'good', to); return { ok: true }; }
  S.N[to].rejected[from] = S.day + 365;
  return { ok: false, why: NS[to].n + ' said no.', parts: s.parts };
};
CB.breakAlliance = function (a, b) { unally(a, b); addOm(b, a, -40); if (isHuman(b)) CB.msg(NS[a].n + ' ended our alliance.', 'bad', a, -1, b); };
CB.ally = ally;
CB.unally = unally;
CB.sendGift = function (from, to, amt) { var n = S.N[from]; if (n.gold < amt) return { ok: false, why: 'Not enough gold.' }; n.gold -= amt; addOm(to, from, Math.round(Math.min(40, amt / Math.max(2, Math.sqrt(devOf(to))) * 4))); return { ok: true }; };
CB.giftAmount = function (to) { return Math.round(20 + devOf(to) * 0.6); };
CB.royalMarriage = function (from, to) {
  var a = S.N[from], b = S.N[to];
  if (a.rm.indexOf(to) >= 0) return { ok: false, why: 'Already married into their family.' };
  if (atWar(from, to)) return { ok: false, why: 'Not while at war.' };
  if (NS[from].g !== 'k' || NS[to].g !== 'k') return { ok: false, why: 'Only kingdoms make royal marriages.' };
  var o = CB.opinion(to, from);
  if (!isHuman(to) && (o < 10 || RELGRP[a.rel] !== RELGRP[b.rel])) { b.rejected['rm' + from] = S.day + 365; return { ok: false, why: NS[to].n + ' declined.' }; }
  a.rm.push(to); b.rm.push(from); return { ok: true };
};
CB.startEnvoy = function (from, kind, to, p) {
  var n = S.N[from];
  if (n.env.length >= CB.envoys(from)) return { ok: false, why: 'All your envoys are busy.' };
  if (kind === 'fab') {
    if (S.pv[p].o !== to) return { ok: false };
    if (n.claims[p] > S.day) return { ok: false, why: 'You already claim it.' };
    if (n.gold < 25) return { ok: false, why: 'Forging a claim costs 25 gold.' };
    var near = P[p].nb.some(function (e) { return e.k !== 'o' && S.pv[e.to].o === from; }) || bordering(from, to);
    if (!near) return { ok: false, why: 'You can only claim land near your own.' };
    if (n.env.some(function (e) { return e.k === 'fab' && e.p === p; })) return { ok: false, why: 'Already working on it.' };
    n.gold -= 25;
    n.env.push({ k: 'fab', t: to, p: p, end: S.day + 180 });
  } else if (kind === 'imp') {
    if (n.env.some(function (e) { return e.k === 'imp' && e.t === to; })) return { ok: false, why: 'Already improving relations with them.' };
    n.env.push({ k: 'imp', t: to, end: S.day + 3650 });
  } else if (kind === 'annex') {
    var sb = S.sub[to]; if (!sb || sb.o !== from) return { ok: false };
    if (S.day - sb.since < 3650) return { ok: false, why: 'They must serve you for 10 years first (' + Math.ceil((3650 - (S.day - sb.since)) / 365) + ' more).' };
    if (CB.opinion(to, from) < 0) return { ok: false, why: 'They dislike you too much. Improve relations first.' };
    var c = Math.round(devOf(to) * 5); if (n.gold < c) return { ok: false, why: 'Costs ' + c + ' gold.' };
    n.gold -= c; n.env.push({ k: 'annex', t: to, end: S.day + 365 });
  }
  return { ok: true };
};
CB.stopEnvoy = function (from, idx) { S.N[from].env.splice(idx, 1); };
// how far along an envoy is: 0 to 1, and the day it finishes (none for relations, which go on until called back)
CB.envoyProgress = function (from, e) {
  if (e.k === 'imp') { var v = (S.N[e.t] && S.N[e.t].ir[from]) || 0; return { f: Math.min(1, v / 100), v: Math.round(v), full: v >= 100 }; }
  var len = e.k === 'fab' ? 180 : 365; return { f: clamp(1 - (e.end - S.day) / len, 0, 1), left: Math.max(0, e.end - S.day), end: e.end };
};
CB.vassalScore = function (from, to) {
  var parts = []; var add = function (v, t) { parts.push([t, Math.round(v)]); };
  var o = CB.opinion(to, from); add(o / 2 - 40, 'Their opinion of you (' + o + ')');
  var r = (strengthOf(from) + devOf(from) / 10) / Math.max(1, strengthOf(to) + devOf(to) / 10);
  add(clamp((r - 4) * 6, -60, 30), r > 4 ? 'You are much stronger' : 'You are not strong enough');
  if (devOf(to) > 60) add(-40, 'They are too big');
  if (S.N[to].allies.length) add(-20, 'They have allies');
  if (S.N[to].rel !== S.N[from].rel) add(-15, 'Different faith');
  var t = 0; parts.forEach(function (x) { t += x[1]; }); return { v: t, parts: parts };
};
CB.offerVassal = function (from, to) {
  if (atWar(from, to) || overlordOf(to) || overlordOf(from)) return { ok: false, why: 'Not possible now.' };
  if (isHuman(to)) return { ok: false };
  var s = CB.vassalScore(from, to);
  if (s.v > 0) { makeSubject(to, from); return { ok: true }; }
  S.N[to].rejected['v' + from] = S.day + 365;
  return { ok: false, why: NS[to].n + ' refused to serve you.', parts: s.parts };
};
function tickEnvoys(id) {
  var n = S.N[id];
  var home = function (e, why) { if (isHuman(id)) CB.msg('Our envoy ' + (e.k === 'fab' ? 'forging a claim on ' + P[e.p].n : e.k === 'annex' ? 'annexing ' + NS[e.t].n : 'in ' + NS[e.t].n) + ' came home: ' + why + ' The envoy is free again.', 'info', e.t, e.k === 'fab' ? e.p : -1, id); return false; };
  n.env = n.env.filter(function (e) {
    if (!S.N[e.t] || !S.N[e.t].alive) return home(e, NS[e.t].n + ' is gone.');
    if (e.k === 'imp') {
      var t = S.N[e.t]; t.ir[id] = Math.min(100, (t.ir[id] || 0) + 3);
      if (atWar(id, e.t)) return home(e, 'we are at war with them.');
      if (t.ir[id] >= 100 && !e.full) { e.full = 1; if (isHuman(id)) CB.msg('Our envoy has raised relations with ' + NS[e.t].n + ' as high as they go. You can call the envoy back in the Envoys list and send them somewhere else.', 'good', e.t, -1, id); }
      return true;
    }
    if (e.k === 'fab') {
      if (S.pv[e.p].o !== e.t) return home(e, P[e.p].n + ' changed hands.');
      if (S.day >= e.end) {
        n.claims[e.p] = S.day + 25 * DPY;
        addOm(e.t, id, -10);
        if (isHuman(id)) CB.msg('We now have a claim on ' + P[e.p].n + '. We can declare war on ' + NS[e.t].n + ' without losing stability.', 'good', e.t, e.p, id);
        return false;
      }
      return true;
    }
    if (e.k === 'annex') {
      var sb = S.sub[e.t]; if (!sb || sb.o !== id) return home(e, NS[e.t].n + ' no longer serves us.');
      if (S.day >= e.end) {
        var name = NS[e.t].n;
        provsOf(e.t).forEach(function (p) { S.pv[p].o = id; S.pv[p].c = id; S.pv[p].sep = 24; S.pv[p].cap = 0; }); CB.ownDirty = true;
        S.A.forEach(function (a) { if (a.o === e.t) a.o = id; });
        subjectsOf(e.t).forEach(function (c) { S.sub[c].o = id; });
        killNation(e.t, id);
        if (isHuman(id)) CB.msg(name + ' has joined our realm peacefully.', 'good', '', -1, id);
        if (CB.onMapChange) CB.onMapChange();
        return false;
      }
      return true;
    }
    return false;
  });
}

// ---------------- inheritance ----------------
// a crown with no heir may pass to a royal family it married into; people never lose their own nation this way
function inheritCrown(id) {
  var n = S.N[id]; if (isHuman(id) || overlordOf(id) || subjectsOf(id).length > 2) return false;
  if (Math.random() > 0.4) return false;
  var c = n.rm.filter(function (b) { return S.N[b] && S.N[b].alive && !overlordOf(b) && !atWar(id, b) && b !== 'REB' && devOf(b) > devOf(id) * 0.6; });
  if (!c.length) return false;
  c.sort(function (a, b) { return devOf(b) - devOf(a) + (isHuman(b) ? 1e6 : 0) - (isHuman(a) ? 1e6 : 0); });
  var heir = c[0];
  makeSubject(id, heir); S.sub[id].pu = 1;
  S.N[heir].pres = Math.min(100, S.N[heir].pres + 15);
  humansOf().forEach(function (h) {
    if (h === heir) CB.msg('The last ruler of ' + NS[id].n + ' died with no heir. Through our royal marriage, our crown now rules ' + NS[id].n + ' too! It joins us as a partner realm.', 'good', id, capitalOf(id), h);
    else if (allied(h, id) || bordering(h, id) || bordering(h, heir)) CB.msg(NS[id].n + ' had no heir, so its crown passed to ' + NS[heir].n + '.', 'info', heir, capitalOf(id), h);
  });
  if (CB.onMapChange) CB.onMapChange();
  return true;
}
CB.inheritCrown = inheritCrown;

// ---------------- monthly upkeep ----------------
function monthly() {
  var y = CB.year();
  NIDS.forEach(function (id) {
    var n = S.N[id]; if (!n.alive) return;
    // economy
    var inc = CB.income(id);
    n.gold += inc.net;
    if (n.gold < 0) {
      if (n.loans < 8) { n.loans++; n.gold += 100; if (isHuman(id)) CB.msg('Our treasury ran dry, so we took a loan of 100 gold.', 'bad', '', -1, id); }
      else { n.loans = 0; n.gold = 0; n.stab = -3; n.pres = Math.max(-100, n.pres - 40); S.A.forEach(function (a) { if (a.o === id) a.regs.forEach(function (r) { r.m *= 0.3; }); }); if (isHuman(id)) CB.msg('We went bankrupt! All loans are gone, but stability and morale collapsed.', 'bad', '', -1, id); }
    }
    // manpower
    var mx = mpMax(id); n.mp = Math.min(mx, n.mp + mpGain(id));
    // research
    for (var f = 0; f < 3; f++) {
      if (n.tech[f] >= 32) continue;
      n.rp[f] += CB.researchRate(id, f);
      var c = CB.techCost(id, f);
      if (n.rp[f] >= c) { n.rp[f] -= c; n.tech[f]++; if (isHuman(id)) CB.msg(FIELDS[f].e + ' ' + FIELDS[f].n + ' reached level ' + n.tech[f] + (CB.inventionAt && CB.inventionAt(f, n.tech[f]) !== CB.inventionAt(f, n.tech[f] - 1) ? ': ' + CB.inventionAt(f, n.tech[f]) + '!' : '.'), 'good', '', -1, id); if (CB.onTech) CB.onTech(id, f); }
    }
    // prestige, war exhaustion, opinions
    n.pres *= 0.985;
    if (inWar(id)) n.we = Math.min(20, n.we + 0.12); else n.we = Math.max(0, n.we - 0.2);
    Object.keys(n.ae).forEach(function (k) { n.ae[k] -= 0.35 + (n.ir[k] ? 0.15 : 0); if (n.ae[k] <= 0 || !S.N[k].alive) delete n.ae[k]; });
    Object.keys(n.om).forEach(function (k) { n.om[k] += n.om[k] > 0 ? -0.6 : 0.6; if (Math.abs(n.om[k]) < 1) delete n.om[k]; });
    Object.keys(n.ir).forEach(function (k) { var active = S.N[k] && S.N[k].env.some(function (e) { return e.k === 'imp' && e.t === id; }); if (!active) { n.ir[k] -= 0.5; if (n.ir[k] <= 0) delete n.ir[k]; } });
    // ruler
    var r = n.ruler; r.age += 1 / 12;
    var dChance = (r.age < 40 ? 0.0008 : (r.age - 40) * 0.00055) * (hasT(id, 'sic') ? 2.5 : 1);
    if (!n.heir && !r.council && isHuman(id) && r.age > 55 && !(n.heirWarn > S.day)) { n.heirWarn = S.day + 5 * 365; CB.msg(r.n + ' is getting old and has no heir. If the ruler dies with no heir, the realm will be shaken.', 'bad', '', -1, id); }
    if (n.heir) { n.heir.age += 1 / 12; if (Math.random() < 0.0004) { if (isHuman(id)) CB.msg('Our heir ' + n.heir.n + ' has died.', 'bad', '', -1, id); n.heir = null; } }
    else if (!r.council && r.age > 18 && r.age < 60 && Math.random() < 1 / 30) {
      n.heir = makeHeir(id, true);
      if (isHuman(id)) CB.msg('An heir is born: ' + n.heir.n + '.' + (n.heir.tr.length ? ' Early signs: ' + n.heir.tr.map(function (t) { return TRAITS[t].n; }).join(', ') + '.' : ''), 'info', '', -1, id);
    }
    if (Math.random() < dChance) {
      var old = r.n, h = n.heir;
      if (h && !r.council) { n.ruler = { n: h.n, a: h.a, d: h.d, m: h.m, age: Math.max(h.age, 12), tr: h.tr || [] }; n.heir = null; }
      else {
        n.ruler = makeRuler(id, false); if (!n.ruler.council && Math.random() < 0.6) n.stab = Math.max(-3, n.stab - 1);
        if (!r.council && inheritCrown(id)) return;
      }
      if (isHuman(id) && !r.council) CB.msg(old + ' has died. ' + n.ruler.n + ' now rules ' + NS[id].n + '.' + (n.ruler.tr.length ? ' Traits: ' + n.ruler.tr.map(function (t) { return TRAITS[t].n; }).join(', ') + '.' : '') + (h ? '' : ' There was no heir, so the realm was shaken.'), 'info', '', -1, id);
    }
    tickEnvoys(id);
    tickColonies(id);
    n.score = scoreOf(id);
  });
  // provinces: separatism, unrest, rebels, reinforcement
  S.pv.forEach(function (pv, i) {
    if (!pv.o) return;
    var n = S.N[pv.o]; if (!n) return;
    // rebels with no army left in a province give up after a year and a half
    if (pv.c === 'REB') {
      if (rebelGarrison(i) || S.sieges[i]) pv.rebM = 0;
      else if ((pv.rebM = (pv.rebM || 0) + 1) >= 18) { pv.c = pv.o; pv.rebM = 0; pv.u = Math.min(pv.u, 3); if (isHuman(pv.o)) CB.msg('The rebels in ' + P[i].n + ' gave up. It is ours again.', 'good', '', i, pv.o); }
    } else if (pv.rebM) pv.rebM = 0;
    if (pv.sep > 0) pv.sep--;
    if (pv.r !== n.rel && pv.sep === 0 && Math.random() < 0.012) pv.r = n.rel;
    if (pv.b & 16) n.pres = Math.min(100, n.pres + 0.1);
    var u = 1 - n.stab + (pv.r !== n.rel ? 2 : 0) + (pv.sep > 0 ? 2 : 0) + n.we * 0.35 - ((pv.b & 16) ? 2 : 0) + (n.loans > 4 ? 1 : 0) - (pv.cap ? 2 : 0) - (hasT(pv.o, 'jus') ? 1 : 0) + (hasT(pv.o, 'cru') ? 1 : 0);
    pv.u = Math.round(u * 10) / 10;
    if (pv.u > 5 && pv.c === pv.o && Math.random() < (pv.u - 5) * 0.012) spawnRebels(i);
  });
  // armies: reinforce and attrition
  var load = {};
  S.A.forEach(function (a) { (load[a.p] = load[a.p] || {})[a.o] = (load[a.p][a.o] || 0) + a.regs.length; });
  S.A.forEach(function (a) {
    if (a.o === 'REB') { a.regs.forEach(function (r) { r.s = Math.max(100, r.s - 5); }); return; }
    var pv = S.pv[a.p], n = S.N[a.o];
    var home = pv.o === a.o || (pv.o && friendly(a.o, pv.o));
    if (home && !inBattle(a)) {
      a.regs.forEach(function (r) { var miss = 1000 - r.s; if (miss <= 0 || n.mp <= 0) return; var add = Math.min(miss * 0.25, n.mp); r.s += add; n.mp -= add; });
    }
    var sup = (4 + pv.d * 0.6) * TER[P[a.p].t].sup * (home ? 1.5 : 1) * (pv.o ? 1 : 0.5);
    var tot = load[a.p][a.o] || 0;
    var attr = (tot > sup ? Math.min(0.06, (tot - sup) / sup * 0.03) : 0) + (home ? 0 : 0.01) + (P[a.p].t === 'd' || P[a.p].t === 'j' ? 0.005 : 0);
    if (attr > 0) a.regs.forEach(function (r) { r.s *= 1 - attr; });
    a.regs = a.regs.filter(function (r) { return r.s > 60; });
  });
  S.A = S.A.filter(function (a) { return a.regs.length; });
  // vassals: monthly checks
  Object.keys(S.sub).forEach(function (c) { if (!S.N[c] || !S.N[c].alive || !S.N[S.sub[c].o] || !S.N[S.sub[c].o].alive) delete S.sub[c]; });
  CB.updateWarScores();
  if (CB.aiMonthly) CB.aiMonthly();
  if (CB.eventsMonthly) CB.eventsMonthly();
  for (var hk = 0; hk < CB.monthlyHooks.length; hk++) CB.monthlyHooks[hk]();
  // end of the game
  if (y >= END_Y && !S.ended) { S.ended = true; if (CB.onEnd) CB.onEnd(); }
}
// an army sent to win back rebel land keeps going after a fight on the way
function retakeDaily() {
  if (S.day % 3) return;
  for (var k = 0; k < S.A.length; k++) {
    var a = S.A[k]; if (a.rt == null) continue;
    var pv = S.pv[a.rt];
    if (!pv || pv.c !== 'REB' || pv.o !== a.o) { delete a.rt; continue; }
    if (a.ret || a.path.length || inBattle(a) || a.p === a.rt) continue;
    if (!CB.moveArmy(a, a.rt)) delete a.rt;
  }
}
CB.dailyHooks.push(retakeDaily);
function spawnRebels(i) {
  var pv = S.pv[i]; var o = pv.o;
  if (S.A.some(function (a) { return a.p === i && a.o === o; })) return;
  var size = clamp(Math.round(pv.d / 2 + S.N[o].we / 4 + 1), 2, 12);
  var regs = []; for (var k = 0; k < size; k++) regs.push({ t: k % 4 === 3 ? 'c' : 'i', s: 1000, m: 1.8 });
  spawnArmy('REB', i, regs, o);
  S.rebN++;
  if (isHuman(o)) CB.msg('Rebels rose up in ' + P[i].n + '! Unrest there was too high.', 'bad', '', i, o);
}
CB.spawnRebels = spawnRebels;
function scoreOf(id) { var n = S.N[id]; return Math.round(devOf(id) * 2 + n.tech[0] * 5 + n.tech[1] * 5 + n.tech[2] * 5 + n.pres + regsOf(id) + subjectsOf(id).reduce(function (t, c) { return t + devOf(c); }, 0)); }
CB.scoreOf = scoreOf;

// ---------------- daily tick ----------------
CB.tick = function () {
  if (S.ended && S.endPaused) return;
  CB.inTick = true;
  try { tick0(); } finally { CB.inTick = false; }
};
function tick0() {
  S.day++;
  tickMovement();
  // armies standing together with enemies start battles
  var byP = {};
  for (var k = 0; k < S.A.length; k++) { var ak = S.A[k]; if (!ak.path.length && !ak.ret) (byP[ak.p] = byP[ak.p] || []).push(ak); }
  for (var pk in byP) {
    var lst = byP[pk]; if (lst.length < 2) continue;
    for (var q = 0; q < lst.length; q++) {
      var a = lst[q]; if (inBattle(a)) continue;
      var foes = lst.filter(function (b) { return b !== a && hostile(a.o, b.o, a, b) && !inBattle(b); });
      if (foes.length) joinOrStartBattle(a, foes);
    }
  }
  tickBattles();
  // morale recovery
  for (k = 0; k < S.A.length; k++) {
    var ar = S.A[k]; if (inBattle(ar)) continue;
    var mm = maxMorale(ar.o);
    for (var j = 0; j < ar.regs.length; j++) { var r = ar.regs[j]; if (r.m < mm) r.m = Math.min(mm, r.m + mm / (ar.ret ? 60 : 30)); }
  }
  for (k = S.A.length - 1; k >= 0; k--) if (!S.A[k].regs.length) S.A.splice(k, 1);
  tickSieges();
  tickQueue();
  if (CB.aiDaily) CB.aiDaily();
  for (var hk = 0; hk < CB.dailyHooks.length; hk++) CB.dailyHooks[hk]();
  if (CB.dateOf(S.day).d === 1) monthly();
  if (CB.dateOf(S.day).m === 0 && CB.dateOf(S.day).d === 1 && CB.onNewYear) CB.onNewYear();
}

// a war leader offers peace; a person leading the other side is asked, the computer decides on its own
CB.proposePeace = function (from, w, winSide, terms, give) {
  if (S.wars.indexOf(w) < 0) return { ok: false };
  var side = sideOf(w, from); if (!side || (side === 'A' ? w.la : w.ld) !== from) return { ok: false, why: 'Only the war leader can make peace.' };
  var enemy = side === 'A' ? w.ld : w.la;
  if (isHuman(enemy)) { if (CB.onPeaceOffer) CB.onPeaceOffer(w, winSide, terms, from, !!give, enemy); return { ok: false, pending: true, why: 'Our offer was sent to ' + NS[enemy].n + '.' }; }
  var ok = give ? true : CB.aiAcceptPeace(w, side, terms).ok;
  if (!ok) { w.lastTalk = S.day; return { ok: false, why: NS[enemy].n + ' refused our offer.' }; }
  CB.makePeace(w, winSide, terms); return { ok: true };
};
// ---------------- small army orders (one place for them, so friends' games can send them too) ----------------
CB.stopArmy = function (a) { if (!a || a.ret) return { ok: false }; a.path = []; a.prog = 0; a.ed = 0; return { ok: true }; };
// send the nearest free army to win back a province the rebels hold
CB.sendToRetake = function (id, i) {
  if (S.pv[i].o !== id || S.pv[i].c !== 'REB') return { ok: false, why: 'The rebels do not hold it.' };
  var guard = 0; S.A.forEach(function (x) { if (x.o === 'REB' && x.p === i) guard += armyStr(x); });
  var best = null, bc = 1e9;
  S.A.forEach(function (a) {
    if (a.o !== id || a.ret || inBattle(a)) return;
    if (a.p === i) { best = a; bc = 0; return; }
    if (guard && armyStr(a) < guard * 1.1) return;
    var r = CB.pathTo(a, i); if (!r) return;
    var c = r.days != null ? r.days : r.path.length;
    if (c < bc) { bc = c; best = a; }
  });
  if (!best) return { ok: false, why: guard ? 'None of our armies is strong enough to beat the rebel army there. Recruit more or join armies first.' : 'We have no army that can get there. Recruit one first.' };
  best.rt = i;
  if (best.p === i) return { ok: true, msg: 'Our army is already there. It will win the province back in about 20 days.' };
  CB.moveArmy(best, i);
  return { ok: true, msg: 'An army is marching to ' + P[i].n + '. Once it arrives it takes about 20 days' + (guard ? ', after it beats the rebels there' : '') + '.' };
};
CB.setAuto = function (a, on) { if (!a) return { ok: false }; a.auto = !!on; return { ok: true }; };
CB.setAllAuto = function (id, on) { S.A.forEach(function (a) { if (a.o === id) a.auto = !!on; }); return { ok: true }; };
CB.setFocus = function (id, f) { S.N[id].focus = f; return { ok: true }; };
CB.joinArmies = function (a, others) { if (!a) return { ok: false }; others.forEach(function (o) { if (!o || o === a || o.o !== a.o || o.p !== a.p || inBattle(o)) return; a.regs = a.regs.concat(o.regs); if (!a.ldr && o.ldr) a.ldr = o.ldr; S.A.splice(S.A.indexOf(o), 1); }); return { ok: true }; };
CB.joinStacks = function (id) { var st = {}; S.A.forEach(function (a) { if (a.o === id && !a.path.length && !a.ret && !inBattle(a)) (st[a.p] = st[a.p] || []).push(a); }); Object.keys(st).forEach(function (p) { var l = st[p]; if (l.length > 1) CB.joinArmies(l[0], l.slice(1)); }); return { ok: true }; };
CB.splitArmy = function (a) { if (!a || inBattle(a) || a.regs.length < 2) return { ok: false, why: 'Not during a battle.' }; var half = a.regs.splice(Math.floor(a.regs.length / 2)); var b = spawnArmy(a.o, a.p, half); b.gen = a.gen; return { ok: true, b: b }; };
CB.disband = function (a) { if (!a) return { ok: false }; var i = S.A.indexOf(a); if (i >= 0) S.A.splice(i, 1); return { ok: true }; };
CB.marchTogether = function (list, to) { if (!list.length) return { ok: false }; var a0 = list[0]; var here = list.filter(function (a) { return a.p === a0.p && !a.path.length && S.A.indexOf(a) >= 0; }); if (here.length > 1) CB.joinArmies(a0, here.slice(1)); return { ok: CB.moveArmy(a0, to) }; };

// ---------------- saving ----------------
CB.saveData = function () { return JSON.stringify(S); };
// a friend's device takes the world the host sends
CB.adopt = function (st) { CB.boot(); S = CB.S = st; setStart(S.sy || 1453); CB.ownDirty = true; rebuildWarCache(); CB.loadHooks.forEach(function (f) { f(); }); return S; };
CB.loadData = function (str) {
  CB.boot();
  var s = JSON.parse(str);
  if (!s || s.v !== 1 || !s.pv || s.pv.length !== P.length) throw new Error('This save does not fit this version of the map.');
  S = CB.S = s;
  if (!S.sy) S.sy = 1453;
  setStart(S.sy);
  // saves made before new nations were added: those nations sit the game out
  NIDS.forEach(function (id) { if (!S.N[id]) { S.N[id] = makeNation(id); S.N[id].alive = 0; } });
  CB.loadHooks.forEach(function (f) { f(); });
  NIDS.forEach(function (id) { var n = S.N[id]; if (n.ruler && !n.ruler.tr) n.ruler.tr = n.ruler.council ? [] : rollTraits(n.ruler.a, n.ruler.d, n.ruler.m); if (n.heir === undefined) n.heir = null; });
  CB.ownDirty = true;
  rebuildWarCache();
  return S;
};

})();

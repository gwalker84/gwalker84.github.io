// Builds shared/lab-info.js: a small list of the labs and explorers that get the Lab guide (shared/wl-lab-kit.js).
// Run from the repo root:  node tools/build-lab-info.mjs
// Source: shared/catalog.js (Lab and Explorer items) and shared/std-titles.js.
import fs from 'node:fs';
import path from 'node:path';
const win = {};
new Function('window', fs.readFileSync('shared/catalog.js', 'utf8'))(win);
new Function('window', fs.readFileSync('shared/std-titles.js', 'utf8'))(win);
const CAT = win.MW_CAT, ST = win.MW_STDT || {};
// review tools, games and practice sets already have their own steps, so they do not get the guide
const SKIP = /(card-sorts|escape-room|exit-tickets|-vocab\/|vocab-wall|timelines|science-dash|label-it|capital-finder|build-a-city|where-am-i|where-in-world|\/slides\/|word-counter|diagrams|graph-builder|predict-test|data-detective)/;
const units = {};
CAT.filter(c => c.y === 'Unit test').forEach(c => { units[c.k] = { t: c.ut || c.t, s: c.s }; });
const codes = s => (String(s || '').match(/\b\d\.[A-Z]+\d?\.\d+\b|\b\d\.\d+\b/g) || []);
const out = {};
CAT.filter(c => (c.y === 'Explorer' || c.y === 'Lab') && c.h && !SKIP.test(c.h)).forEach(c => {
  const us = (c.us || []).map(u => units[u]).filter(Boolean);
  let s = codes(c.s); if (!s.length) us.forEach(u => codes(u.s).forEach(x => { if (!s.includes(x)) s.push(x); }));
  const key = path.posix.normalize(c.h.split('?')[0]); if (out[key]) return;
  out[key] = { t: c.t, y: c.y, a: c.a, g: (c.gs || [c.g]).join('/'), u: [...new Set(us.map(u => u.t))].slice(0, 3), s: s.slice(0, 6).map(x => [x, ST[x] || '']) };
});
fs.writeFileSync('shared/lab-info.js', '/* Built by tools/build-lab-info.mjs from the catalog. Labs and explorers that show the Lab guide. */\nwindow.WL_LABS=' + JSON.stringify(out) + ';\n');
console.log(Object.keys(out).length, 'labs');

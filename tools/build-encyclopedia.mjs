// Builds shared/encyclopedia.js: the Science Encyclopedia's word list for /encyclopedia/.
// Run from the repo root:  node tools/build-encyclopedia.mjs
// Sources: tests/data/vocab.js (science vocab lists, words and meanings), shared/lab-info.js (labs and explorers,
// matched to each word by standard) and shared/std-titles.js (standard titles).
import fs from 'node:fs';
const win = {};
new Function('window', fs.readFileSync('tests/data/vocab.js', 'utf8'))(win);
new Function('window', fs.readFileSync('shared/lab-info.js', 'utf8'))(win);
new Function('window', fs.readFileSync('shared/std-titles.js', 'utf8'))(win);
const UNITS = win.UNITS || [], LABS = win.WL_LABS || {}, ST = win.MW_STDT || {};
const codes = s => (String(s || '').match(/\b\d\.[A-Z]+\d?\.\d+\b/g) || []);

/* labs by standard, science only */
const byStd = {};
Object.entries(LABS).forEach(([p, l]) => { if (l.a !== 'sci') return; l.s.forEach(([c]) => { (byStd[c] = byStd[c] || []).push(p); }); });

/* units: short title, grade, standards */
const units = UNITS.map(u => ({ id: u.id, t: String(u.t).replace(/\s*Vocabulary$/i, ''), g: String(u.g), s: codes(u.s) }));

const words = {};
UNITS.forEach((u, ui) => (u.words || []).forEach(([w, d]) => {
  const k = String(w).trim().toLowerCase(); if (!k || !d) return;
  const e = words[k] || (words[k] = { w: String(w).trim(), d: [], u: [] });
  const dd = String(d).trim(); if (!e.d.some(x => x.toLowerCase() === dd.toLowerCase()) && e.d.length < 3) e.d.push(dd);
  if (!e.u.includes(ui)) e.u.push(ui);
}));

const out = Object.values(words).map(e => {
  const s = [...new Set(e.u.flatMap(ui => units[ui].s))];
  const labs = [...new Set(s.flatMap(c => byStd[c] || []))].slice(0, 5);
  return { w: e.w, d: e.d, u: e.u, l: labs };
}).sort((a, b) => a.w.localeCompare(b.w, 'en', { sensitivity: 'base' }));

const usedLabs = {};
out.forEach(e => e.l.forEach(p => { usedLabs[p] = LABS[p].t; }));
const stdT = {}; units.forEach(u => u.s.forEach(c => { if (ST[c]) stdT[c] = ST[c]; }));

fs.writeFileSync('shared/encyclopedia.js',
  '/* Built by tools/build-encyclopedia.mjs from the science vocab lists, lab list and standard titles. */\n' +
  'window.WL_ENC=' + JSON.stringify({ units, labs: usedLabs, std: stdT, e: out }) + ';\n');
console.log(out.length, 'words,', units.length, 'units,', Object.keys(usedLabs).length, 'labs linked,', out.filter(e => !e.l.length).length, 'words with no lab');

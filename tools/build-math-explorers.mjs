// Builds math/explorers/list.js and the math Explorer entries in shared/catalog.js from the pages in math/explorers/.
// Run from the repo root after adding or renaming a math Standard Explorer:  node tools/build-math-explorers.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const dir = 'math/explorers', kit = fs.readFileSync(dir + '/kit.js', 'utf8');
const SO = { N: 1, A: 2, GM: 3, D: 4 }, ord = c => { const m = c.split('.'); return (m[0] === 'PA' ? '8' : m[0]) + (SO[m[1]] || 9) + m[2].padStart(3, '0'); };
const list = [];
for (const s of fs.readdirSync(dir)) {
  const f = `${dir}/${s}/index.html`; if (!fs.existsSync(f)) continue;
  const src = (fs.readFileSync(f, 'utf8').match(/<script>([\s\S]*?)<\/script>/) || [])[1]; if (!src) continue;
  const win = { matchMedia: () => ({ matches: false }) }, ctx = vm.createContext({ window: win, Math, JSON, String, Number, Array, Object, Set, Map });
  vm.runInContext(kit, ctx); let d; const mk = win.MXK.make; win.MXK.make = x => (d = x, mk(x)); ctx.MXK = win.MXK; vm.runInContext(src, ctx);
  list.push({ href: s + '/', code: d.code, grade: d.grade, title: d.title, card: d.card, dom: d.dom, unit: d.unit });
}
list.sort((a, b) => ord(a.code) < ord(b.code) ? -1 : 1);
fs.writeFileSync(dir + '/list.js', '/* Generated list of Math Standard Explorer pages (hrefs relative to /math/explorers/). Built by tools/build-math-explorers.mjs. */\nwindow.MATH_EXPLORERS=' + JSON.stringify(list) + ';\n');
// catalog: drop old math explorer entries, add one per page
const cf = 'shared/catalog.js', txt = fs.readFileSync(cf, 'utf8'), win = {};
new Function('window', txt)(win);
const head = txt.slice(0, txt.indexOf('window.MW_CAT='));
const cat = win.MW_CAT.filter(c => !(c.y === 'Explorer' && String(c.h).startsWith('/math/explorers/')));
list.forEach(x => cat.push({ k: 'lab:/math/explorers/' + x.href, y: 'Explorer', a: 'math', g: x.grade, u: x.unit, t: `${x.code} Explorer: ${x.title}`, s: x.code, h: '/math/explorers/' + x.href }));
const tail = txt.slice(txt.indexOf('\n', txt.indexOf('window.MW_CAT=')) + 1);
fs.writeFileSync(cf, head + 'window.MW_CAT=' + JSON.stringify(cat) + ';\n' + tail);
console.log(list.length + ' math explorers');

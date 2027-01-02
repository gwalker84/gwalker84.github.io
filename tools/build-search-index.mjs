// Builds shared/search-index.js: everything a student can search for in the Walker Labs nav.
// Run from the repo root:  node tools/build-search-index.mjs
// Sources: every student page's <title>, description and first heading, plus the assignable catalog (shared/catalog.js).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SKIP_DIRS = new Set(['.git', 'tools', 'shots', 'teacher', 'parent', 'sub', 'shared', 'node_modules']);
const SKIP_PATH = /\/(teacher|admin|class-tools|test-center)\//;

// Curated games (also used by /games/). Keep in step with games/index.html.
export const GAMES = [
  '/play/', '/play/draw/', '/hidden-treasure/', '/hollow-keep/', '/crown-and-banner/', '/virtual-labs/science-dash/', '/virtual-labs/science-alchemy/',
  '/geography/map-mystery/', '/geography/trade-route-tycoon/', '/geography/settle-the-river/', '/geography/explorers-voyage/', '/geography/nations-1450/', '/geography/spiro-traders/', '/geography/rise-of-rome/', '/virtual-labs/ecosystem-builder/', '/virtual-labs/food-web-survival/', '/virtual-labs/pet-genetics/', '/virtual-labs/microscope/', '/virtual-labs/rocket-lab/', '/virtual-labs/mars-rover/', '/virtual-labs/mars-colony/', '/virtual-labs/volcano-watch/', '/virtual-labs/outbreak/', '/virtual-labs/kitchen-chemistry/', '/virtual-labs/deep-sea-dive/', '/virtual-labs/sound-studio/', '/virtual-labs/night-sky/', '/virtual-labs/rock-cycle-run/', '/virtual-labs/pangaea-puzzle/', '/virtual-labs/fossil-dig/', '/virtual-labs/rock-hound/', '/virtual-labs/immune-defense/',
  '/virtual-labs/blood-cell-run/', '/virtual-labs/digestive-dash/', '/virtual-labs/bridge-builder/', '/virtual-labs/cart-crash/', '/virtual-labs/laser-maze/', '/virtual-labs/magnet-maze/', '/virtual-labs/compound-island/', '/virtual-labs/periodic-table/', '/virtual-labs/element-battles/', '/virtual-labs/science-detective/', '/virtual-labs/power-grid/', '/virtual-labs/roller-coaster/',
  '/virtual-labs/quick-tools/', '/virtual-labs/escape-rooms/', '/labs/vocab-wordle/', '/virtual-labs/mini-escapes/', '/geography/escape-rooms/', '/math/food-truck-tycoon/', '/math/escape-rooms/', '/geography/capital-finder/', '/geography/build-a-city/', '/ela/sentence-fixer/'
];
const HUBS = {
  '/labs/': ['Home', 'Your Walker Labs dashboard'],
  '/assignments/': ['My Assignments', 'See the work Mr. Walker gave you, due dates, and what is turned in'],
  '/labs/progress/': ['My Progress', 'Your level, XP, badges, Lab Coins, and standards'],
  '/virtual-labs/': ['Science', 'Virtual labs, simulations, and games'],
  '/geography/': ['Social Studies', 'Geography and U.S. history labs'],
  '/math/': ['Math', 'Interactive math labs'],
  '/ela/': ['ELA', 'Reading, writing, and grammar labs'],
  '/careers/': ['Careers', '7th and 8th grade careers, paychecks, and taxes'],
  '/tests/': ['Test Center', 'Reviews, vocab, and unit tests'],
  '/games/': ['Games', 'Every Walker Labs game in one place'],
  '/worksheets/': ['Worksheets', 'Science, social studies, math, and ELA worksheets'],
  '/absent/': ['I Was Absent', 'See what you missed and make it up'],
  '/labs/books/': ['Class Books', 'Science and history books to read or print'],
  '/encyclopedia/': ['Science Encyclopedia', 'Look up science words with definitions, labs, and practice'],
  '/labs/journal/': ['My Learning Journal', 'Saved lab explanations, words, and discoveries'],
  '/labs/portfolio/': ['My Portfolio', 'Pick your best work, tell why, and show your family at conferences'],
  '/labs/real-life/': ['Science in Real Life', 'A true science story every week with two quick questions'],
  '/geography/real-life/': ['Geography in Real Life', 'A true social studies story every week with two quick questions'],
  '/labs/science-fair/': ['Science Fair Planner', 'Plan your science fair project step by step: question, experiment, data and board'],
  '/labs/new/': ["What's new", 'The newest games, labs and features on Walker Labs'],
  '/challenges/': ['Challenges', 'Daily Challenge, Question of the Day, Lab of the Week, mystery challenges and badges'],
};

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !e.name.startsWith('.')) walk(path.join(dir, e.name), out); }
    else if (e.name === 'index.html') out.push(path.join(dir, e.name));
  }
  return out;
}
const dec = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"')
  .replace(/&nbsp;/g, ' ').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const clean = t => dec(t).replace(/^Walker Labs:\s*/i, '').replace(/\s*[|·—–-]\s*(Mr\.? Walker'?s?.*|Walker Labs.*)$/i, '').trim();
const areaOf = p => p.startsWith('/geography') ? 'ss' : p.startsWith('/math') ? 'math' : p.startsWith('/ela') ? 'ela' : p.startsWith('/careers') ? 'car' : p.startsWith('/tests') ? 'test' : 'sci';

const items = new Map();
function add(it) { if (!it.t || !it.h) return; const k = it.h; if (!items.has(k)) items.set(k, it); }

for (const [h, [t, d]] of Object.entries(HUBS)) add({ t, h, y: 'Page', a: areaOf(h), d });
// pages that live in other repositories on the same site
add({ t: 'Hidden Treasure Quest', h: '/hidden-treasure/', y: 'Game', a: 'sci', d: 'Explore dungeons, beat bosses, and answer questions to find the treasure' });

for (const f of walk(ROOT)) {
  let p = '/' + path.relative(ROOT, f).replace(/\\/g, '/').replace(/index\.html$/, '');
  if (p === '/') continue;
  if (SKIP_PATH.test(p)) continue;
  const html = fs.readFileSync(f, 'utf8');
  if (/<meta[^>]+http-equiv="refresh"/i.test(html) && html.length < 4000) continue; // redirect stubs
  if (/<meta\s+name="wl-unlisted"/i.test(html)) continue; // pages Mr. Walker keeps off every list and search
  const title = clean((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]);
  const h1 = clean((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1]);
  const desc = dec((html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1]);
  const t = (title && title.length > 3 ? title : h1).replace(/^[^\p{L}\p{N}]+/u, '').slice(0, 90);
  const y = GAMES.includes(p) ? 'Game' : /escape/.test(p) ? 'Escape room' : /worksheets/.test(p) ? 'Worksheets' : /slides/.test(p) ? 'Slides' : /vocab/.test(p) ? 'Vocab' : 'Lab';
  add({ t, h: p, y, a: areaOf(p), d: desc.slice(0, 120) });
}

// assignable catalog
const win = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'shared/catalog.js'), 'utf8'))(win);
for (const c of win.MW_CAT || []) {
  if (c.y === 'Review' && !/practice/i.test(c.t)) continue;
  add({ t: dec(c.t).slice(0, 90), h: c.h, y: c.y, a: c.a || 'sci', g: c.g, s: c.s || '' });
}

const ARR = [...items.values()].map(i => {
  const o = [i.t, i.h, i.y, i.a];
  if (i.g || i.d || i.s) o.push(i.g || '');
  if (i.d || i.s) o.push([i.d, i.s].filter(Boolean).join(' · '));
  return o;
});
const js = '/* Generated by tools/build-search-index.mjs. Each item: [title, link, type, area, grade, extra words]. */\nwindow.WL_SEARCH=' + JSON.stringify(ARR) + ';\n';
fs.writeFileSync(path.join(ROOT, 'shared/search-index.js'), js);
console.log(ARR.length + ' items, ' + js.length + ' bytes');

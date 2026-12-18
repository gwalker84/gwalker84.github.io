// Builds /shared/teacher-tools.js (the list the teacher top bar searches) from the tiles on Teacher Home.
// Run after adding or changing a Teacher Home tile:  node tools/build-teacher-tools.mjs
import fs from 'fs';
const root = new URL('..', import.meta.url).pathname;
const html = fs.readFileSync(root + 'teacher/index.html', 'utf8');
const m = html.match(/const GROUPS=(\[[\s\S]*?\n\]);/);
if (!m) throw new Error('GROUPS not found in teacher/index.html');
const GROUPS = new Function('T', 'return ' + m[1])('/tests/teacher/');
const ACT = { '#sub': 'Sub Mode', '#std': 'Standards Search', '#preview': 'See it as a student', '#mail': 'Morning email' };
const out = [];
for (const [grp, tiles] of GROUPS) for (const [i, name, desc, link, words] of tiles) {
  const href = link === '#mail' || link === '#sub' ? '/teacher/' + link : /^#/.test(link) ? '/teacher/?q=' + encodeURIComponent(ACT[link] || name) : link;
  out.push([i, name, desc, href, words || '', grp.replace(/^\S+\s/, '')]);
}
fs.writeFileSync(root + 'shared/teacher-tools.js',
  '/* Teacher tools list for the teacher top bar search. Built by tools/build-teacher-tools.mjs from Teacher Home. Do not edit by hand. */\n' +
  'window.WLT_TOOLS=' + JSON.stringify(out) + ';\n');
console.log(out.length + ' tools');

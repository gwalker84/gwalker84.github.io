/* Lab Safety Certification: 7 stations, then a 15-question test (pass at 80%), a safety pledge and a printable certificate.
   Each test attempt is one row in the results sheet (lab:/virtual-labs/lab-safety/, "Lab Safety Certification", score = test %).
   Passing also saves "mwLabSafe" on this device, which /shared/lab-safety-gate.js reads when the teacher requires the certificate. */
(function () {
"use strict";
const $ = id => document.getElementById(id), app = $("app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const nk = n => { const p = String(n || "").toLowerCase().replace(/[^a-z' -]/g, " ").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1] : p[0] || ""; };
const stu = () => { try { const s = window.mwStudent && mwStudent.get(); return s && s.name ? s : null; } catch (e) { return null; } };
const who = () => { const s = stu(); return s ? nk(s.name) + "|" + s.hour : "guest"; };
const tw = () => { try { const s = stu(); return (s && s.tch) || localStorage.getItem("mwTch") ? "your teacher" : "Mr. Walker"; } catch (e) { return "Mr. Walker"; } };
const ST = STATIONS, byId = id => ST.find(s => s.id === id);
const PK = "labSafety1", CK = "mwLabSafe";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* where to go after passing (from the lab that sent them here) */
const NEXT = (() => { try { const n = new URLSearchParams(location.search).get("next") || ""; return /^\/virtual-labs\/[a-z0-9-]+\/$/.test(n) && n !== "/virtual-labs/lab-safety/" ? n : ""; } catch (e) { return ""; } })();

/* ---------- saved progress ---------- */
function prog() { const all = ls(PK) || {}; return all[who()] || { done: {} }; }
function saveProg(p) { const all = ls(PK) || {}; all[who()] = p; ls(PK, all); }
function markDone(id, first, n) { const p = prog(); const old = p.done[id]; if (!old || first > old.first) p.done[id] = { first: first, n: n, at: Date.now() }; else old.at = Date.now(); saveProg(p); }
function doneCount() { const p = prog(); return ST.filter(s => p.done[s.id]).length; }
/* a guest who signs in keeps the stations they finished */
addEventListener("mwstudent", () => {
  const all = ls(PK) || {}, g = all.guest, k = who();
  if (g && k !== "guest") { const m = all[k] || { done: {} }; Object.keys(g.done || {}).forEach(id => { if (!m.done[id]) m.done[id] = g.done[id]; }); all[k] = m; ls(PK, all); }
  checkServer(); if (VIEW === "menu") menu();
});
function cert() { const s = stu(); if (!s) return null; const c = ls(CK) || {}; return c[nk(s.name) + "|" + s.hour] || null; }
function saveCert(pct, at) {
  const s = stu(); if (!s) return null; const c = ls(CK) || {}, k = nk(s.name) + "|" + s.hour;
  const old = c[k]; if (old && old.pct >= pct) return old;
  c[k] = { at: at || new Date().toISOString(), pct: pct, code: code(s, at) }; ls(CK, c); return c[k];
}
function code(s, at) { let h = 2166136261; const t = nk(s.name) + "|" + s.hour + "|" + String(at || "").slice(0, 10); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return "LS-" + (h >>> 0).toString(36).toUpperCase().slice(0, 6); }
/* certified on another device? the results sheet has a passing row */
let CHECKED = "";
function checkServer() {
  const s = stu(); if (!s || cert() || CHECKED === who() || !window.RESULTS_URL || window.MW_PREVIEW) return; CHECKED = who();
  fetch(RESULTS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "mine", name: s.name, hour: s.hour }) })
    .then(r => r.json()).then(j => {
      if (!j || !j.ok) return;
      const best = (j.rows || []).filter(r => r.id === "lab:/virtual-labs/lab-safety/").map(r => ({ at: r.at, p: Number(r.adj !== "" && r.adj != null ? r.adj : r.score) })).filter(r => r.p >= PASS).sort((a, b) => b.p - a.p)[0];
      if (best) { saveCert(best.p, best.at); if (VIEW === "menu") menu(); }
    }).catch(() => {});
}

/* ---------- read aloud ---------- */
const CAN_SAY = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
function sayBtn(id) { return CAN_SAY ? `<button class="g" type="button" data-say="${id}" aria-label="Read this out loud">🔊 Read to me</button>` : ""; }
function wireSay() {
  app.querySelectorAll("[data-say]").forEach(b => b.onclick = () => {
    const el = $(b.dataset.say); if (!el) return;
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); b.textContent = "🔊 Read to me"; return; }
    const u = new SpeechSynthesisUtterance(el.innerText.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, " ").replace(/\s+/g, " "));
    u.rate = 0.92; u.onend = u.onerror = () => { b.textContent = "🔊 Read to me"; };
    speechSynthesis.speak(u); b.textContent = "⏹ Stop reading";
  });
}
function stopSay() { try { if (CAN_SAY) speechSynthesis.cancel(); } catch (e) {} }

/* ---------- results row: one per test attempt ---------- */
let GS = null, NOTES = "";
function newGS() {
  GS = window.MWGame ? MWGame({ name: "Lab Safety Certification", key: "lsafe", area: "sci", site: "Science Lab",
    where: () => VIEW === "test" && T ? `Test question ${T.i + 1} of ${T.qs.length}` : "Lab Safety stations", notes: () => NOTES }) : null;
  if (GS) GS.box($("save"));
}
newGS();

/* ---------- drawing ---------- */
function symbol(id, label) {
  const blue = id === "eye" || id === "wash";
  const frame = blue ? '<circle cx="50" cy="50" r="46" fill="#1565c0"/>' : '<polygon points="50,5 95,50 50,95 5,50" fill="#fff" stroke="#c62828" stroke-width="7" stroke-linejoin="round"/>';
  const k = "#111", w = "#fff";
  const icon = {
    flame: `<path d="M50 24c7 12 17 18 14 33-2 11-8 17-14 17-9 0-15-7-14-17 1-9 7-12 7-21 4 5 5 10 6 12 3-8 2-16 1-24z" fill="${k}"/><rect x="33" y="76" width="34" height="4" fill="${k}"/>`,
    toxic: `<circle cx="50" cy="40" r="14" fill="${k}"/><rect x="43" y="48" width="14" height="9" rx="2" fill="${k}"/><circle cx="45" cy="39" r="3.6" fill="${w}"/><circle cx="55" cy="39" r="3.6" fill="${w}"/><path d="M33 62l34 16M67 62L33 78" stroke="${k}" stroke-width="6" stroke-linecap="round"/>`,
    corrosive: `<rect x="30" y="22" width="9" height="24" rx="3" fill="${k}" transform="rotate(-35 34 34)"/><circle cx="44" cy="48" r="3" fill="${k}"/><circle cx="46" cy="57" r="3" fill="${k}"/><path d="M26 66h22v8l-4 3 3 3H26z" fill="${k}"/><circle cx="64" cy="46" r="3" fill="${k}"/><circle cx="66" cy="55" r="3" fill="${k}"/><path d="M56 66h20v14H56l4-4-4-3z" fill="${k}"/>`,
    eye: `<rect x="20" y="40" width="26" height="19" rx="9" fill="${w}"/><rect x="54" y="40" width="26" height="19" rx="9" fill="${w}"/><rect x="45" y="45" width="10" height="6" fill="${w}"/><path d="M20 49H12M80 49h8" stroke="${w}" stroke-width="5" stroke-linecap="round"/>`,
    sharp: `<path d="M26 72l30-30 6 6-30 30z" fill="${k}"/><path d="M56 42l22-18-8 20-8 4z" fill="${k}"/>`,
    electric: `<path d="M57 16 31 54h17l-8 32 32-44H55z" fill="${k}"/>`,
    hot: `<rect x="27" y="68" width="46" height="9" rx="2" fill="${k}"/><path d="M38 60c-6-6 6-11 0-18s6-11 0-17M50 60c-6-6 6-11 0-18s6-11 0-17M62 60c-6-6 6-11 0-18s6-11 0-17" stroke="${k}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    wash: `<path d="M26 58c0-5 4-8 9-8h22l10-6c4-2 7 3 4 6l-6 5h4c4 0 4 6 0 6h-2c3 0 3 6 0 6h-2c3 0 3 6 0 6H35c-5 0-9-4-9-9z" fill="${w}"/><path d="M42 22c-3 5-5 7-5 10a5 5 0 0010 0c0-3-2-5-5-10zM58 16c-3 5-5 7-5 10a5 5 0 0010 0c0-3-2-5-5-10z" fill="${w}"/>`
  }[id] || "";
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(label || "Safety symbol")}">${frame}${icon}</svg>`;
}
function kidSvg(on) {
  const has = id => on.has(id), skin = "#e8b48a";
  let s = `<svg viewBox="0 0 200 270" role="img" aria-label="Jordan, dressed with ${on.size ? esc([...on].map(id => CLOSET.find(c => c.id === id).n).join(", ")) : "nothing picked yet"}">`;
  /* hair: loose and long, or tied back */
  s += has("tie") ? `<circle cx="100" cy="58" r="33" fill="#4a2c17"/><circle cx="128" cy="40" r="11" fill="#4a2c17"/><path d="M134 38q18 4 16 26" stroke="#4a2c17" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="131" cy="38" r="4" fill="#e91e63"/>`
    : `<path d="M64 60q0-40 36-40t36 40l6 62q-10 6-16-4l-3-40H81l-3 40q-6 10-16 4z" fill="#4a2c17"/>`;
  s += `<circle cx="100" cy="62" r="28" fill="${skin}"/><circle cx="90" cy="62" r="3" fill="#222"/><circle cx="110" cy="62" r="3" fill="#222"/><path d="M92 75q8 6 16 0" stroke="#7a3d2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  if (has("goggles")) s += `<rect x="78" y="53" width="20" height="16" rx="6" fill="#8fd8ff99" stroke="#00695c" stroke-width="3"/><rect x="102" y="53" width="20" height="16" rx="6" fill="#8fd8ff99" stroke="#00695c" stroke-width="3"/><path d="M72 61h6M122 61h6" stroke="#00695c" stroke-width="3"/>`;
  if (has("shades")) s += `<rect x="80" y="55" width="17" height="11" rx="4" fill="#111"/><rect x="103" y="55" width="17" height="11" rx="4" fill="#111"/><path d="M97 60h6" stroke="#111" stroke-width="2"/>`;
  /* body */
  s += `<rect x="94" y="88" width="12" height="10" fill="${skin}"/>`;
  s += `<path d="M66 102q34-12 68 0l6 78H60z" fill="${has("hoodie") ? "#8e44ad" : "#2f6fde"}"/>`;
  if (has("hoodie")) s += `<path d="M93 100v36M107 100v40" stroke="#f3f3f3" stroke-width="3" stroke-linecap="round"/><circle cx="93" cy="137" r="3" fill="#f3f3f3"/><circle cx="107" cy="141" r="3" fill="#f3f3f3"/>`;
  if (has("apron")) s += `<path d="M78 104h44l4 82H74z" fill="#f5f5f5" stroke="#b0bec5" stroke-width="2"/><path d="M86 104q14-14 28 0" stroke="#b0bec5" stroke-width="3" fill="none"/>`;
  /* arms and hands */
  s += `<path d="M66 106 48 168M134 106l18 62" stroke="${has("hoodie") ? "#8e44ad" : "#2f6fde"}" stroke-width="16" stroke-linecap="round"/>`;
  s += `<circle cx="47" cy="172" r="9" fill="${has("gloves") ? "#4fc3f7" : skin}"/><circle cx="153" cy="172" r="9" fill="${has("gloves") ? "#4fc3f7" : skin}"/>`;
  if (has("bangles")) s += `<circle cx="150" cy="160" r="9" fill="none" stroke="#ffb300" stroke-width="3"/><circle cx="148" cy="154" r="9" fill="none" stroke="#e91e63" stroke-width="3"/>`;
  if (has("soda")) s += `<rect x="40" y="160" width="14" height="24" rx="3" fill="#e53935"/><rect x="40" y="166" width="14" height="5" fill="#fff"/>`;
  /* legs and feet */
  s += `<rect x="72" y="178" width="22" height="64" fill="#37474f"/><rect x="106" y="178" width="22" height="64" fill="#37474f"/>`;
  if (has("shoes")) s += `<path d="M66 242h30v14H62q0-14 4-14zM104 242h30q4 0 4 14h-34z" fill="#263238"/><path d="M66 252h30M104 252h30" stroke="#fff" stroke-width="2"/>`;
  else if (has("flops")) s += `<rect x="64" y="252" width="34" height="5" rx="2" fill="#ff7043"/><rect x="102" y="252" width="34" height="5" rx="2" fill="#ff7043"/><path d="M70 244h22l4 8H66zM108 244h22l4 8h-30z" fill="${skin}"/><path d="M81 244v8M119 244v8" stroke="#ff7043" stroke-width="2"/>`;
  else s += `<path d="M70 244h22l4 10H66zM108 244h22l4 10h-30z" fill="${skin}"/>`;
  return s + "</svg>";
}
function roomSvg() {
  if (innerWidth < 640) return `<div class="roomgrid" role="group" aria-label="Places in the science room">${ROOM.map(r => `<button type="button" class="it" data-r="${r.id}"><span class="em" aria-hidden="true">${r.e}</span>${esc(r.n)}</button>`).join("")}</div>`;
  let s = `<svg viewBox="0 0 664 380" role="group" aria-label="Map of the science room"><rect x="2" y="2" width="660" height="376" rx="14" fill="#f2f6f5" stroke="#94a9a3" stroke-width="3"/>`;
  s += `<rect x="184" y="132" width="296" height="120" rx="10" fill="#cfd8dc"/><text x="332" y="198" text-anchor="middle" style="font:600 16px Lexend,sans-serif;fill:#455a64">Lab tables</text>`;
  ROOM.forEach(r => {
    s += `<g class="it" role="button" tabindex="0" data-r="${r.id}" aria-label="${esc(r.n)}"><rect class="b" x="${r.x}" y="${r.y}" width="136" height="80" rx="12"/>` +
      `<text class="em" x="${r.x + 68}" y="${r.y + 36}" text-anchor="middle">${r.e}</text><text x="${r.x + 68}" y="${r.y + 64}" text-anchor="middle">${esc(r.n)}</text></g>`;
  });
  return s + "</svg>";
}
function sceneSvg() {
  const ob = (id, hit, body) => { const o = SPOT.find(x => x.id === id); return `<g class="ob" role="button" tabindex="0" data-o="${id}" aria-label="${esc(o.n)}">${body}<rect class="hit" x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" rx="10"/></g>`; };
  let s = `<svg viewBox="0 0 800 480" role="group" aria-label="A science lab with two students. Find what's unsafe."><rect width="800" height="330" fill="#e6f0f4"/><rect y="330" width="800" height="150" fill="#d8c8ae"/>`;
  s += `<rect x="300" y="28" width="170" height="92" rx="6" fill="#bfe3ff" stroke="#8aa4b0" stroke-width="4"/><path d="M385 28v92M300 74h170" stroke="#8aa4b0" stroke-width="3"/>`;
  s += ob("ext", [24, 132, 52, 102], `<rect x="36" y="150" width="28" height="76" rx="9" fill="#d32f2f"/><rect x="42" y="140" width="14" height="12" fill="#333"/><path d="M56 144q14 0 14 18" stroke="#333" stroke-width="4" fill="none"/>`);
  s += ob("eyewash", [702, 30, 92, 104], `<rect x="712" y="40" width="72" height="44" rx="6" fill="#2e7d32"/><text x="748" y="58" text-anchor="middle" style="font:700 12px Lexend,sans-serif;fill:#fff">EYE</text><text x="748" y="75" text-anchor="middle" style="font:700 12px Lexend,sans-serif;fill:#fff">WASH</text><path d="M722 110h52l-8 14h-36z" fill="#9e9e9e"/><rect x="744" y="84" width="8" height="26" fill="#9e9e9e"/>`);
  /* student A: goggles on, long loose hair swinging toward the burner */
  s += `<path d="M186 172q30-14 60 0l4 92h-68z" fill="#4f86c6"/>`;
  s += ob("hair", [238, 126, 46, 112], `<path d="M226 112q16 0 18 20l30 98q-10 8-18-6l-24-80z" fill="#5b3a1e"/>`);
  s += ob("face", [186, 108, 50, 56], `<path d="M187 134q-4 30 4 50l8-46z" fill="#5b3a1e"/><circle cx="214" cy="138" r="26" fill="#f1c27d"/><path d="M188 132q2-30 28-30 22 0 26 24-14-14-54 6" fill="#5b3a1e"/><rect x="196" y="130" width="15" height="11" rx="4" fill="#9be3ff" stroke="#00796b" stroke-width="2.5"/><rect x="216" y="130" width="15" height="11" rx="4" fill="#9be3ff" stroke="#00796b" stroke-width="2.5"/><path d="M206 152q8 5 14 0" stroke="#8d4a2a" stroke-width="2" fill="none"/>`);
  /* student B: goggles on the forehead, test tube pointed at student A */
  s += `<path d="M492 172q30-14 60 0l4 92h-68z" fill="#7b5ea7"/><circle cx="522" cy="140" r="26" fill="#a86b3c"/><path d="M496 132q4-28 28-28t26 26q-20-12-54 2" fill="#1e1e1e"/><circle cx="513" cy="142" r="2.8" fill="#111"/><circle cx="532" cy="142" r="2.8" fill="#111"/><path d="M514 154q8 5 14 0" stroke="#3e1f10" stroke-width="2" fill="none"/>`;
  s += ob("forehead", [490, 100, 66, 34], `<rect x="501" y="112" width="18" height="11" rx="4" fill="#9be3ff" stroke="#00796b" stroke-width="2.5"/><rect x="524" y="112" width="18" height="11" rx="4" fill="#9be3ff" stroke="#00796b" stroke-width="2.5"/>`);
  s += `<path d="M496 196 450 204" stroke="#a86b3c" stroke-width="13" stroke-linecap="round"/>`;
  s += ob("tube", [358, 166, 100, 52], `<g transform="rotate(14 410 192)"><rect x="372" y="184" width="76" height="16" rx="8" fill="#e3f2fd" stroke="#78909c" stroke-width="2.5"/><rect x="418" y="186" width="28" height="12" rx="6" fill="#ab47bc"/></g><circle cx="366" cy="178" r="3" fill="#ab47bc"/><circle cx="356" cy="172" r="2.4" fill="#ab47bc"/>`);
  /* bench */
  s += `<rect x="92" y="284" width="616" height="46" fill="#8d6e63"/><rect x="80" y="262" width="640" height="24" rx="4" fill="#5d6d73"/>`;
  s += ob("soda", [100, 210, 52, 60], `<rect x="116" y="226" width="20" height="36" rx="4" fill="#e53935"/><rect x="116" y="236" width="20" height="8" fill="#fff"/>`);
  s += `<rect x="279" y="248" width="30" height="14" rx="3" fill="#555"/><rect x="290" y="214" width="8" height="34" fill="#777"/><path d="M294 214c-12-12-4-26 0-34 4 8 12 22 0 34z" fill="#ff9800"/><path d="M294 212c-5-6-2-12 0-16 2 4 5 10 0 16z" fill="#ffeb3b"/>`;
  s += ob("book", [372, 238, 76, 30], `<rect x="380" y="246" width="60" height="16" rx="2" fill="#fff" stroke="#607d8b" stroke-width="2"/><path d="M388 252h44M388 257h30" stroke="#90a4ae" stroke-width="2"/>`);
  s += ob("nolabel", [444, 210, 40, 56], `<rect x="452" y="226" width="24" height="36" rx="4" fill="#c8e6c9" stroke="#689f38" stroke-width="2"/><rect x="458" y="216" width="12" height="11" fill="#689f38"/>`);
  s += ob("label", [486, 210, 42, 56], `<rect x="494" y="226" width="26" height="36" rx="4" fill="#bbdefb" stroke="#1976d2" stroke-width="2"/><rect x="501" y="216" width="12" height="11" fill="#1976d2"/><rect x="496" y="236" width="22" height="13" fill="#fff"/><text x="507" y="246" text-anchor="middle" style="font:700 8px Lexend,sans-serif;fill:#0d47a1">SALT</text>`);
  s += `<rect x="556" y="244" width="52" height="18" rx="3" fill="#424242"/><path d="M566 244v-20h30v20" fill="#e1f5fe" stroke="#78909c" stroke-width="2"/>`;
  s += `<rect x="650" y="252" width="62" height="12" rx="3" fill="#b0bec5"/><path d="M690 252v-26h-14" stroke="#90a4ae" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  s += ob("cord", [604, 222, 80, 48], `<path d="M608 256c20-4 28-26 46-22s14 20 18 22" stroke="#212121" stroke-width="4" fill="none"/><rect x="666" y="252" width="12" height="7" fill="#212121"/>`);
  s += ob("spill", [304, 388, 152, 46], `<path d="M320 412c4-14 40-18 70-12 30-8 60 4 56 16-4 12-50 12-70 8-30 6-60 0-56-12z" fill="#7fc8f8" opacity=".85"/>`);
  s += ob("bag", [596, 346, 84, 90], `<rect x="608" y="360" width="56" height="64" rx="16" fill="#2e7d32"/><path d="M620 362q16-26 32 0" stroke="#1b5e20" stroke-width="6" fill="none"/><rect x="618" y="388" width="36" height="18" rx="5" fill="#388e3c"/>`);
  return s + "</svg>";
}

/* ---------- views ---------- */
let VIEW = "menu", T = null;
function go(html, view) { stopSay(); VIEW = view; app.innerHTML = html; wireSay(); try { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); } catch (e) { scrollTo(0, 0); } }
function focusFirst(sel) { const el = app.querySelector(sel || "h2"); if (el) { if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); } }

function menu() {
  const p = prog(), n = doneCount(), c = cert(), s = stu();
  const all = n === ST.length;
  let h = "";
  if (c) h += `<section class="card certbanner"><span class="e" aria-hidden="true">🏅</span><div style="flex:1;min-width:220px"><h2 style="font-size:22px">You're Lab Safety Certified!</h2><p class="k" style="margin:2px 0 0">Passed with ${esc(c.pct)}% on ${esc(new Date(c.at).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }))}.${NEXT ? " You can go back to your lab now." : ""}</p></div>` +
    `<div class="row" style="margin:0">${NEXT ? `<a class="btn" href="${esc(NEXT)}">Back to my lab →</a>` : ""}<button class="${NEXT ? "g" : ""}" id="showCert">🖨️ My certificate</button></div></section>`;
  else if (NEXT) h += `<section class="card fb tip" style="margin:0 0 12px"><b>${esc(tw() === "Mr. Walker" ? "Mr. Walker" : "Your teacher")} wants you Lab Safety Certified before you use the virtual labs.</b> Finish the stations and pass the test, and you'll go right back to your lab.</section>`;
  h += `<section class="card"><div class="intro"><div><h2>Earn your Lab Safety Certificate</h2><p style="margin:6px 0 0">Real scientists learn the safety rules before they ever touch a beaker. Do the seven stations in any order, then pass the test with 80% or better.</p>` +
    `<div class="bar" style="--p:${Math.round(100 * n / ST.length)}%" role="progressbar" aria-label="Stations finished" aria-valuemin="0" aria-valuemax="${ST.length}" aria-valuenow="${n}"><i></i></div><span class="k">${n} of ${ST.length} stations done</span></div>` +
    `<div class="k" style="max-width:260px">⏱ About 20 minutes<br>📝 15 test questions<br>🏅 Pass with 12 or more right</div></div>`;
  h += `<div class="stations">${ST.map((st, i) => { const d = p.done[st.id]; return `<button type="button" data-st="${i}" style="--c:${st.c}"><span class="e" aria-hidden="true">${st.e}</span><b>${i + 1}. ${esc(st.t)}</b><small>${esc(st.sub)}</small><span class="st${d ? " ok" : ""}">${d ? "✓ Done" : "Not started"}</span></button>`; }).join("")}</div></section>`;
  h += `<section class="card test"><span class="e" aria-hidden="true">📝</span><div><h2 style="font-size:22px">Certification Test</h2><p class="k" style="margin:4px 0 0">${all ? "15 questions from all seven stations. You need 80% (12 right) to pass. You can try again if you don't pass." : `Finish all seven stations to unlock the test (${ST.length - n} left).`}${!s && all ? " Sign in first so your certificate counts." : ""}</p></div>` +
    `<button id="start" ${all ? "" : "disabled"}>${c ? "Take it again" : "Start the test"}</button></section>`;
  go(h, "menu");
  app.querySelectorAll("[data-st]").forEach(b => b.onclick = () => station(+b.dataset.st));
  $("start").onclick = () => { if (!stu()) { if (window.mwStudent) mwStudent.signIn(); return; } test(); };
  const sc = $("showCert"); if (sc) sc.onclick = () => certificate(c);
}

function stationShell(i, body) {
  const st = ST[i];
  return `<section class="card"><div class="stHead"><span style="font-size:40px" aria-hidden="true">${st.e}</span><div style="flex:1"><span class="k">Station ${i + 1} of ${ST.length}</span><h2>${esc(st.t)}</h2></div><button class="g" id="back">← All stations</button></div>` +
    `<div id="rules${i}"><ul class="rules">${st.rules.map(r => `<li><span class="e" aria-hidden="true">${r[0]}</span><span>${r[1]}</span></li>`).join("")}</ul></div><div class="row" style="margin-top:4px">${sayBtn("rules" + i)}</div>` +
    `<div id="act">${body}</div></section>`;
}
function finishStation(i, first, n, extra) {
  markDone(ST[i].id, first, n);
  const nextI = ST.findIndex((s, j) => j > i && !prog().done[s.id]), any = ST.findIndex(s => !prog().done[s.id]);
  const goNext = nextI >= 0 ? nextI : any;
  $("act").insertAdjacentHTML("beforeend", `<div class="fb ok pop" id="fin"><b class="okt">✓ Station ${i + 1} done!</b> ${first} of ${n} right on the first try.${extra ? " " + extra : ""}</div>
    <div class="row">${goNext >= 0 ? `<button id="nx">Next: ${esc(ST[goNext].t)} →</button>` : `<button id="nx">📝 Go to the test →</button>`}<button class="g" id="mn">All stations</button></div>`);
  $("nx").onclick = () => goNext >= 0 ? station(goNext) : menu();
  $("mn").onclick = menu;
  $("fin").scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
}
function station(i) {
  const id = ST[i].id;
  ({ dress: stDress, equip: stEquip, symbols: stSymbols, chem: stSort, sharp: stSharp, emerg: stEmerg, spot: stSpot })[id](i);
  const b = $("back"); if (b) b.onclick = menu;
  focusFirst("h2");
}

/* station 1 */
function stDress(i) {
  const on = new Set(); let tries = 0;
  go(stationShell(i, `<p class="task">Jordan has a lab today with chemicals and a hot plate. Tap everything Jordan should wear or bring, then press Check.</p>
    <div class="kid" id="kid">${kidSvg(on)}</div><div class="closet" id="closet">${CLOSET.map(c => `<button type="button" data-c="${c.id}" aria-pressed="false"><span class="e" aria-hidden="true">${c.e}</span>${esc(c.n)}</button>`).join("")}</div>
    <div class="row"><button id="chk">Check Jordan</button></div><div id="fb"></div>`), "station");
  app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
    const id = b.dataset.c; on.has(id) ? on.delete(id) : on.add(id); b.setAttribute("aria-pressed", on.has(id)); b.classList.remove("ok", "no");
    $("kid").innerHTML = kidSvg(on);
  });
  $("chk").onclick = () => {
    tries++;
    const miss = CLOSET.filter(c => c.ok && !on.has(c.id)), wrong = CLOSET.filter(c => !c.ok && on.has(c.id));
    app.querySelectorAll("[data-c]").forEach(b => { const c = CLOSET.find(x => x.id === b.dataset.c); b.classList.toggle("ok", on.has(c.id) && !!c.ok); b.classList.toggle("no", on.has(c.id) && !c.ok); });
    if (!miss.length && !wrong.length) {
      $("fb").innerHTML = `<div class="fb ok"><b class="okt">Jordan is ready for the lab!</b> Goggles, apron, gloves, closed shoes and hair tied back.</div>`;
      $("chk").disabled = true; app.querySelectorAll("[data-c]").forEach(b => b.disabled = true);
      finishStation(i, tries === 1 ? 1 : 0, 1, tries === 1 ? "" : `You got it in ${tries} tries.`); return;
    }
    $("fb").innerHTML = `<div class="fb no shake"><b class="not">Not quite.</b><ul style="margin:6px 0 0;padding-left:20px">${wrong.map(c => `<li>${c.e} <b>${esc(c.n)}:</b> ${esc(c.why)}</li>`).join("")}${miss.length ? `<li>Jordan still needs ${miss.length} more thing${miss.length > 1 ? "s" : ""} to be safe.${tries >= 2 ? " Hint: " + esc(miss.map(c => c.n).join(", ")) + "." : ""}</li>` : ""}</ul></div>`;
  };
}

/* station 2 */
function stEquip(i) {
  const qs = shuffle(ROOMQ).slice(0, 6); let k = 0, first = 0, missed = false;
  go(stationShell(i, `<p class="task">Read each problem, then tap the right place on the room map.</p><div class="qhead"><p class="prompt" id="pq"></p><span class="count" id="pc"></span></div><div class="map" id="map">${roomSvg()}</div><div id="fb"></div>`), "station");
  const ask = () => { $("pq").textContent = qs[k].q; $("pc").textContent = `${k + 1} of ${qs.length}`; missed = false; app.querySelectorAll(".it").forEach(g => g.classList.remove("ok", "no")); };
  const pick = id => {
    if (k >= qs.length) return; const q = qs[k], g = app.querySelector(`[data-r="${id}"]`);
    if (id === q.a) {
      g.classList.add("ok"); if (!missed) first++;
      $("fb").innerHTML = `<div class="fb ok"><b class="okt">Right!</b> ${esc(q.why)}</div>`; k++;
      if (k < qs.length) setTimeout(ask, reduce ? 300 : 1100); else { $("pq").textContent = "All done!"; $("pc").textContent = ""; finishStation(i, first, qs.length); }
    } else { g.classList.add("no"); missed = true; const r = ROOM.find(x => x.id === id); $("fb").innerHTML = `<div class="fb no"><b class="not">Not the ${esc(r.n.toLowerCase())}.</b> Try again.</div>`; }
  };
  app.querySelectorAll(".it").forEach(g => { g.onclick = () => pick(g.dataset.r); if (g.tagName !== "BUTTON") g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(g.dataset.r); } }; });
  ask();
}

/* station 3 */
function stSymbols(i) {
  const qs = shuffle(SYMS); let k = 0, first = 0;
  go(stationShell(i, `<div class="symrow" aria-hidden="true">${SYMS.map(s => symbol(s.id, s.n)).join("")}</div><p class="task">What does each symbol mean?</p><div class="qhead"><span></span><span class="count" id="pc"></span></div><div id="q"></div>`), "station");
  const ask = () => {
    const s = qs[k], opts = shuffle([s].concat(shuffle(SYMS.filter(x => x.id !== s.id)).slice(0, 3)));
    $("pc").textContent = `${k + 1} of ${qs.length}`;
    $("q").innerHTML = `<div class="sym">${symbol(s.id, "Symbol " + (k + 1))}</div><div class="opts">${opts.map(o => `<button type="button" data-o="${o.id}"><b>${esc(o.n)}</b>: ${esc(o.m)}</button>`).join("")}</div><div id="fb"></div>`;
    let wrong = false;
    $("q").querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
      if (b.dataset.o === s.id) {
        b.classList.add("ok"); $("q").querySelectorAll("[data-o]").forEach(x => x.disabled = true); if (!wrong) first++;
        $("fb").innerHTML = `<div class="fb ok"><b class="okt">Yes: ${esc(s.n)}.</b></div><div class="row"><button id="nq">${k + 1 < qs.length ? "Next symbol →" : "Finish"}</button></div>`;
        $("nq").onclick = () => { k++; if (k < qs.length) { ask(); $("q").querySelector("button").focus(); } else { $("q").innerHTML = ""; $("pc").textContent = ""; finishStation(i, first, qs.length); } };
        $("nq").focus();
      } else { b.classList.add("no"); b.disabled = true; wrong = true; }
    });
  };
  ask();
}

/* station 4 */
function stSort(i) {
  const qs = shuffle(SORT).slice(0, 10); let k = 0, first = 0;
  go(stationShell(i, `<p class="task">Safe or not safe? Sort each lab move.</p><div class="qhead"><span></span><span class="count" id="pc"></span></div><div id="q"></div>`), "station");
  const ask = () => {
    const c = qs[k]; $("pc").textContent = `${k + 1} of ${qs.length}`;
    $("q").innerHTML = `<div class="sortcard"><span class="e" aria-hidden="true">${c.e}</span>${esc(c.t)}</div><div class="two"><button type="button" class="safe" data-v="1">✅ Safe</button><button type="button" class="bad" data-v="0">⛔ Not safe</button></div><div id="fb"></div>`;
    $("q").querySelectorAll("[data-v]").forEach(b => b.onclick = () => {
      const ok = +b.dataset.v === c.s; if (ok) first++;
      $("q").querySelectorAll("[data-v]").forEach(x => x.disabled = true);
      $("fb").innerHTML = `<div class="fb ${ok ? "ok" : "no"}"><b class="${ok ? "okt" : "not"}">${ok ? "Right" : "Not quite"}: that's ${c.s ? "safe" : "not safe"}.</b> ${esc(c.why)}</div><div class="row"><button id="nq">${k + 1 < qs.length ? "Next →" : "Finish"}</button></div>`;
      $("nq").onclick = () => { k++; if (k < qs.length) { ask(); $("q").querySelector("button").focus(); } else { $("q").innerHTML = ""; $("pc").textContent = ""; finishStation(i, first, qs.length); } };
      $("nq").focus();
    });
  };
  ask();
}

/* station 5 */
function stSharp(i) {
  const mix = shuffle(ORDER.map((t, n) => ({ t, n }))); let picked = [], first = 0, n = 1 + SHARPQ.length, tries = 0;
  go(stationShell(i, `<p class="task">A beaker just broke on the floor. Tap the steps in the order they should happen.</p><div class="steps" id="steps"></div><div class="row"><button id="chk" disabled>Check my order</button><button class="g" id="clr">Start over</button></div><div id="fb"></div><div id="q2"></div>`), "station");
  const draw = () => {
    $("steps").innerHTML = mix.map(m => { const at = picked.indexOf(m.n); return `<button type="button" data-n2="${m.n}" ${at >= 0 ? `data-n="${at + 1}"` : ""} aria-label="${esc(m.t)}${at >= 0 ? ", step " + (at + 1) : ""}"><span class="n">${at >= 0 ? at + 1 : "?"}</span>${esc(m.t)}</button>`; }).join("");
    $("steps").querySelectorAll("[data-n2]").forEach(b => b.onclick = () => { const v = +b.dataset.n2; if (picked.includes(v)) picked = picked.filter(x => x !== v); else picked.push(v); draw(); $("chk").disabled = picked.length !== ORDER.length; app.querySelector(`[data-n2="${v}"]`).focus(); });
  };
  draw();
  $("clr").onclick = () => { picked = []; draw(); $("chk").disabled = true; };
  $("chk").onclick = () => {
    tries++;
    if (picked.every((v, j) => v === j)) {
      if (tries === 1) first++;
      $("fb").innerHTML = `<div class="fb ok"><b class="okt">That's the safe order.</b> You tell, keep people back, and let the teacher clean it up.</div>`;
      $("chk").disabled = true; $("clr").disabled = true; $("steps").querySelectorAll("button").forEach(b => b.disabled = true);
      picks(0);
    } else $("fb").innerHTML = `<div class="fb no shake"><b class="not">Not yet.</b> The first step is always to stop and tell the teacher. Never touch broken glass with your hands. Try again.</div>`;
  };
  const picks = k => {
    if (k >= SHARPQ.length) { finishStation(i, first, n); return; }
    const q = SHARPQ[k], opts = shuffle(q.o.map((t, j) => ({ t, j })));
    $("q2").innerHTML = `<p class="prompt">${esc(q.q)}</p><div class="opts">${opts.map(o => `<button type="button" data-j="${o.j}">${esc(o.t)}</button>`).join("")}</div><div id="fb2"></div>`;
    let wrong = false;
    $("q2").querySelectorAll("[data-j]").forEach(b => b.onclick = () => {
      if (+b.dataset.j === 0) {
        b.classList.add("ok"); $("q2").querySelectorAll("[data-j]").forEach(x => x.disabled = true); if (!wrong) first++;
        $("fb2").innerHTML = `<div class="fb ok"><b class="okt">Right.</b> ${esc(q.why)}</div><div class="row"><button id="nq">${k + 1 < SHARPQ.length ? "Next →" : "Finish"}</button></div>`;
        $("nq").onclick = () => { $("q2").innerHTML = ""; picks(k + 1); const f = $("q2").querySelector("button"); if (f) f.focus(); }; $("nq").focus();
      } else { b.classList.add("no"); b.disabled = true; wrong = true; }
    });
    if (k === 0) $("q2").querySelector("button").focus();
  };
}

/* station 6 */
function stEmerg(i) {
  const qs = shuffle(EMERG); let k = 0, first = 0;
  go(stationShell(i, `<p class="task">What should you do first?</p><div class="qhead"><span></span><span class="count" id="pc"></span></div><div id="q"></div>`), "station");
  const ask = () => {
    const q = qs[k], opts = shuffle(q.o.map((t, j) => ({ t, j }))); $("pc").textContent = `${k + 1} of ${qs.length}`;
    $("q").innerHTML = `<p class="qtext">🚨 ${esc(q.q)}</p><div class="opts">${opts.map(o => `<button type="button" data-j="${o.j}">${esc(o.t)}</button>`).join("")}</div><div id="fb"></div>`;
    let wrong = false;
    $("q").querySelectorAll("[data-j]").forEach(b => b.onclick = () => {
      if (+b.dataset.j === 0) {
        b.classList.add("ok"); $("q").querySelectorAll("[data-j]").forEach(x => x.disabled = true); if (!wrong) first++;
        $("fb").innerHTML = `<div class="fb ok"><b class="okt">Right.</b> ${esc(q.why)}</div><div class="row"><button id="nq">${k + 1 < qs.length ? "Next →" : "Finish"}</button></div>`;
        $("nq").onclick = () => { k++; if (k < qs.length) { ask(); $("q").querySelector("button").focus(); } else { $("q").innerHTML = ""; $("pc").textContent = ""; finishStation(i, first, qs.length); } };
        $("nq").focus();
      } else { b.classList.add("no"); b.disabled = true; wrong = true; $("fb").innerHTML = `<div class="fb no"><b class="not">Not the first thing to do.</b> Try again.</div>`; }
    });
  };
  ask();
}

/* station 7 */
function stSpot(i) {
  const H = SPOT.filter(o => o.h), found = new Set(); let safeTaps = 0, gaveUp = false;
  go(stationShell(i, `<p class="task">Tap the 8 unsafe things in this lab. <span class="count" id="pc">0 of 8 found</span></p><div class="scene" id="scene">${sceneSvg()}</div><div id="fb"></div><div class="row"><button class="g" id="hint">💡 Hint</button><button class="g" id="give">Show me the rest</button></div><ul class="found-list" id="list"></ul>`), "station");
  const list = () => { $("list").innerHTML = H.filter(o => found.has(o.id)).map(o => `<li>⛔ <b>${esc(o.n[0].toUpperCase() + o.n.slice(1))}:</b> ${esc(o.why)} <i>Fix: ${esc(o.fix)}</i></li>`).join(""); $("pc").textContent = `${found.size} of 8 found`; };
  const tap = id => {
    const o = SPOT.find(x => x.id === id), g = app.querySelector(`[data-o="${id}"]`);
    if (!o.h) { g.classList.add("safe"); safeTaps++; $("fb").innerHTML = `<div class="fb tip"><b>That one's safe.</b> ${esc(o.why)}</div>`; return; }
    if (found.has(id)) return;
    found.add(id); g.classList.add("found"); g.setAttribute("aria-label", o.n + ", found");
    $("fb").innerHTML = `<div class="fb ok pop"><b class="okt">Hazard found: ${esc(o.n)}.</b> ${esc(o.why)}</div>`; list();
    if (found.size === H.length) done();
  };
  const done = () => {
    $("hint").disabled = $("give").disabled = true;
    const first = gaveUp ? found.size : H.length;
    finishStation(i, Math.max(0, first - Math.max(0, safeTaps - 2)), H.length, gaveUp ? "Look over the list of hazards below." : "You found them all!");
  };
  app.querySelectorAll(".ob").forEach(g => { g.onclick = () => tap(g.dataset.o); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(g.dataset.o); } }; });
  $("hint").onclick = () => { const left = H.filter(o => !found.has(o.id)); if (!left.length) return; const o = left[Math.floor(Math.random() * left.length)]; const area = { soda: "on the left end of the table", hair: "near the burner flame", forehead: "on the student on the right", tube: "in the right student's hand", cord: "near the sink", nolabel: "with the bottles on the table", spill: "on the floor", bag: "on the floor" }[o.id]; $("fb").innerHTML = `<div class="fb tip">💡 Look ${area}.</div>`; };
  $("give").onclick = () => { gaveUp = true; H.forEach(o => { if (!found.has(o.id)) { found.add(o.id); const g = app.querySelector(`[data-o="${o.id}"]`); g.classList.add("found"); } }); list(); $("fb").innerHTML = ""; done(); };
}

/* ---------- test ---------- */
function test() {
  let qs = [];
  Object.keys(PICK).forEach(st => { qs = qs.concat(shuffle(BANK.filter(b => b[0] === st)).slice(0, PICK[st])); });
  qs = shuffle(qs).map(b => ({ st: b[0], q: b[1], right: b[2][0], o: shuffle(b[2]), why: b[3] }));
  if (GS && GS.used) newGS(); if (GS) GS.used = true;
  T = { qs, i: 0, ans: [], t0: Date.now() };
  ask();
}
function ask() {
  const q = T.qs[T.i];
  go(`<section class="card"><div class="qhead"><h2 style="font-size:22px">📝 Certification Test</h2><span class="count">Question ${T.i + 1} of ${T.qs.length}</span></div>
    <div class="bar" style="--p:${Math.round(100 * T.i / T.qs.length)}%"><i></i></div>
    <div id="qq"><p class="qtext">${esc(q.q)}</p></div><div class="row" style="margin-top:0">${sayBtn("qq")}</div>
    <div class="opts" role="radiogroup" aria-label="Answer choices">${q.o.map((o, j) => `<button type="button" role="radio" aria-checked="false" data-j="${j}">${esc(o)}</button>`).join("")}</div>
    <div class="row"><button id="nx" disabled>${T.i + 1 < T.qs.length ? "Next question →" : "Finish the test"}</button><button class="g" id="quit">Stop the test</button></div></section>`, "test");
  let pick = -1;
  app.querySelectorAll("[data-j]").forEach(b => b.onclick = () => { pick = +b.dataset.j; app.querySelectorAll("[data-j]").forEach(x => { const on = x === b; x.setAttribute("aria-checked", on); x.style.borderColor = on ? "#0b6e63" : ""; x.style.boxShadow = on ? "inset 0 0 0 2px #0b6e63" : ""; }); $("nx").disabled = false; });
  $("nx").onclick = () => {
    const ok = q.o[pick] === q.right; T.ans.push({ q, a: q.o[pick], ok });
    if (GS) GS.answer("Safety: " + byId(q.st).t, ok);
    T.i++; if (T.i < T.qs.length) { ask(); focusFirst(".qtext"); } else result();
  };
  $("quit").onclick = () => { if (confirm("Stop the test? Your answers so far won't count.")) menu(); };
}
function result() {
  const n = T.qs.length, r = T.ans.filter(a => a.ok).length, pct = Math.round(100 * r / n), pass = pct >= PASS, mins = Math.max(1, Math.round((Date.now() - T.t0) / 60000));
  const miss = T.ans.filter(a => !a.ok);
  NOTES = `Lab Safety Certification test: ${r} of ${n} right (${pct}%), ${pass ? "PASSED" : "not passed yet"} · ${mins} min\nStations: ` +
    ST.map(s => { const d = prog().done[s.id]; return s.t + (d ? ` ${d.first}/${d.n} first try` : " (not done)"); }).join("; ") +
    (miss.length ? "\nMissed:\n" + miss.map(a => `- ${a.q.q} Answered: ${a.a}. Right: ${a.q.right}.`).join("\n") : "");
  if (GS) GS.run(pass ? `Passed ${r}/${n} (${pct}%)` : `Not yet ${r}/${n} (${pct}%)`);
  if (pass) { const s = stu(); if (s) saveCert(pct, new Date().toISOString()); }
  go(`<section class="card" style="text-align:center"><div style="font-size:60px" aria-hidden="true">${pass ? "🏅" : "💪"}</div><h2 style="font-size:30px">${r} of ${n} right (${pct}%)</h2>
    <p style="font-size:18px">${pass ? "You passed! One last step: sign the safety pledge to get your certificate." : `You need ${Math.ceil(n * PASS / 100)} right to pass. Look over what you missed, review those stations, and try again. You'll get new questions.`}</p>
    <div class="row" style="justify-content:center">${pass ? `<button id="pl">✍️ Sign the pledge →</button>` : `<button id="again">Try the test again</button><button class="g" id="mn">Review the stations</button>`}</div></section>
    ${miss.length ? `<section class="card" style="margin-top:12px"><h3>${pass ? "Questions to look over" : "What you missed"}</h3><ul class="miss">${miss.map(a => `<li><b>${esc(a.q.q)}</b><br>You picked: ${esc(a.a)}<br><span style="color:var(--ok);font-weight:600">Right answer: ${esc(a.q.right)}</span><br><span class="k">${esc(a.q.why)} (Station: ${esc(byId(a.q.st).t)})</span></li>`).join("")}</ul></section>` : ""}`, "result");
  if (pass) $("pl").onclick = pledge; else { $("again").onclick = test; $("mn").onclick = menu; }
  focusFirst("h2");
}
function pledge() {
  go(`<section class="card"><h2>✍️ My Lab Safety Pledge</h2><p>Read each promise and check the box. These are the rules every scientist in this room follows.</p>
    <div class="pledge">${PLEDGE.map((p, j) => `<label><input type="checkbox" data-p="${j}"><span>${esc(p)}</span></label>`).join("")}</div>
    <div class="row"><button id="sign" disabled>Get my certificate 🏅</button></div></section>`, "pledge");
  const boxes = [...app.querySelectorAll("[data-p]")];
  boxes.forEach(b => b.onchange = () => { $("sign").disabled = !boxes.every(x => x.checked); });
  $("sign").onclick = () => {
    NOTES += "\nSafety pledge: all " + PLEDGE.length + " promises checked.";
    if (GS) GS.run("Signed the safety pledge");
    const c = cert() || saveCert(Math.round(100 * T.ans.filter(a => a.ok).length / T.qs.length));
    certificate(c, true);
  };
  focusFirst("h2");
}
function certificate(c, fresh) {
  const s = stu(); if (!s || !c) return menu();
  const d = new Date(c.at).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  const seal = `<svg class="seal" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#f2b632" stroke="#b8860b" stroke-width="4"/><circle cx="50" cy="50" r="36" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><text x="50" y="46" text-anchor="middle" style="font:700 12px Fredoka,sans-serif;fill:#5a3d00">LAB</text><text x="50" y="60" text-anchor="middle" style="font:700 12px Fredoka,sans-serif;fill:#5a3d00">SAFE</text></svg>`;
  go(`${fresh ? `<div class="fb ok noprint pop"><b class="okt">🎉 Congratulations, ${esc(s.name.split(" ")[0])}!</b> You're Lab Safety Certified. ${esc(tw() === "Mr. Walker" ? "Mr. Walker" : "Your teacher")} can see it in the results.</div>` : ""}
    <div class="cert" id="cert">${seal}<div style="font-size:42px" aria-hidden="true">🥽🔬🧪</div><p class="sm" style="letter-spacing:.15em;text-transform:uppercase">Walker Labs</p><h2>Lab Safety Certificate</h2>
    <p>This certifies that</p><div class="nm">${esc(s.name)}</div><p>${esc(s.grade)}th grade · ${esc(s.hour)} hour</p>
    <p>completed all seven lab safety stations, passed the Lab Safety Certification test with <b>${esc(c.pct)}%</b>, and signed the safety pledge.</p>
    <ul class="skills">${ST.map(st => `<li>${st.e} ${esc(st.t)}</li>`).join("")}</ul>
    <div class="sig"><div>Date: ${esc(d)}</div><div>Teacher signature</div></div><p class="sm" style="margin-top:12px">Certificate ${esc(c.code)}</p></div>
    <div class="row noprint" style="justify-content:center"><button id="pr">🖨️ Print my certificate</button>${NEXT ? `<a class="btn g" href="${esc(NEXT)}">Back to my lab →</a>` : `<a class="btn g" href="/virtual-labs/">Go to the virtual labs →</a>`}<button class="g" id="mn">Lab Safety home</button></div>`, "cert");
  $("pr").onclick = () => print(); $("mn").onclick = menu;
}

menu();
setTimeout(checkServer, 800);
})();

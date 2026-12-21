/* Microscope Simulator (Walker Labs). One page, no server file. Scores go through /shared/game-save.js (MWGame).
   Slide coordinates are in micrometers (µm). The eyepiece view draws the slide turned 180°, like a real compound microscope. */
"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
function hh(a, b, c) { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul((c | 0) + 7, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }

/* ---------- progress on this device ---------- */
const SKEY = "mwScope1";
let P = (() => { try { return JSON.parse(localStorage.getItem(SKEY) || "null") || {}; } catch (e) { return {}; } })();
P.rec = P.rec || {}; P.lic = P.lic || 0; P.parts = P.parts || 0; P.mys = P.mys || 0; P.seen = P.seen || [];
function keep() { try { localStorage.setItem(SKEY, JSON.stringify(P)); } catch (e) { /* sketches can fill storage: drop pictures and try again */ try { const q = JSON.parse(JSON.stringify(P)); Object.values(q.rec).forEach(r => delete r.img); localStorage.setItem(SKEY, JSON.stringify(q)); } catch (e2) {} } }
function totalStars() { return (P.lic || 0) + (P.parts || 0) + (P.mys || 0) + Object.keys(P.rec).length; }

let modeName = "Modes";
const GS = MWGame({ name: "Microscope Simulator", key: "scope", area: "sci", site: "Science Lab",
  where: () => modeName + (S.slide ? " · " + SL[S.slide].n : ""),
  notes: () => { const r = Object.keys(P.rec).map(k => { const x = P.rec[k]; return `${SL[k] ? SL[k].n : k} (${x.mag}×): ${x.sees || "no checklist"}; questions ${x.q || ""}`; }); return r.length ? "Microscope observations:\n" + r.join("\n") : ""; } });
GS.box($("save"));
function miss(q, right, wrong, why, std) { return window.MWExplain ? MWExplain.wrong({ q, answer: right, wrong: [].concat(wrong), why, std, area: "sci", from: "Microscope Simulator" }) : `<p>The answer is: <b>${esc(right)}</b>. ${esc(why)}</p>`; }

/* ---------- microscope ---------- */
const EYE = 10;
const OBJ = [ { m: 4, fov: 4500, dof: 1, zo: 0, lim: 30, loss: 1.15, c: "#c92a2a" },
              { m: 10, fov: 1800, dof: 2.6, zo: 0.5, lim: 9, loss: 1, c: "#e0a100" },
              { m: 40, fov: 450, dof: 7, zo: -0.4, lim: 2.2, loss: 0.8, c: "#2f6fde" } ];
const ZF = 40.6, ZMAX = 60;
const S = { slide: null, prep: {}, clipped: false, lamp: false, dia: 3, oi: 0, z: 10, cx: 0, cy: 0, broken: false, orgs: [], t: 0, slow: false, hook: null, sharpMax: {} };
function fp() { return ZF + OBJ[S.oi].zo; }
function blurPx() { return Math.min(22, Math.abs(S.z - fp()) * OBJ[S.oi].dof * 1.6) + (S.prep.thick ? 2.4 : 0); }
function sharp() { return Math.abs(S.z - fp()) * OBJ[S.oi].dof * 1.6 < 1.2; }
function bright() { return S.lamp ? (0.45 + 0.15 * S.dia) * OBJ[S.oi].loss : 0; }
function lightState() { const b = bright(); return !S.lamp ? "off" : b < 0.8 ? "dim" : b > 1.22 ? "bright" : "good"; }
function mag() { return EYE * OBJ[S.oi].m; }

/* ---------- slides ---------- */
const SL = {
 e: { n: "Letter e (newspaper)", i: "🔤", kind: "prepared", std: "6.LS1.1", bg: "#f3eee0", blurb: "A tiny letter cut from a newspaper. The classic first slide.",
   see: [["The e looks upside down and backward", 1], ["Paper fibers show up at higher power", 1], ["The letter is made of cells", 0]], q: [] },
 cork: { n: "Cork (thin slice)", i: "🍾", kind: "prepared", std: "6.LS1.1", bg: "#f4ecdc", blurb: "What Robert Hooke looked at in 1665 when he named cells.",
   see: [["Many tiny empty boxes", 1], ["Cell walls with nothing inside", 1], ["A nucleus in every box", 0], ["Green chloroplasts", 0]],
   q: [ { q: "In 1665 Robert Hooke looked at a thin slice of cork. What did he see?", a: ["Tiny empty boxes, which he named cells", "Swimming animals", "Crystals of salt", "Green chloroplasts"], why: "Hooke thought the little boxes looked like the small rooms monks lived in, called cells.", std: "6.LS1.1" },
        { q: "Why are the cork cells empty?", a: ["Cork is dead tree bark, so only the stiff cell walls are left", "The microscope is too weak to show the insides", "Cork cells never had anything inside", "The stain washed the insides out"], why: "Cork cells die and their insides break down. The tough cell walls stay behind.", std: "6.LS1.2" } ] },
 onion: { n: "Onion skin", i: "🧅", kind: "wet", std: "6.LS1.2", bg: "#f7f3e6", stain: "iodine", blurb: "Peel the see-through skin from inside an onion layer.",
   see: [["Brick-shaped cells lined up in rows", 1], ["A cell wall around each cell", 1], ["A dark nucleus in each cell", 1], ["Green chloroplasts", 0], ["Cells swimming around", 0]],
   q: [ { q: "Why don't onion skin cells have chloroplasts?", a: ["The onion bulb grows underground, away from light", "Onions are not made of cells", "The stain removed them", "Onion cells are animal cells"], why: "Chloroplasts capture sunlight to make food. The bulb grows in the dark soil, so its cells don't need them.", std: "6.LS1.2" },
        { q: "At 100×, the field of view is about 1,800 µm across. About 8 onion cells fit end to end across it. About how long is one onion cell?", a: ["About 225 µm", "About 1,800 µm", "About 8 µm", "About 25 µm"], why: "1,800 µm ÷ 8 cells ≈ 225 µm per cell.", std: "6.LS1.1" } ] },
 elodea: { n: "Elodea leaf (pond plant)", i: "🌿", kind: "wet", std: "6.LS1.2", bg: "#eef5e2", stain: "water", blurb: "One tiny leaf from a water plant. It's only two cells thick.",
   see: [["A cell wall around each cell", 1], ["Many green chloroplasts", 1], ["Chloroplasts slowly moving inside the cells (at 400×)", 1], ["Round cells with no wall", 0], ["No cells at all", 0]],
   q: [ { q: "What are the small green ovals inside each Elodea cell?", a: ["Chloroplasts, where the plant makes food from sunlight", "Nuclei that control the cell", "Air bubbles", "Red blood cells"], why: "Chloroplasts hold chlorophyll, the green pigment that captures sunlight for photosynthesis.", std: "6.LS1.2" },
        { q: "At 400× the chloroplasts slowly moved around the edge of each cell. What is the best explanation?", a: ["The cell is alive and its cytoplasm is moving", "The microscope is shaking", "The chloroplasts are tiny animals", "The water is boiling"], why: "This movement is called cytoplasmic streaming. It only happens in living cells.", std: "6.LS1.1" } ] },
 cheek: { n: "Cheek cells", i: "😮", kind: "wet", std: "6.LS1.2", bg: "#eef1f6", stain: "blue", blurb: "Your own cells, gently scraped from the inside of your cheek.",
   see: [["Flat, rounded cells with uneven edges", 1], ["A dark nucleus in each cell", 1], ["A thick cell wall", 0], ["Green chloroplasts", 0]],
   q: [ { q: "Why are cheek cells rounded and uneven instead of brick-shaped like onion cells?", a: ["They have a flexible cell membrane and no cell wall", "They have a thicker cell wall", "They are dead cells", "The coverslip squished them into boxes"], why: "Animal cells have no stiff cell wall, so their shape can bend and change.", std: "6.LS1.2" },
        { q: "Why do we add methylene blue stain to cheek cells?", a: ["The cells are almost clear, so the stain adds color and contrast", "It makes the cells bigger", "It keeps the cells alive", "It turns them into plant cells"], why: "Stain soaks into cell parts, especially the nucleus, so they stand out.", std: "6.LS1.1" },
        { q: "At 400×, the field of view is about 450 µm across. About 7 cheek cells fit across it. About how wide is one cheek cell?", a: ["About 65 µm", "About 450 µm", "About 7 µm", "About 3,000 µm"], why: "450 µm ÷ 7 cells ≈ 64 µm per cell.", std: "6.LS1.1" } ] },
 pond: { n: "Pond water", i: "🦠", kind: "wet", std: "6.LS1.1", bg: "#edf3e5", stain: "water", blurb: "A drop from the bottom of a pond, full of tiny living things.",
   see: [["Living things moving on their own", 1], ["Some living things that are only one cell", 1], ["Green chloroplasts in some of them", 1], ["Brick-shaped onion cells", 0]],
   q: [ { q: "A paramecium swims, eats, and gets rid of waste, all as just one cell. A living thing made of one cell is…", a: ["Unicellular", "Multicellular", "Nonliving", "A tissue"], why: "Uni means one. A whole living thing can be a single cell.", std: "6.LS1.1" },
        { q: "Volvox is a green ball made of hundreds of cells living and working together. Volvox is made of…", a: ["Many cells", "One cell", "No cells", "Salt crystals"], why: "Each tiny green dot on the ball is one cell. Together they make one living colony.", std: "6.LS1.1" },
        { q: "The euglena is green and has a red eyespot. What do its green chloroplasts let it do?", a: ["Make its own food from sunlight", "See in the dark", "Swim faster", "Turn into a plant"], why: "Like plants, euglena uses chloroplasts for photosynthesis. Its eyespot helps it find light.", std: "6.LS1.2" } ] },
 blood: { n: "Human blood", i: "🩸", kind: "prepared", std: "6.LS1.2", bg: "#f6eeee", blurb: "A thin, stained smear of blood on a glass slide.",
   see: [["Many small round red cells with pale centers", 1], ["A few bigger cells with a purple nucleus", 1], ["Red cells with a nucleus", 0], ["Cell walls", 0]],
   q: [ { q: "Red blood cells have no nucleus and are shaped like a flexible disk. What job is that shape built for?", a: ["Carrying oxygen and squeezing through tiny blood vessels", "Making food from sunlight", "Holding up the body like bones", "Sending messages like nerves"], why: "More room for oxygen-carrying hemoglobin, and the bendy disk fits through capillaries.", std: "6.LS1.2" },
        { q: "Why do you need the 40× objective (400× total) to see red blood cells clearly?", a: ["They are only about 7 to 8 µm across", "They move too fast at low power", "They are hiding under the white cells", "Low power only works on plant cells"], why: "At 40× total they are smaller than a dot. Higher power makes tiny cells big enough to see.", std: "6.LS1.1" } ] },
 muscle: { n: "Skeletal muscle", i: "💪", kind: "prepared", std: "6.LS1.3", bg: "#f7eef2", blurb: "A stained slice of muscle tissue from an arm or leg.",
   see: [["Long fibers lying side by side", 1], ["Thin stripes across the fibers (at 400×)", 1], ["Several nuclei along each fiber", 1], ["Green chloroplasts", 0]],
   q: [ { q: "This slide shows many muscle cells working together to do one job. A group of similar cells doing one job is called a…", a: ["Tissue", "Organ", "Organ system", "Organism"], why: "Cells make tissues, tissues make organs, organs make organ systems.", std: "6.LS1.3" },
        { q: "Which list goes from smallest to largest?", a: ["Cell → tissue → organ → organ system", "Organ → cell → tissue → organ system", "Tissue → cell → organ system → organ", "Organ system → organ → tissue → cell"], why: "Muscle cells form muscle tissue, which forms a muscle (an organ), which is part of the muscular system.", std: "6.LS1.3" } ] },
 salt: { n: "Table salt", i: "🧂", kind: "dry", std: "6.LS1.1", bg: "#f2f2ee", blurb: "A few salt grains on a dry slide. Is it made of cells?",
   see: [["Clear, cube-shaped crystals", 1], ["No cells at any magnification", 1], ["A nucleus inside each crystal", 0], ["Cell walls", 0]],
   q: [ { q: "Salt grains look like clear cubes at every magnification, with no walls, membranes, or nuclei. What does that show?", a: ["Salt is not living and is not made of cells", "Salt cells are too small to see", "Salt is a plant", "Salt is made of one cell"], why: "Living things are made of one or more cells. Salt is a crystal, not a living thing.", std: "6.LS1.1" },
        { q: "How can a microscope help you decide whether something is or was living?", a: ["Look for cells: living things are made of one or more cells", "Check if it is green", "See if it is bigger than 1 cm", "Check if it is shiny"], why: "Cells are the evidence. This is part of the cell theory.", std: "6.LS1.1" } ] }
};
const ORDER = ["e", "cork", "onion", "elodea", "cheek", "pond", "blood", "muscle", "salt"];

/* each draw runs in slide coordinates (µm); v = {x0,y0,x1,y1,s,t,p}; lw(px) gives a line width that stays px wide */
function inBox(v, x, y, r) { return x + r > v.x0 && x - r < v.x1 && y + r > v.y0 && y - r < v.y1; }
function wob(a, seed, k1, k2) { return 1 + k1 * Math.sin(3 * a + seed) + k2 * Math.sin(7 * a + seed * 2.3); }
function inBlob(x, y, rx, ry, seed) { const a = Math.atan2(y / ry, x / rx), d = Math.hypot(x / rx, y / ry); return d < wob(a, seed, 0.1, 0.05); }
function blobPath(ctx, rx, ry, seed, n = 90) { ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, w = wob(a, seed, 0.1, 0.05); ctx.lineTo(Math.cos(a) * rx * w, Math.sin(a) * ry * w); } ctx.closePath(); }
const SPEC = {
 e(ctx, v) {
  if (v.s > 0.15) { const g = 70; ctx.lineCap = "round";
   for (let j = Math.floor(v.y0 / g); j <= Math.ceil(v.y1 / g); j++) for (let i = Math.floor(v.x0 / g); i <= Math.ceil(v.x1 / g); i++) for (let k = 0; k < 2; k++) {
    const x = (i + hh(i, j, k)) * g, y = (j + hh(j, i, k + 5)) * g, a = hh(i, j, k + 9) * Math.PI, L = 60 + hh(i, j, k + 3) * 220;
    ctx.strokeStyle = `rgba(190,172,135,${0.25 + hh(i, j, k + 4) * 0.3})`; ctx.lineWidth = 5 + hh(j, i, k) * 9;
    ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * L / 2, y - Math.sin(a) * L / 2); ctx.quadraticCurveTo(x + 20, y - 15, x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2); ctx.stroke(); } }
  ctx.fillStyle = "#1d1b1a"; ctx.font = "bold 1500px Georgia, 'Times New Roman', serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("e", 0, -60);
 },
 cork(ctx, v) {
  const RX = 1500, RY = 1000, sd = 1.7;
  ctx.save(); blobPath(ctx, RX, RY, sd); ctx.fillStyle = "#e2cda6"; ctx.fill(); ctx.clip();
  const R = 21, dx = R * 1.5, dy = R * Math.sqrt(3);
  ctx.beginPath();
  for (let i = Math.floor(Math.max(v.x0, -RX * 1.2) / dx) - 1; i <= Math.ceil(Math.min(v.x1, RX * 1.2) / dx) + 1; i++)
   for (let j = Math.floor(Math.max(v.y0, -RY * 1.2) / dy) - 1; j <= Math.ceil(Math.min(v.y1, RY * 1.2) / dy) + 1; j++) {
    const cx = i * dx, cy = j * dy + (i & 1 ? dy / 2 : 0); if (!inBlob(cx, cy, RX * 1.05, RY * 1.05, sd)) continue;
    for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2, jx = (hh(i * 2 + (k % 6), j, 1) - 0.5) * 5, jy = (hh(i, j * 2 + (k % 6), 2) - 0.5) * 5, px = cx + Math.cos(a) * R + jx, py = cy + Math.sin(a) * R + jy; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }
  ctx.strokeStyle = "#7a5228"; ctx.lineWidth = Math.max(3.2, 0.7 / v.s); ctx.stroke();
  if (v.s > 0.45) { ctx.fillStyle = "rgba(255,250,240,.35)"; ctx.fill(); }
  ctx.restore();
 },
 onion(ctx, v) {
  const p = v.p, st = p.stain === "iodine", W = 220, H = 46, RX = 1150, RY = 800, sd = 4.1;
  const wall = st ? "#97661c" : "rgba(115,118,108,.32)", fill = st ? "rgba(232,194,96,.38)" : "rgba(255,255,255,.12)", nuc = st ? "#6e420d" : "rgba(110,112,104,.28)";
  ctx.save(); blobPath(ctx, RX, RY, sd); ctx.clip();
  ctx.lineWidth = Math.max(4, 0.8 / v.s); ctx.strokeStyle = wall;
  for (let j = Math.floor(v.y0 / H) - 1; j <= Math.ceil(v.y1 / H) + 1; j++) {
   const off = hh(j, 3, 1) * W; for (let i = Math.floor((v.x0 - off) / W) - 1; i <= Math.ceil((v.x1 - off) / W) + 1; i++) {
    const bx = n => n * W + off + (hh(n, j, 2) - 0.5) * W * 0.3, x = bx(i), y = j * H, w = bx(i + 1) - x; if (!inBlob(x + w / 2, y + H / 2, RX * 1.1, RY * 1.1, sd)) continue;
    ctx.fillStyle = fill; ctx.beginPath(); ctx.rect(x, y, w, H); ctx.fill(); ctx.stroke();
    if (v.s > 0.15) { ctx.fillStyle = nuc; ctx.beginPath(); ctx.ellipse(x + w * (0.25 + hh(i, j, 3) * 0.5), y + H * (0.35 + hh(i, j, 4) * 0.3), 10, 8, 0, 0, 7); ctx.fill();
     if (v.s > 0.45 && st) { ctx.fillStyle = "#4b2b06"; ctx.beginPath(); ctx.arc(x + w * (0.25 + hh(i, j, 3) * 0.5) + 2, y + H * (0.35 + hh(i, j, 4) * 0.3) - 1, 2.6, 0, 7); ctx.fill(); } } } }
  ctx.restore();
  if (!st) { ctx.strokeStyle = "rgba(115,118,108,.25)"; ctx.lineWidth = Math.max(5, 1 / v.s); blobPath(ctx, RX, RY, sd); ctx.stroke(); }
 },
 elodea(ctx, v) {
  const L = 1350, HW = 430, W = 105, H = 30;
  const inLeaf = (x, y) => Math.abs(x) < L && Math.abs(y) < HW * Math.sqrt(Math.max(0, 1 - (x / L) ** 2)) * (x > 0 ? 1 - 0.25 * x / L : 1);
  ctx.lineWidth = Math.max(2.4, 0.7 / v.s);
  for (let j = Math.floor(v.y0 / H) - 1; j <= Math.ceil(v.y1 / H) + 1; j++) {
   const mid = Math.abs(j * H) < 40, w = mid ? 190 : W, h = mid ? H * 0.6 : H, off = hh(j, 9, 1) * w;
   for (let i = Math.floor((v.x0 - off) / w) - 1; i <= Math.ceil((v.x1 - off) / w) + 1; i++) {
    const x = i * w + off, y = j * H; if (!inLeaf(x + w / 2, y + h / 2)) continue;
    ctx.fillStyle = v.s > 0.35 ? "#e3f1c9" : "#86b955"; ctx.strokeStyle = "#4b7a26"; ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
    if (v.s > 0.35) { const n = mid ? 12 : 28, per = 2 * (w + h - 20), dir = hh(i, j, 7) < 0.5 ? 1 : -1, sp = RM ? 0.004 : 0.012;
     ctx.fillStyle = "#2f8f34";
     for (let c = 0; c < n; c++) { let q = (hh(i, j, c + 11) + c / n * 0.8 + dir * v.t * sp) % 1; if (q < 0) q += 1; let d = q * per, px, py; const iw = w - 12, ih = h - 8; if (d > 2 * (iw + ih)) d = d % (2 * (iw + ih));
      if (d < iw) { px = x + 6 + d; py = y + 4; } else if ((d -= iw) < ih) { px = x + w - 6; py = y + 4 + d; } else if ((d -= ih) < iw) { px = x + w - 6 - d; py = y + h - 4; } else { d -= iw; px = x + 6; py = y + h - 4 - d; }
      ctx.beginPath(); ctx.ellipse(px, py, 4, 2.8, 0, 0, 7); ctx.fill(); } } } }
 },
 cheek(ctx, v) {
  const st = v.p.stain === "blue", g = 78, C = [[0, 0, 900], [700, -450, 600], [-650, 380, 650], [300, 600, 500]];
  const near = (x, y) => C.some(c => Math.hypot(x - c[0], y - c[1]) < c[2]);
  ctx.lineWidth = Math.max(1.6, 0.8 / v.s);
  for (let j = Math.floor(v.y0 / g) - 1; j <= Math.ceil(v.y1 / g) + 1; j++) for (let i = Math.floor(v.x0 / g) - 1; i <= Math.ceil(v.x1 / g) + 1; i++) {
   if (hh(i, j, 1) > 0.5) continue; const cx = (i + 0.2 + hh(i, j, 2) * 0.6) * g, cy = (j + 0.2 + hh(i, j, 3) * 0.6) * g; if (!near(cx, cy)) continue;
   const r = 27 + hh(i, j, 4) * 9, rot = hh(i, j, 5) * 6.28;
   ctx.beginPath(); for (let k = 0; k <= 11; k++) { const a = rot + k / 11 * 6.28, rr = r * (0.8 + hh(i * 3 + (k % 11), j, 6) * 0.35); ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85); } ctx.closePath();
   ctx.fillStyle = st ? "rgba(118,152,222,.35)" : "rgba(160,160,160,.08)"; ctx.strokeStyle = st ? "#3c5fb0" : "rgba(120,120,120,.22)"; ctx.fill(); ctx.stroke();
   if (v.s > 0.2) { if (v.s > 0.45) { ctx.beginPath(); ctx.moveTo(cx - r * 0.5, cy + r * 0.2); ctx.quadraticCurveTo(cx, cy + r * (0.1 + hh(i, j, 8) * 0.4), cx + r * 0.45, cy - r * 0.1); ctx.strokeStyle = st ? "rgba(60,95,176,.45)" : "rgba(120,120,120,.15)"; ctx.stroke(); }
    ctx.fillStyle = st ? "#1f3c8a" : "rgba(110,110,110,.25)"; ctx.beginPath(); ctx.ellipse(cx + (hh(i, j, 9) - 0.5) * r * 0.5, cy + (hh(i, j, 10) - 0.5) * r * 0.5, 5, 4.2, rot, 0, 7); ctx.fill(); }
   if (v.s > 0.5) { ctx.fillStyle = st ? "#27408a" : "rgba(110,110,110,.25)"; for (let b = 0; b < 6; b++) { ctx.beginPath(); ctx.arc(cx + (hh(i, j, 20 + b) - 0.5) * r * 2.4, cy + (hh(j, i, 30 + b) - 0.5) * r * 2.4, 0.9, 0, 7); ctx.fill(); } } }
 },
 pond(ctx, v) {
  const g = 140; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 2300, 0, 7); ctx.clip();
  for (let j = Math.floor(v.y0 / g); j <= Math.ceil(v.y1 / g); j++) for (let i = Math.floor(v.x0 / g); i <= Math.ceil(v.x1 / g); i++) {
   const h = hh(i, j, 1), x = (i + hh(i, j, 2)) * g, y = (j + hh(i, j, 3)) * g;
   if (h < 0.1) { const r = 8 + hh(i, j, 4) * 45; ctx.fillStyle = "rgba(120,95,60,.55)"; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const a = k / 8 * 6.28; ctx.lineTo(x + Math.cos(a) * r * (0.6 + hh(i + k, j, 5) * 0.6), y + Math.sin(a) * r * (0.6 + hh(i, j + k, 6) * 0.6)); } ctx.fill(); }
   else if (h < 0.15) { ctx.save(); ctx.translate(x, y); ctx.rotate(hh(i, j, 7) * 6.28); ctx.fillStyle = "rgba(196,160,60,.7)"; ctx.strokeStyle = "#8a6a1e"; ctx.lineWidth = Math.max(1.2, 0.6 / v.s); ctx.beginPath(); ctx.ellipse(0, 0, 22, 7, 0, 0, 7); ctx.fill(); ctx.stroke();
    if (v.s > 0.45) { ctx.beginPath(); for (let k = -18; k <= 18; k += 3) { ctx.moveTo(k, -5); ctx.lineTo(k, 5); } ctx.stroke(); } ctx.restore(); } }
  for (const o of S.orgs) if (inBox(v, o.x, o.y, o.r * 1.5)) ORG[o.k](ctx, o, v);
  ctx.restore();
 },
 blood(ctx, v) {
  const RX = 1700, RY = 850, inS = (x, y) => Math.abs(x) < RX * (1 - 0.1 * Math.sin(y / 120)) && Math.abs(y) < RY;
  const px = 7.5 * v.s;
  if (px < 3) { ctx.fillStyle = "rgba(226,160,166,.75)"; ctx.beginPath(); ctx.rect(-RX, -RY, RX * 2, RY * 2); ctx.fill();
   const g = 10 / v.s; ctx.fillStyle = "rgba(196,104,114,.5)";
   for (let j = Math.floor(Math.max(v.y0, -RY) / g); j <= Math.ceil(Math.min(v.y1, RY) / g); j++) for (let i = Math.floor(Math.max(v.x0, -RX) / g); i <= Math.ceil(Math.min(v.x1, RX) / g); i++) if (hh(i, j, 1) < 0.35) { ctx.beginPath(); ctx.arc((i + hh(i, j, 2)) * g, (j + hh(i, j, 3)) * g, g * 0.22, 0, 7); ctx.fill(); }
   if (v.s > 0.2) { const G = 260; ctx.fillStyle = "#6b3a9a"; for (let j = Math.floor(v.y0 / G); j <= Math.ceil(v.y1 / G); j++) for (let i = Math.floor(v.x0 / G); i <= Math.ceil(v.x1 / G); i++) { if (hh(i, j, 40) > 0.3) continue; const x = (i + hh(i, j, 41)) * G, y = (j + hh(i, j, 42)) * G; if (inS(x, y)) { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); } } }
   return; }
  const g = 9; ctx.lineWidth = 0.8;
  for (let j = Math.floor(v.y0 / g) - 1; j <= Math.ceil(v.y1 / g) + 1; j++) for (let i = Math.floor(v.x0 / g) - 1; i <= Math.ceil(v.x1 / g) + 1; i++) {
   const x = (i + 0.3 + hh(i, j, 2) * 0.4) * g, y = (j + 0.3 + hh(i, j, 3) * 0.4) * g; if (!inS(x, y) || hh(i, j, 1) > 0.62) continue;
   ctx.fillStyle = "#e3949b"; ctx.strokeStyle = "#c26670"; ctx.beginPath(); ctx.arc(x, y, 3.7, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#f4cdd0"; ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 7); ctx.fill(); }
  const G = 260; for (let j = Math.floor(v.y0 / G); j <= Math.ceil(v.y1 / G); j++) for (let i = Math.floor(v.x0 / G); i <= Math.ceil(v.x1 / G); i++) {
   if (hh(i, j, 40) > 0.3) continue; const x = (i + hh(i, j, 41)) * G, y = (j + hh(i, j, 42)) * G; if (!inS(x, y)) continue;
   ctx.fillStyle = "#efe2f3"; ctx.strokeStyle = "#9b7ab0"; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#5b2d8c";
   for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 2.1 + hh(i, j, 43) * 6) * 2.4, y + Math.sin(k * 2.1 + hh(i, j, 43) * 6) * 2.4, 2, 0, 7); ctx.fill(); } }
  const p = 22; ctx.fillStyle = "#8a5bb0"; for (let j = Math.floor(v.y0 / p); j <= Math.ceil(v.y1 / p); j++) for (let i = Math.floor(v.x0 / p); i <= Math.ceil(v.x1 / p); i++) if (hh(i, j, 50) < 0.18) { const x = (i + hh(i, j, 51)) * p, y = (j + hh(i, j, 52)) * p; if (inS(x, y)) { ctx.beginPath(); ctx.arc(x, y, 0.9, 0, 7); ctx.fill(); } }
 },
 muscle(ctx, v) {
  const L = 1500, FW = 46;
  for (let j = -11; j <= 11; j++) {
   const yc = j * 56 + (hh(j, 1, 1) - 0.5) * 10, a = -L * (0.75 + hh(j, 2, 2) * 0.25), b = L * (0.75 + hh(j, 3, 3) * 0.25);
   if (yc + FW < v.y0 || yc - FW > v.y1 || b < v.x0 || a > v.x1) continue;
   ctx.fillStyle = "rgba(214,116,140,.6)"; ctx.strokeStyle = "#a24a62"; ctx.lineWidth = Math.max(1.5, 0.7 / v.s);
   ctx.beginPath(); ctx.moveTo(a, yc); ctx.quadraticCurveTo(a + 60, yc - FW / 2, a + 140, yc - FW / 2); ctx.lineTo(b - 140, yc - FW / 2); ctx.quadraticCurveTo(b - 60, yc - FW / 2, b, yc); ctx.quadraticCurveTo(b - 60, yc + FW / 2, b - 140, yc + FW / 2); ctx.lineTo(a + 140, yc + FW / 2); ctx.quadraticCurveTo(a + 60, yc + FW / 2, a, yc); ctx.fill(); ctx.stroke();
   if (v.s > 0.45) { ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(122,38,70,.55)"; ctx.lineWidth = 1.3; ctx.beginPath(); const x0 = Math.max(a, v.x0), x1 = Math.min(b, v.x1); for (let x = Math.floor(x0 / 3.2) * 3.2; x < x1; x += 3.2) { ctx.moveTo(x, yc - FW / 2); ctx.lineTo(x + 1.5, yc + FW / 2); } ctx.stroke(); ctx.restore(); }
   if (v.s > 0.15) { ctx.fillStyle = "#4b2a7a"; for (let k = Math.floor(a / 85); k < b / 85; k++) { if (hh(j, k, 5) < 0.4) continue; const x = k * 85 + hh(j, k, 6) * 40, side = hh(j, k, 7) < 0.5 ? -1 : 1; ctx.beginPath(); ctx.ellipse(x, yc + side * (FW / 2 - 5), 8, 2.8, 0, 0, 7); ctx.fill(); } } }
 },
 salt(ctx, v) {
  const g = 460; ctx.lineJoin = "round";
  for (let j = Math.floor(v.y0 / g) - 1; j <= Math.ceil(v.y1 / g) + 1; j++) for (let i = Math.floor(v.x0 / g) - 1; i <= Math.ceil(v.x1 / g) + 1; i++) {
   const x = (i + hh(i, j, 2)) * g, y = (j + hh(i, j, 3)) * g; if (hh(i, j, 1) > 0.5 || Math.hypot(x, y) > 1900) continue;
   const sd = 90 + hh(i, j, 4) * 260; ctx.save(); ctx.translate(x, y); ctx.rotate(hh(i, j, 5) * 1.6);
   ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.strokeStyle = "#7d838e"; ctx.lineWidth = Math.max(3, 1.2 / v.s); ctx.beginPath(); ctx.rect(-sd / 2, -sd / 2, sd, sd); ctx.fill(); ctx.stroke();
   ctx.strokeStyle = "rgba(125,131,142,.6)"; ctx.lineWidth = Math.max(2, 0.8 / v.s); ctx.strokeRect(-sd * 0.33, -sd * 0.33, sd * 0.66, sd * 0.66);
   ctx.beginPath(); ctx.moveTo(-sd / 2, -sd / 2); ctx.lineTo(-sd * 0.33, -sd * 0.33); ctx.moveTo(sd / 2, -sd / 2); ctx.lineTo(sd * 0.33, -sd * 0.33); ctx.moveTo(sd / 2, sd / 2); ctx.lineTo(sd * 0.33, sd * 0.33); ctx.moveTo(-sd / 2, sd / 2); ctx.lineTo(-sd * 0.33, sd * 0.33); ctx.stroke();
   ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(-sd * 0.3, -sd * 0.3, sd * 0.18, sd * 0.06); ctx.restore(); }
 }
};
/* pond organisms */
const ORG = {
 para(ctx, o, v) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a); const L = 105, W = 30;
  ctx.fillStyle = "rgba(196,210,184,.75)"; ctx.strokeStyle = "#4f6340"; ctx.lineWidth = Math.max(2, 0.7 / v.s);
  ctx.beginPath(); ctx.moveTo(L, 0); ctx.bezierCurveTo(L, -W, -L * 0.6, -W * 1.1, -L, -4); ctx.bezierCurveTo(-L * 0.7, W * 1.2, L * 0.2, W * 0.4, L, 0); ctx.fill(); ctx.stroke();
  if (v.s > 0.2) { ctx.fillStyle = "#6c7d5a"; ctx.beginPath(); ctx.ellipse(-10, 2, 22, 11, 0.2, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(79,99,64,.7)"; ctx.beginPath(); ctx.moveTo(30, 6); ctx.quadraticCurveTo(0, 18, -20, 12); ctx.stroke();
   ctx.fillStyle = "rgba(255,255,255,.8)"; [[55, -4], [-60, 0]].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 7 + 3 * Math.sin(v.t * 2 + p[0]), 0, 7); ctx.fill(); }); }
  if (v.s > 0.45) { ctx.strokeStyle = "rgba(79,99,64,.6)"; ctx.lineWidth = 0.8; ctx.beginPath(); for (let k = 0; k < 60; k++) { const q = k / 60, a = q * 6.28, x = Math.cos(a) * L * 1.02, y = Math.sin(a) * W * 1.05, w = Math.sin(v.t * 14 + k) * 3; ctx.moveTo(x, y); ctx.lineTo(x * 1.07 + w, y * 1.25 + w); } ctx.stroke(); }
  ctx.restore(); },
 amoeba(ctx, o, v) { ctx.save(); ctx.translate(o.x, o.y); const R = 110; ctx.fillStyle = "rgba(186,196,206,.6)"; ctx.strokeStyle = "#5a6878"; ctx.lineWidth = Math.max(2, 0.7 / v.s); ctx.beginPath();
  for (let k = 0; k <= 60; k++) { const a = k / 60 * 6.28, r = R * (0.75 + 0.22 * Math.sin(3 * a + o.ph + v.t * 0.4) + 0.12 * Math.sin(5 * a - v.t * 0.3 + o.ph * 2)); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
  if (v.s > 0.2) { ctx.fillStyle = "#5c6b7c"; ctx.beginPath(); ctx.arc(10, -8, 18, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(-35, 25, 9, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(90,104,120,.45)"; for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.arc((hh(k, o.id, 1) - 0.5) * 120, (hh(k, o.id, 2) - 0.5) * 120, 2.5, 0, 7); ctx.fill(); } }
  ctx.restore(); },
 eug(ctx, o, v) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a); const L = 30, W = 8 + Math.sin(v.t * 3 + o.ph) * 1.5;
  ctx.fillStyle = "#58a63a"; ctx.strokeStyle = "#2e6b1c"; ctx.lineWidth = Math.max(1, 0.6 / v.s); ctx.beginPath(); ctx.moveTo(L, 0); ctx.quadraticCurveTo(0, -W * 1.6, -L, 0); ctx.quadraticCurveTo(0, W * 1.6, L, 0); ctx.fill(); ctx.stroke();
  if (v.s > 0.4) { ctx.fillStyle = "#d33b2c"; ctx.beginPath(); ctx.arc(L * 0.6, -2, 2.4, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(46,107,28,.8)"; ctx.beginPath(); ctx.moveTo(L, 0); ctx.quadraticCurveTo(L + 15, Math.sin(v.t * 10) * 8, L + 34, Math.sin(v.t * 10 + 1) * 6); ctx.stroke(); }
  ctx.restore(); },
 volvox(ctx, o, v) { ctx.save(); ctx.translate(o.x, o.y); const R = 230; ctx.fillStyle = "rgba(190,224,160,.35)"; ctx.strokeStyle = "#4f8a2c"; ctx.lineWidth = Math.max(2, 0.7 / v.s); ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#3f9a30"; const n = v.s > 0.2 ? 260 : 60; for (let k = 0; k < n; k++) { const a = hh(k, o.id, 3) * 6.28 + v.t * 0.15, r = R * Math.sqrt(hh(k, o.id, 4)) * 0.97; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 3.2, 0, 7); ctx.fill(); }
  ctx.fillStyle = "rgba(47,138,40,.7)"; [[-60, 40, 55], [70, -30, 45], [10, 90, 38]].forEach(d => { ctx.beginPath(); ctx.arc(d[0], d[1], d[2], 0, 7); ctx.fill(); });
  ctx.restore(); }
};
function makeOrgs(sparse) {
 const a = [], add = (k, n, r, v) => { for (let i = 0; i < n; i++) { const ang = Math.random() * 6.28, d = Math.sqrt(Math.random()) * 1200; a.push({ k, id: a.length + 1, r, v, x: Math.cos(ang) * d, y: Math.sin(ang) * d, a: Math.random() * 6.28, ph: Math.random() * 6, turn: 0 }); } };
 if (sparse) { add("para", 1, 110, 110); add("eug", 1, 40, 45); }
 else { add("para", 6, 110, 110); add("amoeba", 3, 130, 6); add("eug", 9, 40, 45); add("volvox", 2, 240, 22); }
 return a;
}
function stepOrgs(dt) {
 const k = (S.slow ? 0.25 : 1) * (RM ? 0.4 : 1);
 for (const o of S.orgs) { o.turn += (Math.random() - 0.5) * 0.6 * dt; o.turn *= 0.97; o.a += o.turn * dt * (o.k === "para" ? 1.4 : 1); o.x += Math.cos(o.a) * o.v * dt * k; o.y += Math.sin(o.a) * o.v * dt * k;
  const d = Math.hypot(o.x, o.y); if (d > 2050) { o.a = Math.atan2(-o.y, -o.x) + (Math.random() - 0.5); o.x *= 2040 / d; o.y *= 2040 / d; } }
}

/* ---------- drawing the view ---------- */
const cv = $("cv"), ctx = cv.getContext("2d");
let raf = 0, last = 0;
function animating() { return !window.__mwFreeze && !$("vLab").classList.contains("hide") && document.visibilityState !== "hidden" && S.slide && S.clipped && S.lamp && !S.broken && (S.slide === "pond" || (S.slide === "elodea" && OBJ[S.oi].m === 40)); }
let dirty = false;
function need() { if (!raf) raf = requestAnimationFrame(frame); }
function poke() { dirty = true; need(); }
let lastDraw = 0;
function frame(ts) { raf = 0; const an = animating();
 if (an && lastDraw && ts - lastDraw < 45 && !dirty) { need(); return; } /* moving slides redraw about 20 times a second, enough for slow Chromebooks */
 const dt = last ? Math.min(0.15, (ts - last) / 1000) : 0; last = ts; lastDraw = ts; dirty = false;
 if (an) { S.t += dt; if (S.slide === "pond") stepOrgs(dt); } draw(); if (an) need(); else last = lastDraw = 0; }
function draw() {
 const W = cv.clientWidth || 400, dpr = Math.min(1.5, window.devicePixelRatio || 1), PX = Math.round(W * dpr);
 if (cv.width !== PX) { cv.width = PX; cv.height = PX; }
 ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
 const msg = $("eyeMsg"); let m = "";
 if (!S.lamp) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, W); cv.style.filter = "none"; m = "It's dark. Turn on the light."; }
 else {
  const has = S.slide && S.clipped; ctx.fillStyle = has ? SL[S.slide].bg : "#fbf7e9"; ctx.fillRect(0, 0, W, W);
  if (has) {
   const s = W / OBJ[S.oi].fov, R = OBJ[S.oi].fov / 2 * 1.05, v = { x0: S.cx - R, x1: S.cx + R, y0: S.cy - R, y1: S.cy + R, s, t: S.t, p: S.prep };
   ctx.save(); ctx.translate(W / 2, W / 2); ctx.rotate(Math.PI); ctx.scale(s, s); ctx.translate(-S.cx, -S.cy);
   const layers = S.prep.thick ? [[0, 0, 1], [38, 17, 0.6], [-52, 29, 0.5]] : [[0, 0, 1]];
   for (const L of layers) { ctx.save(); ctx.translate(L[0], L[1]); ctx.globalAlpha = L[2]; SPEC[S.slide](ctx, v); ctx.restore(); }
   if (S.prep.bubbles) for (let k = 0; k < 8; k++) { const a = hh(k, 7, 1) * 6.28, d = 150 + hh(k, 7, 2) * 650, r = 50 + hh(k, 7, 3) * 210, x = Math.cos(a) * d, y = Math.sin(a) * d;
    ctx.fillStyle = "rgba(255,255,255,.65)"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(25,25,25,.85)"; ctx.lineWidth = r * 0.13; ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = r * 0.04; ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.2, r * 0.6, 3.6, 4.6); ctx.stroke(); }
   if (S.broken) { ctx.strokeStyle = "rgba(20,20,20,.8)"; ctx.lineWidth = 2.5 / s; ctx.beginPath(); for (let k = 0; k < 7; k++) { let x = S.cx, y = S.cy, a = k / 7 * 6.28 + 0.3; ctx.moveTo(x, y); for (let q = 0; q < 6; q++) { a += (hh(k, q, 9) - 0.5) * 0.8; x += Math.cos(a) * R * 0.25; y += Math.sin(a) * R * 0.25; ctx.lineTo(x, y); } } ctx.stroke(); }
   ctx.restore();
  } else m = S.slide ? "The slide isn't on the stage yet. Press 📎 Clip slide." : "Only light. Choose a slide.";
  const b = bright(), ct = b > 1.22 ? Math.max(0.45, 1 - (b - 1.22) * 1.6) : 1;
  const bp = has ? blurPx() : 0, f = (bp > 0.3 ? `blur(${bp.toFixed(1)}px) ` : "") + `brightness(${b.toFixed(2)})` + (ct < 1 ? ` contrast(${ct.toFixed(2)})` : "");
  if (cv.style.filter !== f) cv.style.filter = f;
 }
 msg.textContent = m;
 readout();
}
let figKey = "", readKey = "";
function readout() {
 const rk = [S.z, S.oi, S.lamp, S.clipped, S.slide, S.dia, S.broken, S.prep.thick].join(); if (rk === readKey) return; readKey = rk;
 const o = OBJ[S.oi], ls = lightState(), has = S.slide && S.clipped && S.lamp, sh = has && sharp(), bl = blurPx();
 $("read").innerHTML = `<span>${EYE}× eyepiece × ${o.m}× objective = <b>${mag()}×</b></span><span>Field of view ≈ ${o.fov >= 1000 ? (o.fov / 1000).toFixed(1) + " mm" : o.fov + " µm"}</span>`
  + (has ? `<span class="${sh ? "good" : "bad"}">${S.broken ? "Cracked slide" : sh ? "✅ In focus" : bl < 4 ? "Almost in focus" : "Blurry"}</span>` : "")
  + `<span class="${ls === "good" ? "good" : ls === "off" ? "" : "bad"}">Light: ${ls === "off" ? "off" : ls === "dim" ? "too dim" : ls === "bright" ? "too bright" : "just right"}</span>`;
 $("zbar").style.width = (S.z / ZMAX * 100) + "%";
 $("bLamp").textContent = S.lamp ? "💡 Turn off" : "💡 Turn on"; $("bLamp").classList.toggle("on", S.lamp);
 $("diaV").textContent = S.dia + " of 5";
 document.querySelectorAll("#objs button").forEach((b, i) => { b.classList.toggle("on", i === S.oi); b.setAttribute("aria-pressed", i === S.oi); });
 $("bClip").textContent = S.clipped ? "📎 Unclip slide" : "📎 Clip slide"; $("bClip").disabled = !S.slide;
 const fk = [S.z, S.oi, S.lamp, S.clipped, !!S.slide].join(); if (fk !== figKey) { figKey = fk; $("fig").innerHTML = scopeSVG({ z: S.z, oi: S.oi, lamp: S.lamp, clip: S.clipped, slide: !!S.slide }); }
 $("eye").setAttribute("aria-label", "View through the eyepiece: " + (has ? `${SL[S.slide].n} at ${mag()}×, ${sh ? "in focus" : "blurry"}` : $("eyeMsg").textContent));
 if (has && sh && !S.broken) { const k = S.slide; if ((S.sharpMax[k] || 0) < mag()) S.sharpMax[k] = mag(); }
}
addEventListener("resize", poke); document.addEventListener("visibilitychange", poke);

/* ---------- controls ---------- */
let note = ""; /* one-line warning shown in the side panel */
function warn(t) { note = t; const w = $("labWarn"); if (w) { w.textContent = t; w.classList.toggle("hide", !t); } }
function act(kind, first) { if (S.hook) S.hook(kind, first); poke(); }
function crashCheck() { if (S.slide && S.clipped && !S.broken && S.z > fp() + OBJ[S.oi].lim) { S.broken = true; S.z = Math.max(0, S.z - 6); warn(`💥 Crack! The ${OBJ[S.oi].m}× lens pushed into the slide. On high power, use only the fine focus knob. Get a new slide to keep going.`); act("crash", true); } }
function focus(dz, coarse, first) {
 if (S.broken) { warn("This slide is cracked. Get a new slide first."); return; }
 if (coarse && OBJ[S.oi].m === 40 && dz > 0 && first) { warn("⚠ On high power (40×), use only the fine focus knob. The coarse knob moves the stage so far it can crack the slide and scratch the lens."); act("coarseHigh", true); }
 S.z = Math.max(0, Math.min(ZMAX, S.z + dz)); if (!coarse) act("fine", first); else act("coarse", first);
 crashCheck(); need();
}
function hold(btn, fn) {
 let t1 = 0, t2 = 0; const stop = () => { clearTimeout(t1); clearInterval(t2); t1 = t2 = 0; };
 btn.addEventListener("pointerdown", e => { if (e.button > 0) return; e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) {} stop(); fn(true); t1 = setTimeout(() => { t2 = setInterval(() => fn(false), 70); }, 330); });
 ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => btn.addEventListener(ev, stop));
 btn.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(!e.repeat); } });
 btn.addEventListener("contextmenu", e => e.preventDefault());
}
hold($("bCU"), f => focus(1.2, true, f)); hold($("bCD"), f => focus(-1.2, true, f));
hold($("bFU"), f => focus(0.15, false, f)); hold($("bFD"), f => focus(-0.15, false, f));
function move(dx, dy, first) { if (!S.clipped) { if (first) warn("Clip the slide to the stage first."); return; } const st = OBJ[S.oi].fov * 0.025; S.cx -= dx * st; S.cy -= dy * st; S.cx = Math.max(-3200, Math.min(3200, S.cx)); S.cy = Math.max(-3200, Math.min(3200, S.cy)); act(dx > 0 ? "moveR" : dx < 0 ? "moveL" : "moveV", first); }
hold($("bML"), f => move(-1, 0, f)); hold($("bMR"), f => move(1, 0, f)); hold($("bMU"), f => move(0, -1, f)); hold($("bMD"), f => move(0, 1, f));
$("eye").addEventListener("keydown", e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { e.preventDefault(); move(k[0], k[1], !e.repeat); } });
$("bLamp").onclick = () => { S.lamp = !S.lamp; act("lamp", true); };
$("bDiaM").onclick = () => { S.dia = Math.max(1, S.dia - 1); act("dia", true); };
$("bDiaP").onclick = () => { S.dia = Math.min(5, S.dia + 1); act("dia", true); };
$("objs").innerHTML = OBJ.map((o, i) => `<button class="g" data-i="${i}" aria-pressed="false"><span style="color:${o.c}">●</span> ${o.m}×</button>`).join("");
function setObj(i) { if (i === S.oi) return; S.oi = i; warn(""); act("obj", true); crashCheck(); need(); }
$("objs").onclick = e => { const b = e.target.closest("button"); if (b) setObj(+b.dataset.i); };
$("bClip").onclick = () => { if (!S.slide) return; S.clipped = !S.clipped; act("clip", true); };
$("fig").addEventListener("click", e => { const g = e.target.closest("[data-part]"); if (!g) return; const p = g.dataset.part;
 if (p === "light") $("bLamp").click(); else if (p === "nosepiece" || p === "objectives") setObj((S.oi + 1) % 3); else if (p === "clips" || p === "stage") $("bClip").click(); });

/* ---------- microscope picture ---------- */
const PARTS = {
 eyepiece: ["Eyepiece (ocular lens)", "The lens you look through. It magnifies 10×.", "the lens you look through (it magnifies 10×)"],
 tube: ["Body tube", "Holds the eyepiece the right distance above the objective lenses.", "the tube that holds the eyepiece above the objective lenses"],
 nosepiece: ["Revolving nosepiece", "Turns to click a different objective lens into place.", "the part you turn to switch lenses"],
 objectives: ["Objective lenses", "Three lenses: 4× (low), 10× (medium) and 40× (high). Multiply by the eyepiece's 10× to get the total magnification.", "the lenses marked 4×, 10× and 40×"],
 stage: ["Stage", "The flat platform where the slide sits. It has a hole so light can come up through the slide.", "the platform the slide sits on"],
 clips: ["Stage clips", "Hold the slide still on the stage.", "the parts that hold the slide in place"],
 diaphragm: ["Diaphragm", "Opens and closes under the stage to control how much light passes through the slide.", "the part that controls how much light reaches the slide"],
 light: ["Light source", "Shines light up through the stage and the slide so you can see the specimen.", "the part that shines light up through the slide"],
 coarse: ["Coarse focus knob", "The big knob. Moves the stage a lot to find the focus. Use it only on low power.", "the big knob you use on low power to find the focus"],
 fine: ["Fine focus knob", "The small knob. Moves the stage a tiny bit to sharpen the image. The only knob to use on high power.", "the only focus knob you should use on high power"],
 arm: ["Arm", "Connects the top to the base. Carry the microscope with one hand on the arm.", "the part you hold with one hand when you carry the microscope"],
 base: ["Base", "The heavy bottom that keeps the microscope steady. Put your other hand under it when you carry it.", "the bottom you hold up with your other hand when you carry it"]
};
function scopeSVG(st, hi, big) {
 st = st || { z: 30, oi: 0, lamp: true, clip: true, slide: true }; const sy = 268 - st.z * 1.2, H = k => hi && hi[k] ? ` class="hi-${hi[k]}"` : "";
 const lens = (i, x, rot, active) => { const L = [28, 40, 56][i], o = OBJ[i]; return `<g transform="translate(${x} 150) rotate(${rot})"><rect x="-7" y="0" width="14" height="${L}" rx="3" fill="${active ? "#d9dee5" : "#b9c0ca"}" stroke="#4b5563" stroke-width="1.5"/><rect x="-7" y="${L * 0.45}" width="14" height="5" fill="${o.c}"/></g>`; };
 const obs = [0, 1, 2].filter(i => i !== st.oi), tip = 150 + [28, 40, 56][st.oi];
 return `<svg viewBox="0 0 260 400" role="img" aria-label="Microscope with stage at height ${Math.round(st.z)}, ${OBJ[st.oi].m}× objective in place">
<style>.p{stroke:#334155;stroke-width:1.5}.hi-on .p,.hi-on.p{stroke:#f2b632;stroke-width:5}.hi-ok .p,.hi-ok.p{stroke:#2e9d52;stroke-width:5}.hi-no .p,.hi-no.p{stroke:#c92a2a;stroke-width:5}</style>
<g data-part="base"${H("base")}><path class="p" d="M35 362 Q35 352 50 350 L210 350 Q225 352 225 362 L225 380 Q225 388 215 388 L45 388 Q35 388 35 380 Z" fill="#5b6b7a"/></g>
<g data-part="arm"${H("arm")}><path class="p" d="M178 352 C206 300 214 210 196 150 L180 110 L150 92 L150 118 L170 132 C186 190 184 290 160 350 Z" fill="#6b7b8b"/></g>
<g data-part="light"${H("light")}><rect class="p" x="92" y="322" width="36" height="26" rx="4" fill="#cbd5e1"/><circle cx="110" cy="322" r="11" fill="${st.lamp ? "#ffe066" : "#94a3b8"}" stroke="#334155"/>${st.lamp ? `<path d="M110 310 L100 ${sy + 22} L120 ${sy + 22} Z" fill="#ffe06655"/>` : ""}</g>
<g data-part="diaphragm"${H("diaphragm")}><ellipse class="p" cx="110" cy="${sy + 22}" rx="30" ry="6" fill="#94a3b8"/><rect x="100" y="${sy + 10}" width="20" height="10" fill="#7c8a99"/></g>
<g data-part="stage"${H("stage")}><rect class="p" x="38" y="${sy}" width="146" height="11" rx="2" fill="#475569"/><rect x="172" y="${sy + 4}" width="14" height="40" fill="#6b7b8b"/></g>
${st.slide && st.clip ? `<rect x="64" y="${sy - 4}" width="92" height="4" fill="#bfe3f2" stroke="#5b8fa8" stroke-width="1"/><rect x="100" y="${sy - 5}" width="20" height="2" fill="#e9c46a"/>` : ""}
<g data-part="clips"${H("clips")}><rect class="p" x="50" y="${sy - (st.clip ? 7 : 11)}" width="26" height="5" rx="2" fill="#cbd5e1" transform="rotate(${st.clip ? 0 : -14} 50 ${sy})"/><rect class="p" x="144" y="${sy - (st.clip ? 7 : 11)}" width="26" height="5" rx="2" fill="#cbd5e1" transform="rotate(${st.clip ? 0 : 14} 170 ${sy})"/></g>
<g data-part="objectives"${H("objectives")}>${lens(obs[0], 92, 28, false)}${lens(obs[1], 128, -28, false)}${lens(st.oi, 110, 0, true)}<circle cx="110" cy="${tip}" r="2.5" fill="#0ea5e9"/></g>
<g data-part="nosepiece"${H("nosepiece")}><path class="p" d="M76 150 Q110 128 144 150 Z" fill="#94a3b8"/></g>
<g data-part="tube"${H("tube")}><rect class="p" x="99" y="62" width="22" height="78" fill="#9aa8b6"/><path d="M121 100 L152 96 L152 116 L121 118 Z" fill="#6b7b8b"/></g>
<g data-part="eyepiece"${H("eyepiece")}><rect class="p" x="101" y="26" width="18" height="38" rx="3" fill="#475569"/><rect x="98" y="22" width="24" height="8" rx="3" fill="#334155"/></g>
<g data-part="coarse"${H("coarse")}><circle class="p" cx="198" cy="236" r="19" fill="#334155"/><circle cx="198" cy="236" r="6" fill="#64748b"/></g>
<g data-part="fine"${H("fine")}><circle class="p" cx="200" cy="282" r="11" fill="#475569"/><circle cx="200" cy="282" r="3" fill="#94a3b8"/></g>
${big ? "" : `<text x="10" y="18" font-size="13" fill="currentColor" font-family="Lexend,sans-serif">Stage height</text>`}
</svg>`;
}

/* ---------- screens ---------- */
const VIEWS = ["vMenu", "vParts", "vPrep", "vLab"];
function show(id) { VIEWS.forEach(v => $(v).classList.toggle("hide", v !== id)); $("hStars").textContent = totalStars(); scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); }
function setHud(mode, slide) { modeName = mode; $("hMode").textContent = mode; $("hSlide").textContent = slide || ""; $("hSlide").classList.toggle("hide", !slide); }
function resetScope(o) { Object.assign(S, { prep: {}, clipped: false, lamp: false, dia: 3, oi: 0, z: 10, cx: 1300, cy: -950, broken: false, orgs: [], t: 0, slow: false, hook: null }, o || {}); note = ""; }
function loadSlide(k, prep) { S.slide = k; S.prep = Object.assign({}, prep || {}); S.broken = false; S.cx = 1300; S.cy = -950; S.orgs = k === "pond" ? makeOrgs(S.prep.sparse) : []; S.t = 0; }

function menu() {
 S.hook = null; setHud("Choose a mode"); show("vMenu");
 const nRec = Object.keys(P.rec).length;
 $("vMenu").innerHTML = `<h2>What do you want to do?</h2><p class="k" style="margin:4px 0 0">New to microscopes? Start with the parts, then earn your Microscope Driver's License.</p>
<div class="modes">
<button data-m="parts"><span class="e">🧩</span><b>Parts of the Microscope</b><small>Tap each part to learn its job, then take the parts quiz.</small><span class="st">${P.parts ? "⭐".repeat(P.parts) + " best quiz" : "Not started"}</span></button>
<button data-m="lic"><span class="e">🪪</span><b>Microscope Driver's License</b><small>Focus on the letter e the right way: low power first, coarse then fine, and never crack the slide.</small><span class="st">${P.lic ? "⭐".repeat(P.lic) + " license earned" : "Not earned yet"}</span></button>
<button data-m="lab"><span class="e">🧫</span><b>Slide Lab</b><small>Make wet-mount slides, find the cells, sketch what you see, and answer questions. 9 slides.</small><span class="st">${nRec} of ${ORDER.length} slides recorded</span></button>
<button data-m="mys"><span class="e">❓</span><b>Mystery Slides</b><small>6 unlabeled slides. Is it made of cells? Which specimen is it?</small><span class="st">${P.mys ? "⭐".repeat(P.mys) + " best" : "Not played"}</span></button>
</div>
<details><summary>For Mr. Walker: standards and how it saves</summary><p class="k">6.LS1.1 (evidence that living things are made of one or many cells), 6.LS1.2 (cell parts and their jobs), 6.LS1.3 (cells → tissues: muscle slide). Each answer saves with its standard, and every finished license, quiz, slide record and mystery round adds to the student's row in the results sheet. Sketches stay on the student's device; the Slide Lab has a Print lab sheet button. Pairs with <a href="/virtual-labs/cell-explorer/">Cell Explorer</a>.</p></details>`;
 $("vMenu").querySelectorAll("[data-m]").forEach(b => b.onclick = () => ({ parts: partsMode, lic: license, lab: slideMenu, mys: mystery })[b.dataset.m]());
}
$("menuBtn").onclick = menu;

/* ===== Parts ===== */
function partsMode() {
 setHud("Parts of the Microscope"); show("vParts");
 const seen = new Set(P.seen || []); let q = null, sel = null;
 const render = () => {
  const hi = {}; if (sel) hi[sel] = "on"; if (q && q.res) { hi[q.k] = "ok"; if (q.pick && q.pick !== q.k) hi[q.pick] = "no"; }
  $("vParts").innerHTML = `<div class="partsw"><div class="card scopefig" id="pfig">${scopeSVG(null, hi, true)}</div><div class="card side" id="pside" aria-live="polite"></div></div>`;
  const side = $("pside");
  if (!q) {
   side.innerHTML = `<h2>Learn the parts</h2><p>Tap a part on the microscope or a name below.</p><div class="plist">${Object.keys(PARTS).map(k => `<button data-k="${k}" class="${seen.has(k) ? "seen" : ""}">${seen.has(k) ? "✓ " : ""}${PARTS[k][0]}</button>`).join("")}</div>
   <div class="fb" id="pInfo">${sel ? `<b>${PARTS[sel][0]}</b><br>${PARTS[sel][1]}` : "Each part has a job. Learn all 12, then try the quiz."}</div>
   <p class="k">${seen.size} of 12 parts explored.</p>
   <div class="row"><button id="pQuiz">Start the parts quiz (10 questions)</button><button class="g" id="pBack">Back to modes</button></div>
   <details><summary>How to carry and care for a microscope</summary><ul><li>Carry it with two hands: one on the arm, one under the base.</li><li>Start on the lowest power objective every time.</li><li>Use the coarse knob only on low power. On high power, use only the fine knob.</li><li>Clean lenses only with lens paper. Never touch a lens with your fingers.</li></ul></details>`;
   side.querySelectorAll("[data-k]").forEach(b => b.onclick = () => pick(b.dataset.k));
   $("pQuiz").onclick = () => { q = { list: shuffle(Object.keys(PARTS)).slice(0, 10), i: 0, right: 0 }; next(); };
   $("pBack").onclick = menu;
  } else if (q.done) {
   const st = q.right >= 9 ? 3 : q.right >= 7 ? 2 : 1; if (st > P.parts) { P.parts = st; keep(); }
   side.innerHTML = `<h2>Quiz done!</h2><p>You got <b>${q.right} of 10</b> right. <span class="stars">${"★".repeat(st)}${"☆".repeat(3 - st)}</span></p><div class="row"><button id="pAgain">Try again</button><button class="g" id="pLearn">Back to learning</button><button class="g" id="pBack">Modes</button></div>`;
   $("pAgain").onclick = () => { q = { list: shuffle(Object.keys(PARTS)).slice(0, 10), i: 0, right: 0 }; next(); }; $("pLearn").onclick = () => { q = null; sel = null; render(); }; $("pBack").onclick = menu;
  } else {
   side.innerHTML = `<p class="k">Question ${q.i + 1} of 10 · ${q.right} right</p><h2>Tap ${PARTS[q.k][2]}.</h2><p class="k">Tap it on the microscope, or pick its name.</p>
   <div class="plist">${q.names.map(k => `<button data-k="${k}" ${q.res ? "disabled" : ""} class="${q.res ? (k === q.k ? "ok" : k === q.pick ? "no" : "") : ""}">${PARTS[k][0]}</button>`).join("")}</div>
   <div id="pfb">${q.res ? (q.res === "ok" ? `<div class="fb ok"><b class="good">✅ Right!</b> ${PARTS[q.k][1]}</div>` : `<div class="fb no">${miss(`Which microscope part is ${PARTS[q.k][2]}?`, PARTS[q.k][0], PARTS[q.pick][0], PARTS[q.k][1], "6.LS1.1")}</div>`) + `<div class="row"><button id="pNext">${q.i === 9 ? "See my score" : "Next"}</button></div>` : ""}</div>`;
   side.querySelectorAll("[data-k]").forEach(b => b.onclick = () => pick(b.dataset.k));
   if (q.res) $("pNext").onclick = () => { q.i++; if (q.i >= 10) { q.done = true; GS.run(`Parts quiz: ${q.right}/10`); render(); } else next(); };
  }
  const fig = $("pfig"); fig.querySelectorAll("[data-part]").forEach(g => { g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", PARTS[g.dataset.part][0]); });
  fig.onclick = e => { const g = e.target.closest("[data-part]"); if (g) pick(g.dataset.part); };
  fig.onkeydown = e => { const g = e.target.closest("[data-part]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(g.dataset.part); } };
 };
 const next = () => { q.k = q.list[q.i]; q.res = null; q.pick = null; q.names = shuffle([q.k].concat(shuffle(Object.keys(PARTS).filter(k => k !== q.k)).slice(0, 3))); render(); };
 const pick = k => {
  if (!q) { sel = k; seen.add(k); P.seen = [...seen]; keep(); render(); return; }
  if (q.done || q.res) return; q.pick = k; const ok = k === q.k; q.res = ok ? "ok" : "no"; if (ok) q.right++; GS.answer("6.LS1.1", ok); render();
 };
 render();
}

/* ===== shared lab side panel bits ===== */
function labTips() { return `<details><summary>How to focus (the right order)</summary><ol style="padding-left:20px;margin:6px 0"><li>Start with the 4× objective.</li><li>Clip the slide and turn on the light.</li><li>Raise the stage with the coarse knob until the image is clear.</li><li>Move the slide so the specimen is in the center.</li><li>Switch to 10×, then 40×. Sharpen with the fine knob only.</li><li>Need more light at high power? Open the diaphragm.</li></ol><p class="k">The view is upside down and backward. When you move the slide one way, the image moves the other way.</p></details>`; }

/* ===== Driver's License ===== */
const LSTEPS = [
 ["Turn the nosepiece to the lowest power (4×)", "The last class left the 40× lens in place. Always start on low power.", () => S.oi === 0],
 ["Put the slide on the stage and clip it", "Press 📎 Clip slide.", () => S.clipped],
 ["Turn on the light", "Press 💡 Turn on.", () => S.lamp],
 ["Focus at 4× with the coarse knob", "Hold ▲ Coarse to raise the stage until the e is sharp.", () => S.oi === 0 && sharp()],
 ["Move the slide so the e is in the center", "Use the stage arrows. Watch which way the image moves.", () => S.oi === 0 && sharp() && Math.hypot(S.cx, S.cy) < 380],
 ["Switch to 10× and sharpen with the fine knob", "Turn to 10×, then tap ▲ or ▼ Fine until it's clear.", () => S.oi === 1 && sharp() && L.fine10],
 ["Switch to 40× and use only the fine knob", "High power: fine knob only.", () => S.oi === 2 && sharp() && !S.broken],
 ["Open the diaphragm so the light is just right", "High power needs more light. Use + until the light reads just right.", () => S.oi === 2 && lightState() === "good" && sharp()]
];
const LQ = [
 { q: "Compared with the e on the paper, how did the e look in the microscope?", a: ["Upside down and backward", "Exactly the same", "Bigger but right side up", "Sideways"], why: "The lenses flip the image, so it looks upside down and backward.", std: "6.LS1.1" },
 { q: "When you moved the slide to the right, which way did the image move?", a: ["To the left", "To the right", "Up", "It didn't move"], why: "The image is flipped, so it moves the opposite way you move the slide.", std: "6.LS1.1" },
 { q: "The eyepiece is 10× and the objective is 40×. What is the total magnification?", a: ["400×", "50×", "40×", "4,000×"], why: "Multiply them: 10 × 40 = 400.", std: "6.LS1.1" },
 { q: "When you switched from 4× to 40×, what happened to the field of view (how much of the slide you can see)?", a: ["It got smaller, so you see less of the slide", "It got bigger", "It stayed the same", "It turned dark blue"], why: "At higher power you see a smaller area, but bigger and in more detail. That's why you center the specimen first.", std: "6.LS1.1" },
 { q: "Which focus knob should you use on high power?", a: ["Only the fine focus knob", "Only the coarse focus knob", "Both, as fast as possible", "Neither, high power focuses itself"], why: "The coarse knob moves the stage too far and can crack the slide or scratch the lens.", std: "6.LS1.1" }
];
let L = {};
function license() {
 setHud("Driver's License", "Letter e"); show("vLab");
 resetScope({ oi: 2, z: 6, dia: 2, cx: 1500, cy: 900 }); loadSlide("e"); S.cx = 1500; S.cy = 900;
 L = { step: 0, mis: [], fine10: false, phase: "steps", qi: 0, qr: 0, qres: null, order: LQ.map(x => ({ ...x, o: shuffle(x.a) })) };
 S.hook = (k, first) => {
  if (k === "obj") L.fine10 = false; if (k === "fine" && S.oi === 1) L.fine10 = true;
  if (first && (k === "coarseHigh" || k === "crash")) L.mis.push(k === "crash" ? "Cracked a slide on high power" : "Used the coarse knob on high power");
  if (k === "crash") { lside(); return; }
  if (L.phase === "steps") { let moved = false; while (L.step < LSTEPS.length && LSTEPS[L.step][2]()) { L.step++; moved = true; } if (moved || first) lside(); }
 };
 lside(); need();
}
function lside() {
 const sd = $("side"), mis = L.mis.length;
 if (L.phase === "steps") {
  if (L.step >= LSTEPS.length) { L.phase = "q"; return lside(); }
  sd.innerHTML = `<h2>🪪 Driver's License</h2><p>Follow each step in order. The checklist moves on by itself.</p><ol class="steps">${LSTEPS.map((s, i) => `<li class="${i < L.step ? "done" : i === L.step ? "now" : "todo"}">${s[0]}${i === L.step ? `<small>${s[1]}</small>` : ""}</li>`).join("")}</ol>
  <div class="warn ${note ? "" : "hide"}" id="labWarn">${esc(note)}</div>
  ${S.broken ? `<div class="row"><button id="lNew">Get a new slide</button></div>` : ""}
  <p class="k">Mistakes so far: ${mis}</p>${labTips()}`;
  if (S.broken) $("lNew").onclick = () => { S.broken = false; S.z = Math.max(0, fp() - 8); warn(""); lside(); need(); };
  return;
 }
 if (L.phase === "q") {
  const x = L.order[L.qi];
  sd.innerHTML = `<h2>🪪 Check your skills</h2><p class="k">Question ${L.qi + 1} of ${LQ.length}</p><p><b>${x.q}</b></p><div class="opts">${x.o.map(t => `<button data-t="${esc(t)}" ${L.qres ? "disabled" : ""} class="${L.qres ? (t === x.a[0] ? "ok" : t === L.qres ? "no" : "") : ""}">${esc(t)}</button>`).join("")}</div>
  <div>${L.qres ? (L.qres === x.a[0] ? `<div class="fb ok"><b class="good">✅ Right!</b> ${esc(x.why)}</div>` : `<div class="fb no">${miss(x.q, x.a[0], L.qres, x.why, x.std)}</div>`) + `<div class="row"><button id="lNext">Next</button></div>` : ""}</div>`;
  sd.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { L.qres = b.dataset.t; const ok = L.qres === x.a[0]; if (ok) L.qr++; GS.answer(x.std, ok); lside(); });
  if (L.qres) $("lNext").onclick = () => { L.qres = null; L.qi++; if (L.qi >= LQ.length) { L.phase = "done"; finishLicense(); } lside(); };
  return;
 }
 const st = L.stars, nm = (GS.student() || {}).name || "";
 sd.innerHTML = `<h2>${st >= 2 ? "🎉 License earned!" : "Almost there"}</h2><p>Mistakes: <b>${mis}</b>${mis ? " (" + [...new Set(L.mis)].join("; ") + ")" : ""}. Questions: <b>${L.qr} of ${LQ.length}</b>. <span class="stars">${"★".repeat(st)}${"☆".repeat(3 - st)}</span></p>
 ${st >= 2 ? `<div class="cert" id="cert"><div class="k">Walker Labs</div><h2>Microscope Driver's License</h2><p style="margin:4px 0">This certifies that</p><div class="nm" id="certName">${esc(nm) || "&nbsp;"}</div><p style="margin:4px 0">can safely focus a compound microscope from 40× to 400×.</p><p class="stars" style="font-size:24px">${"★".repeat(st)}</p><p class="k">${new Date().toLocaleDateString()}</p></div>
 ${nm ? "" : `<label class="k">Your name for the license: <input id="certIn" style="font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line)"></label>`}` : `<p>Earn 2 or more stars to get your license: no more than 2 mistakes and at least 4 questions right.</p>`}
 <div class="row">${st >= 2 ? `<button id="lPrint">🖨 Print my license</button>` : ""}<button class="g" id="lAgain">Try again</button><button class="g" id="lLab">Go to the Slide Lab</button></div>`;
 const ci = $("certIn"); if (ci) ci.oninput = () => { $("certName").textContent = ci.value; };
 if ($("lPrint")) $("lPrint").onclick = () => { $("printSheet").innerHTML = $("cert").outerHTML; print(); };
 $("lAgain").onclick = license; $("lLab").onclick = slideMenu;
}
function finishLicense() { const mis = L.mis.length; L.stars = mis === 0 && L.qr >= 4 ? 3 : mis <= 2 && L.qr >= 4 ? 2 : 1; if (L.stars > P.lic) { P.lic = L.stars; keep(); } GS.run(`Driver's License: ${L.stars}/3 stars, ${mis} mistakes`); }

/* ===== Slide Lab ===== */
function slideMenu() {
 S.hook = null; setHud("Slide Lab"); show("vMenu");
 $("vMenu").innerHTML = `<h2>🧫 Slide Lab</h2><p class="k" style="margin:4px 0 0">Pick a slide. Some come ready to use. For others, you make a wet mount yourself.</p>
 <div class="slides">${ORDER.map(k => { const s = SL[k], r = P.rec[k]; return `<button data-k="${k}" class="${r ? "done" : ""}"><span class="e">${s.i}</span><b>${s.n}</b><small>${s.kind === "wet" ? "🧪 Make a wet mount" : s.kind === "dry" ? "Dry mount" : "Prepared slide"} · ${s.std}</small><small>${esc(s.blurb)}</small><small>${r ? `✅ Recorded at ${r.mag}×` : "Not recorded yet"}</small></button>`; }).join("")}</div>
 <div class="row"><button class="g" id="sPrint" ${Object.keys(P.rec).length ? "" : "disabled"}>🖨 Print my lab sheet</button><button class="g" id="sBack">Back to modes</button></div>`;
 $("vMenu").querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const k = b.dataset.k; SL[k].kind === "wet" ? prep(k) : openSlide(k, {}); });
 $("sBack").onclick = menu; $("sPrint").onclick = printSheet;
}
const PREP = {
 onion: [["Get the specimen", [["Use tweezers to peel the thin, see-through skin from inside an onion layer", "thin", "That skin is just one cell thick, so light can pass through it."], ["Cut a thick chunk of onion", "thick", "A thick piece stacks many layers of cells, so it will look dark and blurry."]]]],
 elodea: [["Get the specimen", [["Pluck one small leaf from the tip of the plant", "thin", "Elodea leaves are only two cells thick. Perfect."], ["Use a whole stem with many leaves", "thick", "Many leaves stacked up will block the light and look blurry."]]]],
 cheek: [["Get the specimen", [["Gently scrape the inside of your cheek with a clean, flat toothpick, then smear it on the slide", "thin", "Cheek cells come off easily. Throw the toothpick away right after."], ["Use a toothpick a classmate already used", "unsafe", "Never share a toothpick. Use a clean one so no germs are passed around."]]]],
 pond: [["Get the specimen", [["Use a dropper to take water from the bottom, near the plants and mud", "rich", "Most tiny living things live near the bottom and on the plants."], ["Take clear water from the very top", "sparse", "The top water is clear because few living things are in it."]]]]
};
const LIQ = {
 onion: [["Iodine stain", "iodine", "Iodine colors the cell walls and nucleus brown so they stand out."], ["Plain water", "none", "Onion cells are almost clear. Without stain they'll be very hard to see."]],
 cheek: [["Methylene blue stain", "blue", "Methylene blue colors the nucleus dark blue."], ["Plain water", "none", "Cheek cells are almost clear. Without stain they'll be very hard to see."]],
 elodea: [["Plain water", "water", "Elodea's chloroplasts are already green, so it needs no stain."], ["Iodine stain", "nope", "Elodea is already colorful, and stain would kill the living cells. You want to see them alive. Use water."]],
 pond: [["Nothing more, the pond water is your drop", "water", "The drop already holds the living things."], ["Iodine stain", "nope", "Stain would kill the tiny living things. You want to watch them move."]]
};
function prep(k) {
 setHud("Slide Lab", SL[k].n); show("vPrep");
 const st = [...PREP[k], ["Add liquid", LIQ[k].map(x => [x[0], x[1], x[2]])],
  ["Add the coverslip", [["Touch one edge of the coverslip to the drop, then slowly lower it at an angle", "ok", "Lowering it slowly at an angle pushes the air out."], ["Drop the coverslip flat on top", "bubbles", "Dropping it flat traps air. You'll see air bubbles: round circles with thick black edges."]]],
  ["Clean up the extra liquid", [["Touch a paper towel to the edge of the coverslip to soak up extra liquid", "ok", "Now the slide is dry underneath and won't drip on the microscope."], ["Wipe the paper towel across the top of the coverslip", "nope", "Wiping slides the coverslip and smears the specimen. Just touch the towel to the edge."]]]];
 const res = {}; let i = 0, fb = null;
 const r = () => {
  if (i >= st.length) {
   const notes = []; if (res.thick) notes.push("Your specimen is thick, so the image will look dark and blurry."); if (res.bubbles) notes.push("Air got trapped under the coverslip, so look for air bubbles."); if (res.stain === "none") notes.push("No stain, so the cells will be hard to see."); if (res.sparse) notes.push("Your drop came from the clear top water, so there may be very few living things.");
   $("vPrep").innerHTML = `<div class="card prep"><h2>Your ${esc(SL[k].n)} slide is ready!</h2><div class="bench">🔬🧫</div>${notes.length ? `<div class="warn">${notes.map(esc).join("<br>")} You can look anyway, or make a better slide.</div>` : `<p class="good"><b>Great slide: thin, no bubbles${LIQ[k][0][1] !== "water" ? ", stained" : ""}.</b></p>`}
   <div class="row"><button id="pGo">Put it on the microscope</button>${notes.length ? `<button class="g" id="pRe">Make a new slide</button>` : ""}<button class="g" id="pBack">Pick a different slide</button></div></div>`;
   $("pGo").onclick = () => openSlide(k, res); if ($("pRe")) $("pRe").onclick = () => prep(k); $("pBack").onclick = slideMenu; return;
  }
  const [t, ch] = st[i];
  $("vPrep").innerHTML = `<div class="card prep"><p class="stepn">Make a wet mount · Step ${i + 1} of ${st.length}</p><h2>${esc(SL[k].i + " " + t)}</h2><div class="bench">🧪 ${"▭"} 💧 ${i >= 2 ? "◻️" : ""}</div>
  ${(k === "onion" || k === "cheek") && i === 1 ? `<p class="k">🥽 Safety: stains can color your skin and clothes. Wear goggles and use only a drop.</p>` : ""}
  <div class="opts">${ch.map((c, j) => `<button data-j="${j}" ${fb ? "disabled" : ""} class="${fb && fb.j === j ? (fb.good ? "ok" : "no") : ""}">${esc(c[0])}</button>`).join("")}</div>
  ${fb ? `<div class="fb ${fb.good ? "ok" : "no"}">${fb.good ? "<b class='good'>✅ Good choice.</b>" : fb.block ? "<b class='bad'>Try again.</b>" : "<b class='bad'>Hmm.</b>"} ${esc(fb.t)}</div><div class="row"><button id="pNext">${fb.block ? "Choose again" : "Next step"}</button></div>` : ""}
  <div class="row"><button class="g" id="pBack">Pick a different slide</button></div></div>`;
  $("vPrep").querySelectorAll("[data-j]").forEach(b => b.onclick = () => { const c = ch[+b.dataset.j], v = c[1]; const good = ["thin", "rich", "ok", "iodine", "blue", "water"].includes(v), block = v === "unsafe" || v === "nope"; fb = { j: +b.dataset.j, good, block, t: c[2] };
   if (!block) { if (v === "thick") res.thick = true; if (v === "bubbles") res.bubbles = true; if (v === "sparse") res.sparse = true; if (t === "Add liquid") res.stain = v; } r(); });
  if (fb) $("pNext").onclick = () => { if (!fb.block) i++; fb = null; r(); };
  $("pBack").onclick = slideMenu;
 };
 r();
}
let REC = null;
function openSlide(k, prepRes) {
 setHud("Slide Lab", SL[k].n); show("vLab");
 resetScope({ lamp: true, oi: 0, z: 22, dia: 3 }); loadSlide(k, prepRes); S.clipped = true;
 REC = null; S.hook = (kind, first) => { if (kind === "crash" || kind === "coarseHigh" || kind === "obj" || kind === "clip") sside(); };
 sside(); need();
}
function sside() {
 const k = S.slide, s = SL[k], sd = $("side");
 if (!REC) {
  const pr = S.prep, tags = [pr.stain === "iodine" ? "iodine stain" : pr.stain === "blue" ? "methylene blue stain" : pr.stain === "none" ? "no stain" : "", pr.thick ? "thick" : "", pr.bubbles ? "air bubbles" : "", pr.sparse ? "top water" : ""].filter(Boolean);
  sd.innerHTML = `<h2>${s.i} ${esc(s.n)}</h2><p class="k">${s.kind === "wet" ? "Your wet mount" : s.kind === "dry" ? "Dry mount" : "Prepared slide"}${tags.length ? " · " + tags.join(", ") : ""}</p>
  <p>${{ e: "Find the e, then look at how the paper and ink look up close.", cork: "Find the cork slice and zoom in on the little boxes.", onion: "Find the onion skin and zoom in on one cell. Look for the wall and nucleus.", elodea: "Zoom in to 400× on one cell and watch the chloroplasts.", cheek: "Find a clump of cheek cells. Look for the nucleus.", pond: "Hunt for living things. They swim, so follow them with the stage arrows!", blood: "Red blood cells are tiny. You'll need 400×.", muscle: "Zoom in on one fiber. At 400× look for stripes.", salt: "Look at every power. Do you ever see cells?" }[k]}</p>
  ${k === "pond" ? `<label class="k" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="slow" ${S.slow ? "checked" : ""} style="width:20px;height:20px"> Add a drop of methyl cellulose to slow them down</label>` : ""}
  <div class="warn ${note ? "" : "hide"}" id="labWarn">${esc(note)}</div>
  <div class="row"><button id="rec">✏️ Record my observation</button>${S.broken || s.kind !== "prepared" ? `<button class="g" id="newS">${S.broken ? "Get a new slide" : "Make a new slide"}</button>` : ""}<button class="g" id="chg">Change slide</button></div>
  ${P.rec[k] ? `<p class="k">✅ You recorded this slide at ${P.rec[k].mag}×. Recording again replaces it.</p>` : ""}${labTips()}`;
  if ($("slow")) $("slow").onchange = e => { S.slow = e.target.checked; };
  $("rec").onclick = () => { REC = { mag: mag(), strokes: 0, sees: null, qi: 0, qres: null, qr: 0, order: s.q.map(x => ({ ...x, o: shuffle(x.a) })), seeOrder: shuffle(s.see) }; sside(); setTimeout(initSketch, 0); };
  if ($("newS")) $("newS").onclick = () => { if (s.kind === "wet" && !S.broken) prep(k); else { S.broken = false; S.z = Math.max(0, fp() - 8); warn(""); sside(); need(); } };
  $("chg").onclick = slideMenu;
  return;
 }
 const R = REC;
 if (!R.sees) {
  sd.innerHTML = `<h2>✏️ Record: ${esc(s.n)}</h2><p class="k">Step 1: Sketch what you see. Step 2: Check what you saw. Step 3: Answer the questions.</p>
  <div class="sketch"><canvas id="sk" width="560" height="560" aria-label="Sketch area"></canvas><div class="pens"><button class="g" data-c="#1f2933" aria-pressed="true">✏️ Pencil</button><button class="g" data-c="#2f6fde" aria-pressed="false">Blue</button><button class="g" data-c="#2f8f34" aria-pressed="false">Green</button><button class="g" data-c="#c2417f" aria-pressed="false">Pink</button><button class="g" data-c="#a0522d" aria-pressed="false">Brown</button><button class="g" id="skClr">Clear</button></div></div>
  <p>Magnification I sketched at: <select id="mag" style="font:inherit;padding:4px;border-radius:8px">${OBJ.map(o => `<option ${o.m * EYE === R.mag ? "selected" : ""}>${o.m * EYE}</option>`).join("")}</select>×</p>
  <h3>What can you see? Check all that are true.</h3><div class="checks">${R.seeOrder.map((x, j) => `<label><input type="checkbox" data-j="${j}"> ${esc(x[0])}</label>`).join("")}</div>
  <div id="rMsg"></div><div class="row"><button id="rNext">Check it</button><button class="g" id="rCancel">Back to the microscope</button></div>`;
  $("rCancel").onclick = () => { REC = null; sside(); };
  $("rNext").onclick = () => {
   if (!R.strokes) { $("rMsg").innerHTML = `<div class="warn">Sketch what you see first. Scientists always draw what they observe.</div>`; return; }
   const boxes = [...sd.querySelectorAll(".checks input")]; let ok = true;
   boxes.forEach(b => { const x = R.seeOrder[+b.dataset.j], right = !!x[1] === b.checked; if (!right) ok = false; b.parentNode.classList.add(x[1] ? "ok" : b.checked ? "no" : "x"); b.disabled = true; });
   R.mag = +$("mag").value; R.img = $("sk").toDataURL("image/jpeg", 0.6); R.seeOk = ok;
   R.seesTxt = R.seeOrder.filter(x => x[1]).map(x => x[0]).join(", ");
   GS.answer(s.std, ok);
   $("rMsg").innerHTML = ok ? `<div class="fb ok"><b class="good">✅ Great observing!</b> You checked exactly what's on this slide.</div>` : `<div class="fb no"><b class="bad">Not quite.</b> The green boxes are true for this slide. ${(S.sharpMax[k] || 0) < 400 && k !== "e" && k !== "salt" ? "Try looking at 400× next time." : ""}</div>`;
   $("rNext").textContent = R.order.length ? "Next: questions" : "Save my record"; $("rNext").onclick = () => { R.sees = true; if (!R.order.length) saveRec(); sside(); };
   $("rCancel").classList.add("hide");
  };
  return;
 }
 if (R.qi < R.order.length) {
  const x = R.order[R.qi];
  sd.innerHTML = `<h2>✏️ ${esc(s.n)}: questions</h2><p class="k">Question ${R.qi + 1} of ${R.order.length}</p><p><b>${esc(x.q)}</b></p><div class="opts">${x.o.map(t => `<button data-t="${esc(t)}" ${R.qres ? "disabled" : ""} class="${R.qres ? (t === x.a[0] ? "ok" : t === R.qres ? "no" : "") : ""}">${esc(t)}</button>`).join("")}</div>
  <div>${R.qres ? (R.qres === x.a[0] ? `<div class="fb ok"><b class="good">✅ Right!</b> ${esc(x.why)}</div>` : `<div class="fb no">${miss(x.q, x.a[0], R.qres, x.why, x.std)}</div>`) + `<div class="row"><button id="qNext">${R.qi === R.order.length - 1 ? "Save my record" : "Next"}</button></div>` : ""}</div>`;
  sd.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { R.qres = b.dataset.t; const ok = R.qres === x.a[0]; if (ok) R.qr++; GS.answer(x.std, ok); sside(); });
  if (R.qres) $("qNext").onclick = () => { R.qres = null; R.qi++; if (R.qi >= R.order.length) saveRec(); sside(); };
  return;
 }
 const n = Object.keys(P.rec).length;
 sd.innerHTML = `<h2>✅ Saved: ${esc(s.n)}</h2><p>Recorded at ${R.mag}×. ${R.order.length ? `Questions: ${R.qr} of ${R.order.length} right.` : ""}</p><p class="k">${n} of ${ORDER.length} slides recorded.</p><img src="${R.img}" alt="Your sketch" style="width:160px;height:160px;border-radius:50%;border:3px solid #33414c;display:block;margin:6px auto">
 <div class="row"><button id="sNextSl">Next slide</button><button class="g" id="sPrint2">🖨 Print my lab sheet</button><button class="g" id="sStay">Keep looking</button></div>`;
 $("sNextSl").onclick = slideMenu; $("sPrint2").onclick = printSheet; $("sStay").onclick = () => { REC = null; sside(); };
}
function saveRec() { const k = S.slide, R = REC; P.rec[k] = { mag: R.mag, img: R.img, sees: R.seesTxt + (R.seeOk ? "" : " (checklist had mistakes)"), q: R.order.length ? `${R.qr}/${R.order.length}` : "", at: new Date().toLocaleDateString() }; keep(); GS.run(`Recorded ${SL[k].n} at ${R.mag}×`); $("hStars").textContent = totalStars(); }
function initSketch() {
 const c = $("sk"); if (!c) return; const g = c.getContext("2d"); let col = "#1f2933", down = false, lx = 0, ly = 0;
 const guide = () => { g.fillStyle = "#fff"; g.fillRect(0, 0, 560, 560); g.strokeStyle = "#cbd5e1"; g.lineWidth = 3; g.beginPath(); g.arc(280, 280, 272, 0, 7); g.stroke(); };
 guide();
 const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 560, (e.clientY - r.top) / r.height * 560]; };
 c.onpointerdown = e => { e.preventDefault(); down = true; try { c.setPointerCapture(e.pointerId); } catch (x) {} [lx, ly] = pos(e); g.fillStyle = col; g.beginPath(); g.arc(lx, ly, 2.5, 0, 7); g.fill(); REC.strokes++; };
 c.onpointermove = e => { if (!down) return; const [x, y] = pos(e); g.strokeStyle = col; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(lx, ly); g.lineTo(x, y); g.stroke(); lx = x; ly = y; };
 c.onpointerup = c.onpointercancel = () => { down = false; };
 document.querySelectorAll(".pens [data-c]").forEach(b => b.onclick = () => { col = b.dataset.c; document.querySelectorAll(".pens [data-c]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
 $("skClr").onclick = () => { guide(); REC.strokes = 0; };
}
function printSheet() {
 const nm = (GS.student() || {}).name || "______________________";
 $("printSheet").innerHTML = `<h1 style="font-family:Fredoka,sans-serif;margin:0">Microscope Lab Sheet</h1><p>Name: <b>${esc(nm)}</b> · ${new Date().toLocaleDateString()} · Walker Labs Microscope Simulator</p>`
  + ORDER.filter(k => P.rec[k]).map(k => { const r = P.rec[k]; return `<div class="rec">${r.img ? `<img src="${r.img}" alt="">` : "<div>(sketch not saved on this device)</div>"}<div><h3 style="margin:0">${esc(SL[k].n)}</h3><p>Magnification: <b>${r.mag}×</b> · ${esc(r.at || "")}</p><p>What I saw: ${esc(r.sees || "")}</p>${r.q ? `<p>Questions right: ${esc(r.q)}</p>` : ""}<p>Living or nonliving? ____________ &nbsp; One cell or many? ____________</p></div></div>`; }).join("");
 print();
}

/* ===== Mystery Slides ===== */
let M = {};
function mystery() {
 const pool = shuffle(ORDER.filter(k => k !== "e")).slice(0, 6);
 M = { pool, i: 0, score: 0, a1: null, a2: null };
 mysRound();
}
function mysRound() {
 const k = M.pool[M.i]; setHud("Mystery Slides", `Slide ${M.i + 1} of 6`); show("vLab");
 const good = { onion: { stain: "iodine" }, cheek: { stain: "blue" } }[k] || {};
 resetScope({ lamp: true, oi: 0, z: 24, dia: 3 }); loadSlide(k, good); S.clipped = true; M.a1 = M.a2 = null;
 M.opts = shuffle([k].concat(shuffle(ORDER.filter(x => x !== k && x !== "e")).slice(0, 3)));
 S.hook = (kind) => { if (kind === "crash" || kind === "coarseHigh") mside(); };
 mside(); need();
}
function mside() {
 const k = M.pool[M.i], cells = k !== "salt", sd = $("side");
 if (M.i >= 6) return;
 const q1 = `<p><b>1. Is this specimen made of cells?</b></p><div class="opts">${["Yes", "No"].map(t => `<button data-a1="${t}" ${M.a1 ? "disabled" : ""} class="${M.a1 ? ((t === "Yes") === cells ? "ok" : t === M.a1 ? "no" : "") : ""}">${t}</button>`).join("")}</div>`;
 const q2 = M.a1 ? `<p><b>2. Which slide is it?</b></p><div class="opts">${M.opts.map(o => `<button data-a2="${o}" ${M.a2 ? "disabled" : ""} class="${M.a2 ? (o === k ? "ok" : o === M.a2 ? "no" : "") : ""}">${SL[o].i} ${esc(SL[o].n)}</button>`).join("")}</div>` : "";
 const why = { cork: "Empty boxes with walls only: dead plant cells.", onion: "Brick-shaped plant cells with walls and a nucleus, no chloroplasts.", elodea: "Plant cells with walls and lots of moving green chloroplasts.", cheek: "Rounded animal cells with a nucleus and no wall.", pond: "Tiny living things swimming, many made of just one cell.", blood: "Tiny round red cells with pale centers and a few purple white cells.", muscle: "Long striped fibers with many nuclei: muscle tissue.", salt: "Clear cubes at every power: crystals, not cells." }[k];
 sd.innerHTML = `<h2>❓ Mystery slide ${M.i + 1} of 6</h2><p class="k">Score: ${M.score} · Look at low power first, then zoom in to 400× for clues.</p><div class="warn ${note ? "" : "hide"}" id="labWarn">${esc(note)}</div>${S.broken ? `<div class="row"><button id="mNew">Get a new slide</button></div>` : ""}${q1}${q2}
 ${M.a2 ? `<div class="fb ${M.a2 === k ? "ok" : "no"}"><b>${M.a2 === k ? "✅ Right!" : "It was: " + esc(SL[k].n) + "."}</b> ${esc(why)}</div><div class="row"><button id="mNext">${M.i === 5 ? "See my score" : "Next mystery slide"}</button></div>` : ""}${labTips()}`;
 if ($("mNew")) $("mNew").onclick = () => { S.broken = false; S.z = Math.max(0, fp() - 8); warn(""); mside(); need(); };
 sd.querySelectorAll("[data-a1]").forEach(b => b.onclick = () => { M.a1 = b.dataset.a1; const ok = (M.a1 === "Yes") === cells; if (ok) M.score++; GS.answer("6.LS1.1", ok);
  if (!ok && window.MWExplain) MWExplain.miss({ t: "How can you tell under a microscope whether something is made of cells?", ch: ["Look for walls, membranes, or nuclei that repeat as small units", "Check if it is shiny", "See if it is bigger than 1 mm", "Check its color"], why: "Cells show up as small repeating units with walls or membranes, often with a nucleus.", std: "6.LS1.1", from: "Microscope Simulator" });
  mside(); });
 sd.querySelectorAll("[data-a2]").forEach(b => b.onclick = () => { M.a2 = b.dataset.a2; const ok = M.a2 === k; if (ok) M.score++; GS.answer(SL[k].std, ok); mside(); });
 if ($("mNext")) $("mNext").onclick = () => { M.i++; if (M.i >= 6) mysDone(); else mysRound(); };
}
function mysDone() {
 const st = M.score >= 11 ? 3 : M.score >= 8 ? 2 : 1; if (st > P.mys) { P.mys = st; keep(); } GS.run(`Mystery Slides: ${M.score}/12`);
 S.hook = null; setHud("Mystery Slides", "Done"); show("vMenu");
 $("vMenu").innerHTML = `<div class="card" style="max-width:640px;margin:auto"><h2>❓ Mystery Slides done!</h2><p>You scored <b>${M.score} of 12</b>. <span class="stars">${"★".repeat(st)}${"☆".repeat(3 - st)}</span></p><p class="k">Every living thing you saw was made of cells, either one cell (like a paramecium) or many (like an onion or your cheek). Salt never showed cells because it isn't living.</p><div class="row"><button id="mAgain">Play again</button><button class="g" id="mMenu">Modes</button></div></div>`;
 $("mAgain").onclick = mystery; $("mMenu").onclick = menu;
}

menu(); draw();

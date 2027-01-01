/* Typing Quest game logic. Data is in data.js (window.TQ_DATA). Page layout and styles are in index.html.
   Grades: every lesson is its own gradebook item ("lab:/typing/?l=<id>"), plus the Timed Typing Test, Daily Challenge,
   Problem Keys practice, Word Meteors and Typing Race ("lab:/typing/?m=<mode>"). Rows go to the Science tab of the results sheet,
   like Careers, so they show in Results, the Gradebook, My Progress (XP and Lab Coins) and can be assigned.
   Progress is kept on the device and rebuilt from the student's own saved rows (action "mine"), so it follows the student. */
(function () {
"use strict";
const D = window.TQ_DATA, $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const say = t => { const s = $("say"); if (!s) return; s.textContent = ""; setTimeout(() => { s.textContent = t; }, 30); };
const ALL = []; D.U.forEach((u, ui) => u.L.forEach((l, li) => ALL.push(Object.assign(l, { u, ui, li }))));
const LBY = {}; ALL.forEach(l => { LBY[l.id] = l; });
const STAR = n => "★".repeat(n) + "☆".repeat(3 - n);
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

/* ---------- student and saved progress ---------- */
function stu() { try { const s = window.mwStudent && window.mwStudent.get(); return s && s.name ? s : null; } catch (e) { return null; } }
const nk = s => s ? String(s.name).trim().toLowerCase().replace(/\s+/g, " ") + "|" + (s.hour || "") : "guest";
function blank() { return { best: {}, keys: {}, daily: [], meteor: 0, races: 0, raceTries: 0, test: 0, combo: 0, seen: {}, set: { sound: false, kb: true, hands: true, big: false } }; }
let P = blank();
function loadP() {
  P = blank();
  try { const x = JSON.parse(localStorage.getItem("typingQuest1|" + nk(stu())) || "null"); if (x) { Object.assign(P, x); P.set = Object.assign(blank().set, x.set || {}); } } catch (e) {}
  try { if (window.MWACC && MWACC.has("big")) P.set.big = true; } catch (e) {}
}
function saveP() { try { localStorage.setItem("typingQuest1|" + nk(stu()), JSON.stringify(P)); } catch (e) {} }
loadP();

/* goals and grading */
function grade() { const s = stu(); const g = s && String(s.grade).match(/[5-8]/); return g ? +g[0] : 6; }
function extraTime() { try { return !!(window.MWACC && MWACC.has("time")); } catch (e) { return false; } }
function goalFor(l) { let g = D.GOAL[grade()] || 22; g = Math.max(8, Math.round(g * (l ? l.u.f : 1))); if (extraTime()) g = Math.max(6, Math.round(g * 0.6)); return g; }
function passAcc(l) { return l && l.k === "boss" && l.ui >= 7 ? 90 : 85; }
function scoreOf(acc, wpm, goal) { return Math.round(75 * clamp((acc - 75) / 22, 0, 1) + 25 * clamp(wpm / goal, 0, 1)); }
function starsOf(acc, wpm, goal, need) { if (acc < need) return 0; if (acc >= 96 && wpm >= goal) return 3; if (acc >= 92 && wpm >= goal * 0.75) return 2; return 1; }
const best = id => P.best[id] || null;
const passed = id => !!(P.best[id] && P.best[id].st > 0);
const totalStars = () => Object.keys(P.best).reduce((a, k) => a + (LBY[k] ? P.best[k].st || 0 : 0), 0);
function unlocked(l) { if (l.ui === 0 && l.li === 0) return true; const i = ALL.indexOf(l); return passed(ALL[i - 1].id) || passed(l.id); }
function unitOpen(u) { return unlocked(u.L[0]); }
function curLesson() { for (const l of ALL) if (!passed(l.id)) return l; return null; }
function rankOf(st) { let r = D.RANKS[0], n = null; D.RANKS.forEach((x, i) => { if (st >= x[0]) { r = x; n = D.RANKS[i + 1] || null; } }); return { r, n }; }

/* critters: lesson critter when passed, shiny at 3 stars, mythics from badges */
function haveCrit(id) { if (id.indexOf("m-") === 0) return !!badgeFor(id); return passed(id); }
function shiny(id) { return id.indexOf("m-") !== 0 && (P.best[id] && P.best[id].st === 3); }
const CIDS = Object.keys(D.CRIT);
const nCrit = () => CIDS.filter(haveCrit).length, nShiny = () => CIDS.filter(shiny).length;
function maxWpm() { let m = P.test || 0; Object.keys(P.best).forEach(k => { const b = P.best[k]; if (b.a >= 90) m = Math.max(m, b.w || 0); }); return m; }

/* ---------- badges ---------- */
const BADGES = [
  ["first", "🎉", "First Keys", "Pass your first lesson.", () => ALL.some(l => passed(l.id))],
  ["u1", "⚓", "Home Row Hero", "Beat the Harbor Kraken.", () => passed("u1-b")],
  ["u2", "🏔️", "Peak Climber", "Beat the Peak Yeti.", () => passed("u2-b")],
  ["u3", "🌉", "Sky Walker", "Beat the Storm Griffin.", () => passed("u3-b")],
  ["u4", "🔤", "Alphabet Ace", "Beat the Bayou Gator King. You know every letter!", () => passed("u4-b")],
  ["u5", "⇧", "Shift Master", "Beat the Canyon Thunderbird.", () => passed("u5-b")],
  ["u6", "🔢", "Number Cruncher", "Beat the Number Golem.", () => passed("u6-b")],
  ["u7", "#️⃣", "Symbol Sage", "Beat the Swamp Hydra.", () => passed("u7-b")],
  ["u8", "🧪", "Science Scribe", "Beat Professor Glitch.", () => passed("u8-b")],
  ["u9", "🐲", "Typing Legend", "Beat the Keyboard Dragon, the final boss.", () => passed("u9-b")],
  ["acc", "🎯", "Sharp Shooter", "Finish a lesson with 100% accuracy.", () => Object.keys(P.best).some(k => LBY[k] && P.best[k].a >= 100), "m-acc"],
  ["c50", "🔥", "On Fire", "Get a 50-key combo (no mistakes in a row).", () => P.combo >= 50],
  ["c150", "☄️", "Unstoppable", "Get a 150-key combo.", () => P.combo >= 150, "m-combo"],
  ["w20", "🚲", "Cruising", "Type 20 words per minute with 90% accuracy.", () => maxWpm() >= 20],
  ["w30", "🏎️", "Speedster", "Type 30 words per minute with 90% accuracy.", () => maxWpm() >= 30],
  ["w40", "⚡", "Lightning Fingers", "Type 40 words per minute with 90% accuracy.", () => maxWpm() >= 40, "m-spd"],
  ["s50", "⭐", "Star Collector", "Earn 50 stars.", () => totalStars() >= 50],
  ["s120", "🌟", "Star Hoarder", "Earn 120 stars.", () => totalStars() >= 120],
  ["sh5", "✨", "Shiny Hunter", "Collect 5 shiny critters (3 stars on a lesson).", () => nShiny() >= 5],
  ["cr30", "🐾", "Critter Keeper", "Collect 30 critters.", () => nCrit() >= 30],
  ["d5", "📅", "Daily Typist", "Finish 5 Daily Challenges.", () => P.daily.length >= 5, "m-daily"],
  ["met", "🌠", "Meteor Defender", "Reach wave 8 in Word Meteors.", () => P.meteor >= 8, "m-meteor"],
  ["race", "🏁", "Race Winner", "Win a Typing Race.", () => P.races >= 1],
  ["boss", "👑", "Boss Slayer", "Beat every boss in Typing Quest.", () => D.U.every(u => passed(u.id + "-b")), "m-all"]
];
function badgeFor(cid) { const b = BADGES.find(x => x[5] === cid); return b && b[4]() ? b : null; }
const haveBadge = b => { try { return !!b[4](); } catch (e) { return false; } };

/* ---------- saving rows to the results sheet ---------- */
const VISIT = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const visitBest = {};
function cfg(cb) {
  if (window.RESULTS_URL !== undefined) return cb(window.RESULTS_URL);
  let n = 0; const t = setInterval(() => { if (window.RESULTS_URL !== undefined || ++n > 40) { clearInterval(t); if (window.RESULTS_URL === undefined) { const s = document.createElement("script"); s.src = "/tests/shared/config.js"; s.onload = () => cb(window.RESULTS_URL); s.onerror = () => cb(""); document.head.appendChild(s); } else cb(window.RESULTS_URL); } }, 150);
}
function post(body, beacon) {
  cfg(u => { if (!u) return; const b = JSON.stringify(body);
    try { if (beacon && navigator.sendBeacon && navigator.sendBeacon(u, new Blob([b], { type: "text/plain;charset=utf-8" }))) return; } catch (e) {}
    try { fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: b, keepalive: true }).catch(() => {}); } catch (e) {} });
}
/* one row per lesson (or mode) per visit; a better try in the same visit replaces the row */
function sendRow(key, title, r) {
  const s = stu(); if (!s) return false;
  const v = visitBest[key]; if (v && v.score > r.score) return true; visitBest[key] = r;
  const mc = Math.round(r.score / 10);
  post({ id: "lab:/typing/?" + key, sid: "lab-typing-" + key.replace(/[^a-z0-9-]/gi, "") + "-" + VISIT, name: s.name, hour: s.hour, grade: s.grade, test: title, standards: "Typing Lab",
    mc: mc, fib: 10, score: r.score, total: r.score, bonus: "", missed: String(r.missed).slice(0, 200), written: String(r.written || "").slice(0, 3900), area: "sci" });
  return true;
}
function missedTxt(st, wpm, acc, combo, weak) { return (st != null ? st + "★ · " : "") + wpm + " WPM · " + acc + "% accuracy · combo " + combo + (weak && weak.length ? " · Practice keys: " + weak.join(" ") : ""); }
function parseMissed(m) {
  m = String(m || ""); const g = re => { const x = m.match(re); return x ? +x[1] : null; };
  return { st: g(/(\d)★/), w: g(/(\d+) WPM/), a: g(/(\d+)% accuracy/), c: g(/combo (\d+)/), wave: g(/[Ww]ave (\d+)/), won: /1st place/.test(m) };
}
/* rebuild progress from the student's own rows (works on any device) */
function sync(done) {
  const s = stu(); if (!s) return done && done();
  cfg(u => { if (!u) return done && done();
    fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "mine", name: s.name, hour: s.hour }) })
      .then(r => r.json()).then(j => {
        if (!j || !j.ok || !Array.isArray(j.rows)) return;
        const days = new Set(P.daily); let raceRows = new Set();
        j.rows.forEach(r => {
          const id = String(r.id || ""); if (id.indexOf("lab:/typing/?") !== 0) return;
          const q = id.slice(13), x = parseMissed(r.missed), sc = Number(r.adj !== "" && r.adj != null && r.adj !== "EX" ? r.adj : r.score) || 0;
          if (q.indexOf("l=") === 0) { const lid = q.slice(2); if (!LBY[lid]) return;
            const b = P.best[lid] || { s: 0, st: 0, w: 0, a: 0, c: 0 };
            b.s = Math.max(b.s || 0, sc); b.st = Math.max(b.st || 0, x.st || 0); b.w = Math.max(b.w || 0, x.w || 0); b.a = Math.max(b.a || 0, x.a || 0); b.c = Math.max(b.c || 0, x.c || 0);
            P.best[lid] = b; P.combo = Math.max(P.combo, x.c || 0);
          } else if (q === "m=daily") { const d = String(r.at || "").slice(0, 10); if (d) days.add(d); }
          else if (q === "m=meteors") P.meteor = Math.max(P.meteor, x.wave || 0);
          else if (q === "m=race" || q === "m=classrace") { if (x.won) raceRows.add(String(r.at)); }
          else if (q === "m=test") { if ((x.a || 0) >= 90) P.test = Math.max(P.test, x.w || 0); }
          if (x.c) P.combo = Math.max(P.combo, x.c);
        });
        P.daily = Array.from(days).sort().slice(-60); P.races = Math.max(P.races, raceRows.size);
        saveP();
      }).catch(() => {}).then(() => done && done());
  });
}
window.mwLiveProgress = () => G ? "Typing Quest · " + (G.l ? G.l.u.n + ", " + G.l.n : G.title) + " · " + liveWpm() + " WPM" : "Typing Quest · " + (view || "map");

/* ---------- sounds (off unless turned on) ---------- */
let AC = null;
function tone(f, d, type, v) {
  if (!P.set.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(); o.type = type || "sine"; o.frequency.value = f; g.gain.value = v || 0.04; o.connect(g); g.connect(AC.destination);
    const t = AC.currentTime; g.gain.setValueAtTime(v || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d); } catch (e) {}
}
const sfx = { key: () => tone(660, 0.04, "triangle", 0.02), bad: () => tone(160, 0.12, "square", 0.03), word: () => tone(880, 0.06, "sine", 0.03),
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, "triangle", 0.05), i * 110)); }, star: () => tone(1175, 0.15, "sine", 0.05), boom: () => tone(90, 0.25, "sawtooth", 0.05) };

/* ---------- confetti and floating text ---------- */
function confetti(n) {
  if (RM) return; const box = document.createElement("div"); box.className = "cf"; document.body.appendChild(box);
  const cols = ["#f2b632", "#2f6fde", "#e8701a", "#2e9d52", "#a335ee", "#ff5c8a"];
  for (let i = 0; i < (n || 80); i++) { const p = document.createElement("i"); p.style.left = rnd(100) + "%"; p.style.background = pick(cols); p.style.animationDelay = (Math.random() * 0.5) + "s"; p.style.animationDuration = (1.6 + Math.random() * 1.4) + "s"; p.style.transform = "rotate(" + rnd(360) + "deg)"; box.appendChild(p); }
  setTimeout(() => box.remove(), 3600);
}
function floatTxt(el, txt, cls) {
  if (!el || RM) return; const r = el.getBoundingClientRect(), f = document.createElement("span"); f.className = "flt " + (cls || ""); f.textContent = txt;
  f.style.left = (r.left + r.width / 2 + scrollX) + "px"; f.style.top = (r.top + scrollY) + "px"; document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
}

/* ---------- lesson text ---------- */
const HOME = "asdfjkl;gh";
function keysUpTo(l) { let k = ""; for (const x of ALL) { if (x.keys) k += x.keys; if (x === l) break; } return k; }
function lettersUpTo(l) { return new Set(keysUpTo(l).replace(/[^a-z]/g, "")); }
function wordsFor(l, must) {
  const set = lettersUpTo(l); let w = D.WORDS.filter(x => [...x].every(c => set.has(c)));
  if (must) { const m = w.filter(x => [...must].some(c => x.indexOf(c) >= 0)); if (m.length >= 6) return m; }
  return w;
}
/* real words if there are enough, otherwise letter groups from the keys learned so far */
function wordPool(l) { const w = wordsFor(l); if (w.length >= 6) return w; const ks = keysUpTo(l).replace(/[^a-z;]/g, "").split(""); return groups(ks.length ? ks : ["f", "j"], 40, 2, 4); }
function groups(chars, n, minL, maxL) { const out = []; for (let i = 0; i < n; i++) { let g = ""; const L = minL + rnd(maxL - minL + 1); for (let j = 0; j < L; j++) g += pick(chars); out.push(g); } return out; }
function line(tokens, max) { let s = ""; for (const t of tokens) { if ((s + " " + t).trim().length > max) break; s = (s + " " + t).trim(); } return s; }
function wordsLine(list, max) { return line(shuffle(list).concat(shuffle(list)).concat(shuffle(list)), max); }
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
const NAMES_R = "Hope Jill Kim Lily Nora Mia Uma Ivan Omar Paul Yuri Lee Kyle Juan Noah Max Jade Luis Hank Jose Owen Ina Lena Milo Nick".split(" "); /* right-hand capitals: left Shift */
const NAMES_L = "Ana Sam Dan Fred Grace Wes Eva Rosa Tom Zoe Cara Vic Ben Tess Ava Sara Drew Gabe Eli Rex Faith Beth Carl Ella Theo".split(" "); /* left-hand capitals: right Shift */

function screensFor(l) {
  const k = l.k, S = [];
  if (k === "keys") {
    const nk = [...l.keys], prev = keysUpTo(l).replace(l.keys, "");
    const base = [...new Set(prev.split(""))].filter(c => /[a-z;]/.test(c));
    /* 1: meet the keys */
    let t = []; for (let r = 0; r < 3; r++) nk.forEach(c => t.push(c + c + c)); t.push(nk.join(""), nk.slice().reverse().join(""), nk.join(" "));
    S.push({ t: line(t.concat(t), 60), cap: "Meet the new keys" });
    /* 2: new keys with home row */
    const mixc = nk.concat(nk, nk, base);
    S.push({ t: line(groups(mixc, 40, 2, 4), 72), cap: "New keys and the keys you know" });
    if (/[a-z]/.test(l.keys)) {
      const w = wordsFor(l, l.keys.replace(/[^a-z]/g, ""));
      if (w.length >= 6) { S.push({ t: wordsLine(w, 80), cap: "Words with the new keys" }); S.push({ t: wordsLine(wordsFor(l), 90), cap: "Words you can type now" }); }
      else { S.push({ t: line(groups(mixc, 40, 3, 5), 80), cap: "Letter groups" }); }
    } else if (/[,.]/.test(l.keys)) {
      const w = wordsFor(l); let s = []; for (let i = 0; i < 8; i++) s.push(pick(w) + pick([",", ".", ",", "."])); S.push({ t: line(s, 70), cap: "Commas and periods after words" });
      let p = []; for (let i = 0; i < 4; i++) { const n = 3 + rnd(3); let ph = []; for (let j = 0; j < n; j++) ph.push(pick(w)); p.push(cap(ph.join(" ")).toLowerCase() + (i % 2 ? "." : ",")); } S.push({ t: p.join(" "), cap: "Phrases with commas and periods" });
    } else if (/[0-9]/.test(l.keys)) {
      const digs = keysUpTo(l).replace(/[^0-9]/g, "").split("");
      S.push({ t: line(groups(nk.concat(nk, digs), 30, 2, 3), 70), cap: "Number groups" });
      const w = wordsFor(l); let s = []; for (let i = 0; i < 10; i++) s.push(i % 2 ? pick(w) : groups(nk.concat(digs), 1, 1, 3)[0]); S.push({ t: line(s, 70), cap: "Numbers and words" });
    } else if (/['?":]/.test(l.keys)) {
      const pool = D.SENT.punct.filter(x => nk.some(c => x.indexOf(c) >= 0));
      S.push({ t: shuffle(pool).slice(0, 2).join(" "), cap: "Sentences" }); S.push({ t: shuffle(pool).slice(0, 2).join(" "), cap: "More sentences" });
    } else {
      const w = wordsFor(l); let s = []; for (let i = 0; i < 12; i++) s.push(i % 3 === 2 ? nk.join("") : (i % 2 ? pick(w) : pick(nk) + pick(w)));
      S.push({ t: line(s, 70), cap: "Symbols and words" });
      const pool = D.SYMS.filter(x => nk.some(c => x.indexOf(c) >= 0)); if (pool.length) S.push({ t: shuffle(pool).slice(0, 2).join(" "), cap: "Symbols in sentences" });
    }
  } else if (k === "words") {
    const w = l.pool ? D.SCIWORDS[l.pool] : wordsFor(l, l.ui > 0 ? D.U[l.ui].L.map(x => x.keys || "").join("").replace(/[^a-z]/g, "") : "");
    for (let i = 0; i < 4; i++) S.push({ t: wordsLine(w, 80), cap: "Words " + (i + 1) + " of 4" });
  } else if (k === "phrases") {
    const w = wordsFor(l);
    for (let i = 0; i < 3; i++) { let p = []; for (let j = 0; j < 14; j++) p.push(pick(w)); S.push({ t: line(p, 90), cap: "Phrase " + (i + 1) + " of 3" }); }
  } else if (k === "shift") {
    const N = l.side === "L" ? NAMES_R : NAMES_L, w = wordsFor(l);
    S.push({ t: line(shuffle(N), 70), cap: "Capital letters with " + (l.side === "L" ? "LEFT" : "RIGHT") + " Shift" });
    S.push({ t: line(shuffle(N).map(n => n + " " + pick(w)), 80), cap: "Names and words" });
    let s = []; for (let i = 0; i < 3; i++) s.push(pick(N) + " and " + pick(N) + " " + pick(["ran", "sat", "hid", "ate", "read", "drew", "sang", "won"]) + " " + pick(["fast", "here", "at home", "today", "at the lake", "again"]) + ".");
    S.push({ t: s.join(" "), cap: "Sentences" });
  } else if (k === "sent") {
    const pool = shuffle(D.SENT[l.pool] || D.SENT.cap); for (let i = 0; i < 3; i++) S.push({ t: pool.slice(i * 2, i * 2 + 2).join(" ") || pool[0], cap: "Sentences " + (i + 1) + " of 3" });
  } else if (k === "nums") {
    const pool = shuffle(D.NUMS); for (let i = 0; i < 3; i++) S.push({ t: pool.slice(i * 2, i * 2 + 2).join(" "), cap: "Sentences " + (i + 1) + " of 3" });
  } else if (k === "syms") {
    const pool = shuffle(D.SYMS); for (let i = 0; i < 3; i++) S.push({ t: pool.slice(i * 2, i * 2 + 2).join(" "), cap: "Sentences " + (i + 1) + " of 3" });
  } else if (k === "para") {
    const pool = shuffle(D.PARA[l.pool] || D.PARA.mix); const n = (l.pool === "email" || l.pool === "job") ? 2 : 1;
    for (let i = 0; i < n; i++) S.push({ t: pool[i], cap: "Paragraph " + (i + 1) + " of " + n });
    if (l.pool === "mix") S.push({ t: pool[1], cap: "Paragraph 2 of 2" }), S[0].cap = "Paragraph 1 of 2";
  }
  return S;
}
/* endless text for bosses, tests, races and meteors, using only keys the student has learned */
function streamFor(l, chars) {
  const u = l ? l.ui : unitReached(); let out = "";
  const add = s => { out += (out ? " " : "") + s; };
  while (out.length < chars) {
    if (l && l.pool && D.PARA[l.pool]) add(pick(D.PARA[l.pool]));
    else if (u <= 3) { const ll = l || lastKeyLesson(); const w = wordPool(ll); let p = []; for (let j = 0; j < 12; j++) p.push(pick(w)); add(p.join(" ") + (u === 3 ? pick([",", "."]) : "")); }
    else if (u === 4) add(pick(D.SENT.cap.concat(D.SENT.punct)));
    else if (u === 5) add(pick(D.NUMS.concat(D.SENT.cap)));
    else if (u === 6) add(pick(D.SYMS.concat(D.NUMS)));
    else add(pick(D.PARA.mix.concat(D.SENT.sci)));
  }
  return out;
}
function unitReached() { const c = curLesson(); return c ? c.ui : 8; }
function lastKeyLesson() { const c = curLesson(); if (!c) return ALL[ALL.length - 1]; const i = ALL.indexOf(c); return ALL[Math.max(0, i - 1)]; }

/* ---------- keyboard ---------- */
const ROWS = [["`1234567890-=", "lp lp lr lm li li ri ri rm rr rp rp rp"], ["qwertyuiop[]\\", "lp lr lm li li ri ri rm rr rp rp rp rp"], ["asdfghjkl;'", "lp lr lm li li ri ri rm rr rp rp"], ["zxcvbnm,./", "lp lr lm li li ri ri rm rr rp"]];
const SH = { "~": "`", "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=", "{": "[", "}": "]", "|": "\\", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/" };
const SHOW = {}; Object.keys(SH).forEach(k => { SHOW[SH[k]] = k; });
const FING = {}; ROWS.forEach(r => { const f = r[1].split(" "); [...r[0]].forEach((c, i) => { FING[c] = f[i]; }); });
const FNAME = { lp: "left pinky", lr: "left ring finger", lm: "left middle finger", li: "left index finger", ri: "right index finger", rm: "right middle finger", rr: "right ring finger", rp: "right pinky", th: "thumb" };
function keyInfo(ch) {
  if (ch === " ") return { k: " ", f: "th", sh: null };
  if (ch === "\n") return { k: "enter", f: "rp", sh: null };
  let k = ch, sh = false; if (/[A-Z]/.test(ch)) { k = ch.toLowerCase(); sh = true; } else if (SH[ch]) { k = SH[ch]; sh = true; }
  const f = FING[k] || "rp"; return { k, f, sh: sh ? (f[0] === "l" ? "R" : "L") : null };
}
function kbHTML() {
  let h = '<div class="kb" id="kb" aria-hidden="true">';
  ROWS.forEach((r, ri) => {
    const f = r[1].split(" "); h += '<div class="kr r' + ri + '">';
    if (ri === 1) h += '<span class="ky w15 lp" data-k="tab">tab</span>';
    if (ri === 2) h += '<span class="ky w18 lp" data-k="caps">caps</span>';
    if (ri === 3) h += '<span class="ky w23 lp" data-k="shL">shift</span>';
    [...r[0]].forEach((c, i) => { const top = SHOW[c] || ""; h += '<span class="ky ' + f[i] + (c === "f" || c === "j" ? " bump" : "") + '" data-k="' + esc(c) + '">' + (top ? "<small>" + esc(top) + "</small>" : "") + "<b>" + esc(c === "\\" ? "\\" : c.toUpperCase()) + "</b></span>"; });
    if (ri === 0) h += '<span class="ky w18 rp" data-k="bs">⌫</span>';
    if (ri === 2) h += '<span class="ky w20 rp" data-k="enter">enter</span>';
    if (ri === 3) h += '<span class="ky w26 rp" data-k="shR">shift</span>';
    h += "</div>";
  });
  return h + '<div class="kr"><span class="ky sp th" data-k=" ">space</span></div></div>';
}
function handsHTML() {
  const fx = [[18, 40, 15, 52], [38, 20, 15, 72], [58, 12, 15, 80], [78, 22, 15, 70], [100, 58, 16, 42]];
  const hand = (side) => { const ids = side === "l" ? ["lp", "lr", "lm", "li", "th"] : ["rp", "rr", "rm", "ri", "th"];
    let s = '<svg viewBox="0 0 130 140" class="hand ' + side + '" aria-hidden="true"><g' + (side === "r" ? ' transform="translate(130,0) scale(-1,1)"' : "") + '>';
    s += '<rect x="14" y="82" width="86" height="54" rx="22" class="palm"/>';
    fx.forEach((p, i) => { s += '<rect x="' + p[0] + '" y="' + p[1] + '" width="' + p[2] + '" height="' + p[3] + '" rx="7.5" class="fg ' + ids[i] + '" data-f="' + ids[i] + '"' + (i === 4 ? ' transform="rotate(35 108 80)"' : "") + "/>"; });
    return s + "</g></svg>"; };
  return '<div class="hands" id="hands">' + hand("l") + hand("r") + "</div>";
}
function lightKey(ch) {
  const kb = $("kb"); if (!kb) return; kb.querySelectorAll(".on").forEach(e => e.classList.remove("on"));
  const hs = $("hands"); if (hs) hs.querySelectorAll(".on").forEach(e => e.classList.remove("on"));
  if (ch == null) { if ($("fing")) $("fing").textContent = ""; return; }
  const ki = keyInfo(ch), q = s => kb.querySelector('[data-k="' + (s === '"' ? '\\"' : s === "\\" ? "\\\\" : s) + '"]');
  const e = q(ki.k); if (e) e.classList.add("on");
  if (ki.sh) { const s = q(ki.sh === "L" ? "shL" : "shR"); if (s) s.classList.add("on"); }
  if (hs) { hs.querySelectorAll('[data-f="' + ki.f + '"]').forEach(x => x.classList.add("on")); if (ki.sh) hs.querySelectorAll('[data-f="' + (ki.sh === "L" ? "lp" : "rp") + '"]').forEach(x => x.classList.add("on")); }
  const nm = ch === " " ? "Space" : ch === "\n" ? "Enter" : ch;
  if ($("fing")) $("fing").innerHTML = "<b>" + esc(nm) + "</b>: " + (ki.sh ? (ki.sh === "L" ? "hold LEFT Shift (left pinky) + " : "hold RIGHT Shift (right pinky) + ") : "") + esc(FNAME[ki.f]);
}

/* ---------- playing a lesson, boss, test, daily, practice or race ---------- */
let G = null, timer = null, view = "map";
function liveWpm() { if (!G || !G.t0) return 0; const ms = G.timed ? Date.now() - G.t0 : G.activeMs + (G.st0 ? (G.lastAt || Date.now()) - G.st0 : 0); return ms > 1500 ? Math.round(G.correct / 5 / (ms / 60000)) : 0; }
function liveAcc() { const n = G.correct + G.errors; return n ? Math.floor(100 * G.correct / n) : 100; }
function start(o) {
  clearInterval(timer);
  G = Object.assign({ screens: [], si: 0, correct: 0, errors: 0, combo: 0, maxCombo: 0, keyMiss: {}, keyHit: {}, t0: 0, st0: 0, lastAt: 0, activeMs: 0, timed: false, time: 0, ended: false }, o);
  if (G.timed && extraTime() && G.mode === "boss") { G.timed = false; G.screens = [{ t: streamFor(G.l, Math.round(goalFor(G.l) * 5 * (G.time / 60))).slice(0, 900), cap: "Take your time" }]; }
  view = "play"; document.body.classList.add("playing"); drawPlay(); loadScreen();
  timer = setInterval(tick, 200);
}
function drawPlay() {
  const l = G.l, boss = G.mode === "boss", race = G.mode === "race" || G.mode === "classrace";
  $("app").innerHTML = '<section class="play' + (P.set.big ? " big" : "") + '">' +
    '<div class="phd"><div><h2>' + esc(G.title) + '</h2><p class="k" id="pcap"></p></div><div class="chips">' +
    '<span class="chip" id="cT" title="Time">⏱ 0:00</span><span class="chip" id="cW" title="Words per minute">0 WPM</span><span class="chip" id="cA" title="Accuracy">100%</span><span class="chip combo" id="cC" title="Keys in a row with no mistakes">🔥 0</span></div></div>' +
    '<div class="wl-bar pbar" id="pbar" style="--p:0%"><i></i></div>' +
    (boss ? '<div class="boss" id="boss"><span class="be" id="bossE">' + l.u.boss.e + '</span><div class="bi"><b>' + esc(l.u.boss.n.replace(/^the /, "The ")) + '</b><div class="hp"><i id="hp" style="width:100%"></i></div><small class="k" id="hpT"></small></div></div>' : "") +
    (race ? '<div class="race" id="race"></div>' : "") +
    '<div class="tbox" id="tbox"><div class="txt" id="txt"></div><textarea id="cap" class="cap" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Type here"></textarea>' +
    '<button type="button" class="cue" id="cue">⌨️ Click here, then start typing</button></div>' +
    '<p class="fing" id="fing" aria-live="off"></p>' +
    (P.set.kb ? kbHTML() : "") + (P.set.hands && P.set.kb ? handsHTML() : "") +
    '<div class="row"><button type="button" class="g" id="pQuit">← Back</button><button type="button" class="g" id="pRe">↻ Start over</button>' +
    '<button type="button" class="g" id="pKb" aria-pressed="' + P.set.kb + '">' + (P.set.kb ? "Hide keyboard" : "Show keyboard") + "</button></div></section>";
  const cap = $("cap");
  $("tbox").onclick = () => cap.focus();
  cap.onfocus = () => { $("cue").hidden = true; $("tbox").classList.add("foc"); };
  cap.onblur = () => { if (G && !G.ended) { $("cue").hidden = false; $("cue").textContent = G.t0 ? "⏸ Paused. Click here to keep typing" : "⌨️ Click here, then start typing"; } $("tbox").classList.remove("foc"); };
  cap.addEventListener("keydown", e => {
    if (!G || G.ended) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") { e.preventDefault(); typed("\n"); return; }
    if (e.key === "Tab") { e.preventDefault(); return; }
    if (e.key === "Backspace") { e.preventDefault(); return; }
    if (e.key && e.key.length === 1) { e.preventDefault(); typed(e.key); }
  });
  cap.addEventListener("input", () => { const v = cap.value; cap.value = ""; if (!G || G.ended) return; if (v.length > 2) { noPaste(); return; } for (const ch of v) typed(ch === "\r" ? "\n" : ch); });
  cap.addEventListener("paste", e => { e.preventDefault(); noPaste(); }); cap.addEventListener("drop", e => e.preventDefault());
  $("pQuit").onclick = () => { if (G && G.t0 && !G.ended && !confirm("Leave now? This try will not be saved.")) return; stop(); G && G.back ? G.back() : home(); };
  $("pRe").onclick = () => { const o = G.restart; stop(); o(); };
  $("pKb").onclick = () => { P.set.kb = !P.set.kb; saveP(); const keep = G; drawPlay(); G = keep; renderText(); lightKey(G.screens[G.si].t[G.pos]); updHud(); };
  setTimeout(() => cap.focus(), 50);
}
function noPaste() { floatTxt($("tbox"), "Pasting doesn't count. Type it!", "dmg"); say("Pasting does not count. Type each key."); }
function stop() { clearInterval(timer); if (G) G.ended = true; document.body.classList.remove("playing"); }
function loadScreen() {
  const sc = G.screens[G.si]; G.pos = 0; G.state = new Array(sc.t.length).fill(0); G.err = false;
  if (G.st0) { G.activeMs += (G.lastAt || Date.now()) - G.st0; G.st0 = 0; }
  $("pcap").textContent = (G.screens.length > 1 ? "Part " + (G.si + 1) + " of " + G.screens.length + ": " : "") + (sc.cap || "");
  renderText(); lightKey(sc.t[0]); updHud();
}
function renderText() {
  const sc = G.screens[G.si], t = sc.t; let h = "";
  for (let i = 0; i < t.length; i++) { const c = t[i]; h += '<span class="' + cls(i) + '">' + (c === "\n" ? "↵</span><br><span class=\"nl\">" : c === " " ? " " : esc(c)) + "</span>"; }
  $("txt").innerHTML = h; G.spans = Array.prototype.filter.call($("txt").children, e => e.tagName === "SPAN" && !e.classList.contains("nl"));
  scrollTxt();
}
function cls(i) { const s = G.state[i]; return (s === 1 ? "ok" : s === 2 ? "fx" : "") + (i === G.pos ? " cur" + (G.err ? " bad" : "") : "") + (G.screens[G.si].t[i] === " " ? " spc" : ""); }
function paint(i) { const e = G.spans && G.spans[i]; if (e) e.className = cls(i); }
function scrollTxt() { const e = G.spans && G.spans[G.pos], box = $("txt"); if (!e || !box) return; const top = e.offsetTop - box.offsetTop; if (top > box.scrollTop + box.clientHeight - 60 || top < box.scrollTop) box.scrollTop = Math.max(0, top - 40); }
function typed(ch) {
  const sc = G.screens[G.si], want = sc.t[G.pos]; if (want == null) return;
  if (G.blockUntil && Date.now() < G.blockUntil) return;
  const now = Date.now(); if (!G.t0) G.t0 = now; if (!G.st0) G.st0 = now;
  const ok = ch === want || (want === "\n" && ch === " ") || (want === "’" && ch === "'");
  if (ok) {
    G.state[G.pos] = G.err ? 2 : 1; G.err = false; G.correct++; G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); G.lastAt = now;
    G.keyHit[want] = (G.keyHit[want] || 0) + 1; G.pos++; paint(G.pos - 1); paint(G.pos);
    if (want === " " || G.pos >= sc.t.length) { sfx.word(); if (G.mode === "boss") hitBoss(); } else sfx.key();
    if (G.combo && G.combo % 50 === 0) { floatTxt($("cC"), "🔥 " + G.combo + " combo!", "gold"); sfx.star(); }
    if (G.pos >= sc.t.length) { if (G.timed) { G.screens.push({ t: streamFor(G.l, 400), cap: sc.cap }); } nextScreen(); return; }
    scrollTxt(); lightKey(sc.t[G.pos]);
  } else {
    G.errors++; G.combo = 0; G.keyMiss[want] = (G.keyMiss[want] || 0) + 1; if (!G.err) { G.err = true; paint(G.pos); } sfx.bad();
    const b = $("tbox"); if (b && !RM) { b.classList.remove("shk"); void b.offsetWidth; b.classList.add("shk"); }
  }
  updHud();
}
function nextScreen() {
  if (G.si + 1 < G.screens.length) { G.si++; loadScreen(); return; }
  finish();
}
function tick() {
  if (!G || G.ended) return;
  if (G.timed && G.t0) { const left = G.time - (Date.now() - G.t0) / 1000; if (left <= 0) { finish(); return; } }
  updHud(); if (G.mode === "race") raceTick(); if (G.mode === "classrace") crLanes();
}
function updHud() {
  if (!G || !$("cT")) return;
  const el = G.t0 ? (Date.now() - G.t0) / 1000 : 0, show = G.timed ? Math.max(0, G.time - el) : el;
  $("cT").textContent = "⏱ " + Math.floor(show / 60) + ":" + String(Math.floor(show % 60)).padStart(2, "0");
  $("cW").textContent = liveWpm() + " WPM"; $("cA").textContent = liveAcc() + "%"; $("cC").textContent = "🔥 " + G.combo; $("cC").classList.toggle("hot", G.combo >= 25);
  let p; if (G.timed) p = G.t0 ? Math.min(100, 100 * el / G.time) : 0; else { const tot = G.screens.reduce((a, s) => a + s.t.length, 0), done = G.screens.slice(0, G.si).reduce((a, s) => a + s.t.length, 0) + G.pos; p = 100 * done / tot; }
  $("pbar").style.setProperty("--p", p.toFixed(1) + "%");
  if (G.mode === "boss") { const hpMax = G.hpMax, left = Math.max(0, hpMax - G.correct); $("hp").style.width = (100 * left / hpMax) + "%"; $("hpT").textContent = left ? "Health " + left + " · hits land when you type correctly" : "Defeated! Keep going for a better score."; }
}
function hitBoss() { const e = $("bossE"); if (!e || RM) return; e.classList.remove("hit"); void e.offsetWidth; e.classList.add("hit"); if (Math.random() < 0.35) floatTxt(e, "-" + (3 + rnd(6)), "dmg"); }
function weakKeys(km, kh) { return Object.keys(km).filter(k => k !== " " && k !== "\n").map(k => [k, km[k] / (km[k] + (kh[k] || 0))]).filter(x => x[1] >= 0.08).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]); }
function finish() {
  if (!G || G.ended) return; stop(); const g = G;
  if (g.st0) { g.activeMs += (g.lastAt || Date.now()) - g.st0; g.st0 = 0; }
  const ms = g.timed ? Math.min(g.time * 1000, Date.now() - g.t0) : g.activeMs;
  const wpm = ms > 0 ? Math.min(160, Math.round(g.correct / 5 / (ms / 60000))) : 0, acc = g.correct + g.errors ? Math.floor(100 * g.correct / (g.correct + g.errors)) : 0;
  Object.keys(g.keyMiss).forEach(k => { const v = P.keys[k] || (P.keys[k] = [0, 0]); v[1] += g.keyMiss[k]; }); Object.keys(g.keyHit).forEach(k => { const v = P.keys[k] || (P.keys[k] = [0, 0]); v[0] += g.keyHit[k]; });
  P.combo = Math.max(P.combo, g.maxCombo);
  g.res = { wpm, acc, ms, combo: g.maxCombo, weak: weakKeys(g.keyMiss, g.keyHit), chars: g.correct };
  if (g.correct < 5 && g.mode !== "classrace") { home(); return; }
  g.onEnd(g.res, g);
}

/* ---------- lessons ---------- */
function playLesson(l) {
  const boss = l.k === "boss", goal = goalFor(l);
  const o = { l, mode: boss ? "boss" : "lesson", title: (boss ? "" : "Lesson " + (l.li + 1) + ": ") + l.n, restart: () => playLesson(l), back: () => unitView(l.u), onEnd: lessonDone };
  if (boss) { o.timed = true; o.time = l.time; o.screens = [{ t: streamFor(l, Math.round(goal * 5 * l.time / 60 * 2.2) + 200), cap: "Type as much as you can before time runs out" }]; o.hpMax = Math.max(20, Math.round(goal * 5 * l.time / 60)); }
  else o.screens = screensFor(l);
  intro(l, () => { start(o); if (boss && G && !G.timed) G.hpMax = G.screens[0].t.length; });
}
function intro(l, go) {
  view = "intro"; const b = best(l.id), goal = goalFor(l), boss = l.k === "boss";
  const keys = l.keys ? [...l.keys].map(c => '<kbd class="big ' + keyInfo(c).f + '">' + esc(c) + "</kbd>").join("") : "";
  $("app").innerHTML = '<section class="card intro" style="--uc:' + l.u.c + '"><p class="k">' + l.u.e + " " + esc(l.u.n) + " · " + (boss ? "Boss battle" : "Lesson " + (l.li + 1) + " of " + (l.u.L.length - 1)) + "</p>" +
    "<h2>" + (boss ? '<span class="bossbig">' + l.u.boss.e + "</span> " : "") + esc(l.n) + "</h2>" + (keys ? '<div class="newk">' + keys + "</div>" : "") +
    "<p>" + esc(l.tip) + "</p>" +
    '<ul class="goals"><li>🎯 <b>Pass:</b> ' + passAcc(l) + "% accuracy or better</li><li>⭐⭐ " + "92% accuracy and " + Math.round(goal * 0.75) + " WPM</li><li>⭐⭐⭐ 96% accuracy and " + goal + " WPM" + (extraTime() ? " (your goal is adjusted)" : "") + "</li>" +
    (boss ? (extraTime() && boss ? "<li>⏱ No timer for you: type the whole passage at your own pace.</li>" : "<li>⏱ " + Math.round(l.time / 60) + " minute" + (l.time > 60 ? "s" : "") + "</li>") : "") + "</ul>" +
    (b ? '<p class="k">Your best: <span class="stars">' + STAR(b.st || 0) + "</span> · " + (b.w || 0) + " WPM · " + (b.a || 0) + "% · grade " + (b.s || 0) + "</p>" : "") +
    '<p class="k">Reward: ' + critChip(l.id, !passed(l.id)) + (passed(l.id) && !shiny(l.id) ? " · get 3 stars for the ✨ shiny one" : "") + "</p>" +
    '<div class="row"><button type="button" class="g" id="iBack">← Back</button><button type="button" id="iGo">' + (boss ? "⚔️ Start the battle" : "Start typing →") + "</button></div></section>";
  $("iBack").onclick = () => unitView(l.u); $("iGo").onclick = go; $("iGo").focus();
}
function critChip(id, hide) { const c = D.CRIT[id]; if (!c) return ""; return hide ? '<span class="cchip">🥚 a mystery ' + D.RAR[c[2]][0].toLowerCase() + " critter</span>" : '<span class="cchip">' + c[1] + " " + esc(c[0]) + "</span>"; }
function lessonDone(r, g) {
  const l = g.l, goal = goalFor(l), need = passAcc(l), st = starsOf(r.acc, r.wpm, goal, need), score = scoreOf(r.acc, r.wpm, goal);
  const had = best(l.id) || { s: 0, st: 0, w: 0, a: 0, c: 0 }, wasPassed = had.st > 0, wasShiny = had.st === 3, before = BADGES.filter(haveBadge).map(b => b[0]);
  P.best[l.id] = { s: Math.max(had.s || 0, score), st: Math.max(had.st || 0, st), w: Math.max(had.w || 0, r.wpm), a: Math.max(had.a || 0, r.acc), c: Math.max(had.c || 0, r.combo) };
  saveP();
  const newBadges = BADGES.filter(b => haveBadge(b) && before.indexOf(b[0]) < 0);
  const title = "Typing Quest: " + l.u.n + " · " + (l.k === "boss" ? l.n : "Lesson " + (l.li + 1) + ": " + l.n);
  const saved = sendRow("l=" + l.id, title, { score, missed: missedTxt(st, r.wpm, r.acc, r.combo, r.weak),
    written: title + "\nWPM " + r.wpm + " (goal " + goal + ") · Accuracy " + r.acc + "% (pass " + need + "%) · Stars " + st + " · Grade " + score + "\nLongest combo " + r.combo + " · Typing time " + Math.max(1, Math.round(r.ms / 60000)) + " min" + (r.weak.length ? "\nKeys to practice: " + r.weak.join(" ") : "") });
  const rewards = [];
  if (st > 0 && !wasPassed) rewards.push({ id: l.id, sh: st === 3 });
  else if (st === 3 && !wasShiny) rewards.push({ id: l.id, sh: true, up: true });
  newBadges.forEach(b => { if (b[5]) rewards.push({ id: b[5] }); });
  resultView({ g, r, st, score, goal, need, saved, rewards, newBadges, next: st > 0 ? ALL[ALL.indexOf(l) + 1] : null, l });
}
function resultView(o) {
  view = "result"; const { r, st, score, goal, need, l } = o, win = st > 0, boss = l && l.k === "boss";
  $("app").innerHTML = '<section class="card res">' +
    (boss ? '<div class="bossres ' + (win ? "won" : "") + '">' + l.u.boss.e + "</div>" : "") +
    "<h2>" + (o.head ? esc(o.head) : win ? (boss ? "Victory! You beat " + esc(l.u.boss.n) + "!" : st === 3 ? "Perfect! Three stars!" : "Lesson passed!") : (boss ? esc(l.u.boss.n.replace(/^the /, "The ")) + " got away this time." : "Almost there!")) + "</h2>" +
    (o.st != null ? '<div class="bigstars" id="bigS" aria-label="' + st + ' of 3 stars">' + [0, 1, 2].map(i => '<span class="' + (i < st ? "lit" : "") + '" style="animation-delay:' + (0.25 + i * 0.35) + 's">★</span>').join("") + "</div>" : "") +
    '<div class="stats"><div><b>' + r.wpm + "</b><small>WPM" + (goal ? " (goal " + goal + ")" : "") + "</small></div><div><b>" + r.acc + "%</b><small>accuracy" + (need ? " (pass " + need + "%)" : "") + "</small></div><div><b>" + r.combo + "</b><small>best combo</small></div>" + (score != null ? "<div><b>" + score + "</b><small>grade</small></div>" : "") + "</div>" +
    (o.extra || "") +
    (!win && need ? '<p class="fb">Slow down a little. You need ' + need + "% accuracy to pass. Every key you type right counts more than speed.</p>" : "") +
    (r.weak.length ? '<p class="k">Keys to practice: ' + r.weak.map(k => "<kbd>" + esc(k === "\n" ? "Enter" : k) + "</kbd>").join(" ") + ' <button type="button" class="g sm" id="rPk">Practice them</button></p>' : "") +
    '<div id="rew"></div>' +
    '<p class="save k" id="rSave">' + (o.saved ? "✅ Saved for Mr. Walker" + (stu() ? " as " + esc(stu().name) : "") + "." : stu() ? "" : '⚠ Sign in so Mr. Walker gets your grade and you earn Lab Coins. <button type="button" class="g sm" id="rSign">Sign in</button>') + "</p>" +
    '<div class="row">' + (o.again !== false ? '<button type="button" class="g" id="rAgain">↻ Try again</button>' : "") + '<button type="button" class="g" id="rMap">🗺️ Map</button>' +
    (o.next ? '<button type="button" id="rNext">Next: ' + esc(o.next.n) + " →</button>" : "") + (o.cert ? '<button type="button" class="g" id="rCert">🖨️ Certificate</button>' : "") + "</div></section>";
  if (win) { sfx.win(); if (boss || st === 3) confetti(boss ? 120 : 60); }
  [0, 1, 2].forEach(i => { if (i < (st || 0)) setTimeout(sfx.star, 300 + i * 350); });
  $("rMap").onclick = home; if ($("rAgain")) $("rAgain").onclick = o.g.restart; if ($("rNext")) $("rNext").onclick = () => playLesson(o.next);
  if ($("rPk")) $("rPk").onclick = () => problemKeys(r.weak);
  if ($("rSign")) $("rSign").onclick = () => window.mwStudent && mwStudent.signIn();
  if (boss && win) { const c = document.createElement("button"); c.type = "button"; c.className = "g"; c.textContent = "🖨️ Certificate"; c.onclick = () => cert(l.u); $("app").querySelector(".res .row").appendChild(c); }
  if (o.newBadges && o.newBadges.length) $("rew").insertAdjacentHTML("beforeend", '<div class="nb">' + o.newBadges.map(b => '<div class="bdg got"><span>' + b[1] + "</span><b>New badge: " + esc(b[2]) + "</b><small>" + esc(b[3]) + "</small></div>").join("") + "</div>");
  (o.rewards || []).forEach((w, i) => setTimeout(() => reveal(w), 900 + i * 400));
  say((win ? "Passed. " : "Not passed yet. ") + r.wpm + " words per minute, " + r.acc + " percent accuracy." + (st ? " " + st + " stars." : ""));
  const f = $("rNext") || $("rAgain") || $("rMap"); if (f) f.focus();
}
function critCard(id, sh, small) {
  const c = D.CRIT[id], rr = D.RAR[c[2]];
  return '<div class="crit r-' + c[2] + (sh ? " shiny" : "") + (small ? " sm" : "") + '" style="--rc:' + rr[1] + '"><div class="ce">' + c[1] + "</div><b>" + esc(c[0]) + "</b><small>" + (sh ? "✨ Shiny " : "") + rr[0] + "</small></div>";
}
function reveal(w) {
  const box = $("rew"); if (!box) return; const c = D.CRIT[w.id]; if (!c) return;
  const d = document.createElement("div"); d.className = "egg"; d.innerHTML = '<button type="button" class="eggb" aria-label="Open your critter egg">🥚<small>Tap to hatch!</small></button>';
  box.appendChild(d);
  const open = () => { d.innerHTML = '<div class="hatch">' + critCard(w.id, w.sh) + '<p><b>' + (w.up ? "Your " + esc(c[0]) + " turned ✨ shiny!" : "You found " + esc(c[0]) + "!") + "</b><br><small>" + esc(c[3]) + "</small></p></div>"; sfx.win(); if (c[2] === "l" || c[2] === "m" || w.sh) confetti(70); say("You found " + c[0] + ", a " + D.RAR[c[2]][0] + " critter."); };
  d.querySelector("button").onclick = open;
}

/* ---------- home: the island map ---------- */
function topBar() {
  const st = totalStars(), rk = rankOf(st), s = stu();
  const pct = rk.n ? Math.round(100 * (st - rk.r[0]) / (rk.n[0] - rk.r[0])) : 100;
  return '<div class="tbar"><div class="rank"><span class="re">' + rk.r[2] + '</span><div><b>' + esc(rk.r[1]) + '</b><div class="wl-bar" style="--p:' + pct + '%"><i></i></div><small class="k">' + (rk.n ? (rk.n[0] - st) + " more ★ to " + esc(rk.n[1]) : "Top rank!") + "</small></div></div>" +
    '<span class="chip">⭐ ' + st + "</span><span class=\"chip\">🐾 " + nCrit() + "/" + CIDS.length + "</span><span class=\"chip\">✨ " + nShiny() + "</span><span class=\"chip\">🏅 " + BADGES.filter(haveBadge).length + "/" + BADGES.length + "</span>" +
    '<nav class="tnav" aria-label="Typing Quest"><button type="button" data-v="map">🗺️ Map</button><button type="button" data-v="album">🐾 Critters</button><button type="button" data-v="badges">🏅 Badges</button><button type="button" data-v="practice">🎯 Practice</button><button type="button" data-v="arcade">🕹️ Arcade</button><button type="button" data-v="set" aria-label="Settings">⚙️</button></nav></div>' +
    (s ? "" : '<p class="warn">⚠ You are not signed in. Your progress stays on this device only and Mr. Walker will not see your grades. <button type="button" class="g sm" id="tSign">Sign in</button></p>');
}
function wireTop() {
  document.querySelectorAll(".tnav button").forEach(b => { b.classList.toggle("on", b.dataset.v === view); b.onclick = () => ({ map: home, album, badges: badgesView, practice: practiceView, arcade: arcadeView, set: settings })[b.dataset.v](); });
  if ($("tSign")) $("tSign").onclick = () => window.mwStudent && mwStudent.signIn();
}
function home() {
  stop(); G = null; view = "map"; stopCR(); const cur = curLesson(), dailyDone = P.daily.indexOf(today()) >= 0;
  $("app").innerHTML = topBar() +
    '<div class="hero card">' + (cur ? '<div><p class="k">Next up</p><h2>' + cur.u.e + " " + esc(cur.n) + '</h2><p class="k">' + esc(cur.u.n) + (cur.k === "boss" ? " · Boss battle" : " · Lesson " + (cur.li + 1)) + '</p></div><button type="button" id="hGo">' + (cur.k === "boss" ? "⚔️ Fight the boss" : "▶ Keep going") + "</button>" : '<div><h2>👑 You finished Typing Quest!</h2><p class="k">Go back for 3 stars on every lesson, or try the Arcade.</p></div><button type="button" id="hCert">🖨️ Final certificate</button>') + "</div>" +
    '<div class="daily card"><span class="de">📅</span><div><b>Daily Challenge</b><p class="k">' + (dailyDone ? "Done for today! Come back tomorrow." : "One quick typing challenge a day. Finish 5 for a mythic critter.") + '</p><div class="stamps">' + [0, 1, 2, 3, 4].map(i => '<span class="' + (i < Math.min(5, P.daily.length) ? "on" : "") + '">' + (i < P.daily.length ? "✔" : i + 1) + "</span>").join("") + "</div></div>" + '<button type="button" id="hDaily"' + (dailyDone ? ' class="g"' : "") + ">" + (dailyDone ? "Play again" : "Start") + "</button></div>" +
    '<h2 class="sec">The islands</h2><div class="isles">' + D.U.map((u, i) => {
      const open = unitOpen(u), st = u.L.reduce((a, l) => a + ((best(l.id) || {}).st || 0), 0), max = u.L.length * 3, done = passed(u.id + "-b");
      return '<button type="button" class="isle' + (open ? "" : " lock") + (cur && cur.u === u ? " here" : "") + '" data-u="' + i + '" style="--bg:' + u.bg + '" ' + (open ? "" : 'aria-disabled="true"') + '><span class="ie">' + (open ? u.e : "🔒") + '</span><b>' + (i + 1) + ". " + esc(u.n) + '</b><small>' + (open ? st + " / " + max + " ★" + (done ? " · boss beaten " + u.boss.e : "") : "Beat the boss before it to unlock") + "</small></button>";
    }).join("") + "</div>" +
    '<details class="card help"><summary>How Typing Quest works</summary><ul><li>Each island teaches new keys. Pass a lesson to unlock the next one.</li><li><b>Pass</b> with ' + "85% accuracy. <b>3 stars</b> means 96% accuracy and your speed goal (" + goalFor(D.U[8].L[0]) + " WPM for " + grade() + "th grade by the last island).</li><li>Every lesson you pass hatches a critter. 3 stars makes it ✨ shiny. Bosses give legendary critters. Big badges give mythic ones.</li><li>Your grade for each lesson is 75 points for accuracy and 25 points for speed. Try again any time: your best try counts.</li><li>Keep your eyes on the screen. Use the keyboard picture, not your hands!</li></ul></details>";
  wireTop();
  if ($("hGo")) $("hGo").onclick = () => playLesson(cur); if ($("hCert")) $("hCert").onclick = () => cert(null);
  $("hDaily").onclick = daily;
  document.querySelectorAll(".isle").forEach(b => b.onclick = () => { const u = D.U[+b.dataset.u]; if (!unitOpen(u)) { say("Locked. Beat the boss of the island before it."); b.classList.remove("shk"); void b.offsetWidth; b.classList.add("shk"); return; } unitView(u); });
}
function unitView(u) {
  stop(); G = null; stopCR(); view = "unit";
  $("app").innerHTML = topBar() + '<section class="unit" style="--bg:' + u.bg + ";--uc:" + u.c + '"><div class="uhd"><button type="button" class="g sm" id="uBack">← Map</button><h2>' + u.e + " " + esc(u.n) + "</h2><p>" + esc(u.blurb) + '</p></div><ol class="path">' +
    u.L.map((l, i) => { const b = best(l.id), op = unlocked(l), boss = l.k === "boss";
      return '<li class="' + (i % 2 ? "rt" : "lt") + '"><button type="button" class="node' + (boss ? " boss" : "") + (op ? "" : " lock") + (b && b.st ? " done" : "") + (op && !(b && b.st) ? " now" : "") + '" data-l="' + l.id + '"><span class="nn">' + (op ? (boss ? u.boss.e : i + 1) : "🔒") + '</span><span class="nt"><b>' + esc(l.n) + "</b><small>" + (b ? '<span class="stars">' + STAR(b.st || 0) + "</span> · grade " + (b.s || 0) : op ? "Ready" : "Locked") + "</small></span>" + (b && b.st ? '<span class="nc" title="' + esc(D.CRIT[l.id][0]) + '">' + D.CRIT[l.id][1] + (shiny(l.id) ? "✨" : "") + "</span>" : "") + "</button></li>"; }).join("") +
    "</ol>" + (passed(u.id + "-b") ? '<div class="row"><button type="button" class="g" id="uCert">🖨️ ' + esc(u.n) + " certificate</button></div>" : "") + "</section>";
  wireTop(); $("uBack").onclick = home; if ($("uCert")) $("uCert").onclick = () => cert(u);
  document.querySelectorAll(".node").forEach(b => b.onclick = () => { const l = LBY[b.dataset.l]; if (!unlocked(l)) { say("Locked. Pass the lesson before it first."); return; } playLesson(l); });
  const n = document.querySelector(".node.now") || document.querySelector(".node"); if (n) n.focus();
}

/* ---------- critter album and badges ---------- */
function album() {
  stop(); G = null; stopCR(); view = "album";
  const sec = (title, ids) => '<h3 class="sec">' + title + '</h3><div class="alb">' + ids.map(id => haveCrit(id) ? '<button type="button" class="cb" data-c="' + id + '">' + critCard(id, shiny(id), true) + "</button>" : '<div class="crit sm unk"><div class="ce">❔</div><b>???</b><small>' + D.RAR[D.CRIT[id][2]][0] + "</small></div>").join("") + "</div>";
  $("app").innerHTML = topBar() + '<section class="card"><h2>🐾 Critter collection</h2><p class="k">' + nCrit() + " of " + CIDS.length + " critters · " + nShiny() + " shiny. Pass lessons to hatch critters, get 3 stars to make them shiny, beat bosses for legendaries, and earn big badges for mythics.</p>" +
    D.U.map(u => sec(u.e + " " + esc(u.n), u.L.map(l => l.id))).join("") + sec("🌟 Mythic critters", CIDS.filter(id => id.indexOf("m-") === 0)) + '<div id="cDet" class="cdet" aria-live="polite"></div></section>';
  wireTop();
  document.querySelectorAll(".cb").forEach(b => b.onclick = () => { const id = b.dataset.c, c = D.CRIT[id], from = LBY[id] ? "From " + LBY[id].u.n + ": " + LBY[id].n : (BADGES.find(x => x[5] === id) || [])[2] ? "From the badge " + BADGES.find(x => x[5] === id)[2] : "";
    $("cDet").innerHTML = critCard(id, shiny(id)) + "<div><b>" + esc(c[0]) + "</b><p>" + esc(c[3]) + '</p><p class="k">' + esc(from) + (LBY[id] && !shiny(id) ? " · Get 3 stars on that lesson for the shiny version." : "") + "</p></div>"; });
}
function badgesView() {
  stop(); G = null; stopCR(); view = "badges";
  $("app").innerHTML = topBar() + '<section class="card"><h2>🏅 Badges</h2><div class="bgrid">' + BADGES.map(b => { const h = haveBadge(b); return '<div class="bdg' + (h ? " got" : "") + '"><span>' + (h ? b[1] : "🔒") + "</span><b>" + esc(b[2]) + "</b><small>" + esc(b[3]) + (b[5] ? " Reward: a mythic critter." : "") + "</small></div>"; }).join("") + "</div>" +
    '<h3 class="sec">Your records</h3><div class="stats"><div><b>' + maxWpm() + "</b><small>best WPM (90%+ accuracy)</small></div><div><b>" + P.combo + "</b><small>longest combo</small></div><div><b>" + P.meteor + "</b><small>best Meteor wave</small></div><div><b>" + P.races + "</b><small>races won</small></div><div><b>" + P.daily.length + "</b><small>daily challenges</small></div></div></section>";
  wireTop();
}

/* ---------- practice: timed test, daily challenge, problem keys ---------- */
function practiceView() {
  stop(); G = null; stopCR(); view = "practice"; const pk = topProblemKeys();
  $("app").innerHTML = topBar() + '<section class="card"><h2>🎯 Practice</h2><div class="modes">' +
    '<div class="mode"><span>⏱️</span><b>Timed Typing Test</b><p class="k">Type for 1, 2 or 3 minutes. Your speed and accuracy are saved for Mr. Walker.</p><div class="row"><button type="button" data-t="60">1 minute</button><button type="button" class="g" data-t="120">2 minutes</button><button type="button" class="g" data-t="180">3 minutes</button></div></div>' +
    '<div class="mode"><span>🩹</span><b>Problem Keys</b><p class="k">' + (pk.length ? "Your trickiest keys: " + pk.map(k => "<kbd>" + esc(k) + "</kbd>").join(" ") : "Play a few lessons first. Then this drill picks the keys you miss most.") + '</p><div class="row"><button type="button" id="pPk"' + (pk.length ? "" : " disabled") + ">Practice my keys</button></div></div>" +
    '<div class="mode"><span>📅</span><b>Daily Challenge</b><p class="k">A new challenge every day.</p><div class="row"><button type="button" id="pDaily">Play</button></div></div></div></section>';
  wireTop();
  document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => timedTest(+b.dataset.t));
  $("pPk").onclick = () => problemKeys(pk); $("pDaily").onclick = daily;
}
function topProblemKeys() { return Object.keys(P.keys).filter(k => k.trim() && P.keys[k][1] >= 3).map(k => [k, P.keys[k][1] / (P.keys[k][0] + P.keys[k][1])]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]); }
function modeDone(key, title, goal, extraTxt) {
  return (r, g) => {
    const score = scoreOf(r.acc, r.wpm, goal), before = BADGES.filter(haveBadge).map(b => b[0]);
    if (key === "m=test" && r.acc >= 90) P.test = Math.max(P.test, r.wpm);
    if (key === "m=daily" && P.daily.indexOf(today()) < 0) { P.daily.push(today()); P.daily = P.daily.slice(-60); }
    let place = ""; if (key === "m=race") { P.raceTries++; place = g.place || ""; if (place === 1) P.races++; }
    saveP();
    const nb = BADGES.filter(b => haveBadge(b) && before.indexOf(b[0]) < 0);
    const missed = (place ? ["1st", "2nd", "3rd", "4th"][place - 1] + " place · " : "") + missedTxt(null, r.wpm, r.acc, r.combo, r.weak);
    const saved = sendRow(key, title, { score, missed, written: title + "\nWPM " + r.wpm + " (goal " + goal + ") · Accuracy " + r.acc + "% · Grade " + score + "\nLongest combo " + r.combo + (r.weak.length ? "\nKeys to practice: " + r.weak.join(" ") : "") });
    resultView({ g, r, st: null, score, goal, need: null, saved, rewards: nb.filter(b => b[5]).map(b => ({ id: b[5] })), newBadges: nb, l: null, extra: extraTxt ? extraTxt(r, g) : "", head: { "m=race": "Race finished!", "m=test": "Test complete!", "m=daily": "Daily Challenge done!", "m=practice": "Practice done!" }[key] });
  };
}
function timedTest(sec) {
  const goal = goalFor(null), t = "Timed Typing Test (" + (sec / 60) + " min)";
  start({ mode: "test", title: t, timed: true, time: sec, screens: [{ t: streamFor(null, Math.round(goal * 5 * sec / 60 * 2.5) + 300), cap: "Type until the timer runs out" }], restart: () => timedTest(sec), back: practiceView, onEnd: modeDone("m=test", t, goal) });
}
function problemKeys(keys) {
  keys = (keys || []).filter(k => k.trim()); if (!keys.length) return practiceView();
  const letters = keys.filter(k => /[a-z]/i.test(k)).map(k => k.toLowerCase()), lw = wordsFor(lastKeyLesson());
  const w = D.WORDS.filter(x => letters.some(c => x.indexOf(c) >= 0) && lw.indexOf(x) >= 0);
  const S = [{ t: line(groups(keys.concat(keys), 30, 2, 4), 70), cap: "Warm up your problem keys" }];
  if (w.length >= 5) { S.push({ t: wordsLine(w, 80), cap: "Words with your problem keys" }); S.push({ t: wordsLine(w, 80), cap: "More words" }); }
  else S.push({ t: line(groups(keys.concat(keys, "asdfjkl".split("")), 30, 2, 4), 70), cap: "Mixed practice" });
  start({ mode: "practice", title: "Problem Keys: " + keys.join(" "), screens: S, restart: () => problemKeys(keys), back: practiceView, onEnd: modeDone("m=practice", "Typing Quest: Problem Keys practice", goalFor(lastKeyLesson())) });
}
function daily() {
  const d = today(), seed = [...d].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), u = unitReached();
  const pool = u >= 4 ? D.SENT.sci.concat(D.SENT.cap, D.SENT.punct) : null; let t;
  if (pool) t = [pool[seed % pool.length], pool[(seed >> 3) % pool.length]].join(" ");
  else { const w = wordPool(lastKeyLesson()); let p = []; for (let i = 0; i < 12; i++) p.push(w[((seed >> (i % 8)) * (i + 3)) % w.length]); t = p.join(" "); }
  start({ mode: "daily", title: "Daily Challenge · " + new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }), screens: [{ t, cap: "Today's challenge" }], restart: daily, back: home, onEnd: modeDone("m=daily", "Typing Quest: Daily Challenge", goalFor(lastKeyLesson())) });
}

/* ---------- arcade: Typing Race and Word Meteors ---------- */
function arcadeView() {
  stop(); G = null; view = "arcade"; stopMet(); stopCR();
  $("app").innerHTML = topBar() + '<section class="card"><h2>🕹️ Arcade</h2><p class="k">Games use only the keys you have learned so far. Scores are saved for Mr. Walker too.</p><div class="modes">' +
    '<div class="mode"><span>👥</span><b>Race classmates</b><p class="k">When Mr. Walker opens a class race on the board, type the race code and race everyone in the room.</p><div class="row"><button type="button" id="aClass">Join a race</button></div></div>' +
    '<div class="mode"><span>🏁</span><b>Typing Race</b><p class="k">Race three typing bots to the finish line. The bots start when you type your first key.</p><div class="row"><button type="button" id="aRace">Race!</button></div></div>' +
    '<div class="mode"><span>☄️</span><b>Word Meteors</b><p class="k">Words fall from the sky. Type a word to blast it before it hits your base. Best wave: ' + P.meteor + ' (wave 8 earns a mythic critter).</p><div class="row"><button type="button" id="aMet">Play</button></div></div></div></section>';
  wireTop(); $("aRace").onclick = race; $("aMet").onclick = meteors; $("aClass").onclick = classJoin;
}
const BOTS = [["🚙", "Byte", 0.7], ["🚕", "Pixel", 0.95], ["🚓", "Turbo", 1.15]];
function race() {
  const goal = goalFor(lastKeyLesson()), u = unitReached(); let t;
  if (u >= 4) t = shuffle(D.SENT.cap.concat(D.SENT.sci, D.SENT.punct)).slice(0, 3).join(" ");
  else { const w = wordPool(lastKeyLesson()); let p = []; for (let i = 0; i < 40; i++) p.push(pick(w)); t = line(p, 150); }
  start({ mode: "race", title: "Typing Race", screens: [{ t, cap: "Beat the bots to the finish line" }], goal, restart: race, back: arcadeView,
    onEnd: modeDone("m=race", "Typing Quest: Typing Race", goal, (r, g) => '<p class="place">' + ["🥇 1st place!", "🥈 2nd place", "🥉 3rd place", "4th place"][g.place - 1] + "</p>") });
  drawRace();
}
/* a small Walker Labs avatar (/shared/avatar.js) before a racer's name: the student's own, or a classmate's */
function lnAv(code) { return code && window.MW_AV ? '<span class="lnav" aria-hidden="true" style="display:inline-block;width:22px;height:22px;vertical-align:-6px;margin-right:4px;border-radius:50%;overflow:hidden">' + MW_AV.svg(code, 22) + "</span>" : ""; }
function myAv() { return window.MW_AV ? MW_AV.mine() : ""; }
function drawRace() {
  if (!$("race")) return; const lanes = [["🏎️", "You"]].concat(BOTS.map(b => [b[0], b[1]]));
  $("race").innerHTML = lanes.map((l, i) => '<div class="lane"><span class="ln">' + (i === 0 ? lnAv(myAv()) : "") + esc(l[1]) + '</span><div class="trk"><span class="car" id="car' + i + '">' + l[0] + '</span><span class="fin">🏁</span></div></div>').join("");
}
function raceTick() {
  if (!G || G.mode !== "race") return; const len = G.screens[0].t.length, el = G.t0 ? (Date.now() - G.t0) / 1000 : 0;
  const pos = [G.pos / len].concat(BOTS.map(b => Math.min(1, el * (G.goal * b[2] * 5 / 60) / len)));
  pos.forEach((p, i) => { const c = $("car" + i); if (c) c.style.left = "calc(" + (p * 100).toFixed(1) + "% - " + (p * 34).toFixed(1) + "px)"; });
  G.place = 1 + BOTS.filter(b => el * (G.goal * b[2] * 5 / 60) >= len && el > 0).length;
}
let MET = null;
function stopMet() { document.body.classList.remove("playing"); if (MET) { MET.on = false; cancelAnimationFrame(MET.raf); MET = null; } }
function meteors() {
  stop(); G = null; stopMet(); view = "meteors"; document.body.classList.add("playing");
  let words = wordsFor(lastKeyLesson()).filter(w => w.length >= 2); if (words.length < 8) { const ks = keysUpTo(lastKeyLesson()).replace(/[^a-z;]/g, "").split(""); words = groups(ks.length ? ks : ["f", "j"], 40, 2, 4); }
  $("app").innerHTML = '<section class="met' + (P.set.big ? " big" : "") + '"><div class="phd"><div><h2>☄️ Word Meteors</h2><p class="k">Type a falling word to blast it. Don\'t let them hit your base!</p></div><div class="chips"><span class="chip" id="mW">Wave 1</span><span class="chip" id="mS">0 points</span><span class="chip" id="mL">❤️❤️❤️</span><span class="chip combo" id="mC">🔥 0</span></div></div>' +
    '<div class="field" id="field"><div class="base">🏠🛰️🏠</div><textarea id="cap" class="cap" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Type the falling words"></textarea><button type="button" class="cue" id="cue">☄️ Click here to start</button><p class="typed" id="mT"></p></div>' +
    '<div class="row"><button type="button" class="g" id="mQuit">← Arcade</button></div></section>';
  const M = MET = { on: false, words, list: [], wave: 1, toSpawn: 7, spawnT: 0, score: 0, lives: 3, tgt: null, correct: 0, errors: 0, combo: 0, maxCombo: 0, t0: 0, last: 0, keyMiss: {}, keyHit: {} };
  const cap = $("cap"), field = $("field");
  field.onclick = () => cap.focus();
  cap.onfocus = () => { $("cue").hidden = true; if (!M.on && M.lives > 0) { M.on = true; M.last = performance.now(); if (!M.t0) M.t0 = Date.now(); M.raf = requestAnimationFrame(loop); } };
  cap.onblur = () => { if (M.lives > 0 && MET === M) { M.on = false; cancelAnimationFrame(M.raf); $("cue").hidden = false; $("cue").textContent = "⏸ Paused. Click to keep playing"; } };
  cap.addEventListener("keydown", e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key && e.key.length === 1) { e.preventDefault(); key(e.key); } else if (e.key === "Backspace" || e.key === "Tab" || e.key === "Enter") e.preventDefault(); });
  cap.addEventListener("input", () => { const v = cap.value; cap.value = ""; if (v.length > 2) return; for (const ch of v) key(ch); });
  cap.addEventListener("paste", e => e.preventDefault());
  $("mQuit").onclick = () => { stopMet(); arcadeView(); };
  function spawn() {
    const w = pick(M.words), el = document.createElement("span"); el.className = "mw"; el.innerHTML = '<i>☄️</i><b></b><span>' + esc(w) + "</span>";
    const x = 4 + Math.random() * 78; el.style.left = x + "%"; field.appendChild(el);
    M.list.push({ w, el, y: -30, v: 26 + M.wave * 7 + Math.random() * 10, done: 0 }); M.toSpawn--;
  }
  function key(ch) {
    if (!M.on) return; ch = ch.toLowerCase();
    if (!M.tgt) { const c = M.list.filter(m => m.w[0] === ch).sort((a, b) => b.y - a.y)[0]; if (c) { M.tgt = c; c.el.classList.add("tg"); } }
    const t = M.tgt;
    if (t && t.w[t.done] === ch) { t.done++; M.correct++; M.combo++; M.maxCombo = Math.max(M.maxCombo, M.combo); M.keyHit[ch] = (M.keyHit[ch] || 0) + 1; sfx.key();
      t.el.querySelector("b").textContent = t.w.slice(0, t.done); t.el.querySelector("span").textContent = t.w.slice(t.done);
      if (t.done >= t.w.length) { M.score += 10 * t.w.length + Math.min(50, M.combo); boom(t); M.tgt = null; }
    } else { M.errors++; M.combo = 0; if (t) M.keyMiss[t.w[t.done]] = (M.keyMiss[t.w[t.done]] || 0) + 1; sfx.bad(); }
    hud();
  }
  function boom(m) { sfx.boom(); m.el.classList.add("pop"); m.el.querySelector("i").textContent = "💥"; setTimeout(() => m.el.remove(), 300); M.list = M.list.filter(x => x !== m); }
  function hud() { $("mW").textContent = "Wave " + M.wave; $("mS").textContent = M.score.toLocaleString() + " points"; $("mL").textContent = "❤️".repeat(M.lives) + "🖤".repeat(3 - M.lives); $("mC").textContent = "🔥 " + M.combo; $("mT").textContent = M.tgt ? M.tgt.w.slice(0, M.tgt.done) : ""; }
  function loop(now) {
    if (!M.on || MET !== M) return; const dt = Math.min(0.05, (now - M.last) / 1000); M.last = now;
    M.spawnT -= dt; if (M.toSpawn > 0 && M.spawnT <= 0) { spawn(); M.spawnT = Math.max(0.9, 2.6 - M.wave * 0.18); }
    const H = field.clientHeight - 50;
    M.list.slice().forEach(m => { m.y += m.v * dt; m.el.style.transform = "translateY(" + m.y.toFixed(1) + "px)";
      if (m.y >= H) { M.lives--; if (M.tgt === m) M.tgt = null; m.el.remove(); M.list = M.list.filter(x => x !== m); M.combo = 0; field.classList.remove("shk"); void field.offsetWidth; if (!RM) field.classList.add("shk"); sfx.bad(); } });
    if (M.lives <= 0) { hud(); return end(); }
    if (M.toSpawn <= 0 && !M.list.length) { M.wave++; M.toSpawn = 6 + M.wave; M.spawnT = 1.5; floatTxt($("mW"), "Wave " + M.wave + "!", "gold"); sfx.star(); }
    hud(); M.raf = requestAnimationFrame(loop);
  }
  function end() {
    M.on = false; document.body.classList.remove("playing"); const ms = Date.now() - M.t0, wpm = Math.min(160, Math.round(M.correct / 5 / Math.max(0.1, ms / 60000))), acc = M.correct + M.errors ? Math.floor(100 * M.correct / (M.correct + M.errors)) : 0;
    const before = BADGES.filter(haveBadge).map(b => b[0]);
    const reached = M.wave; MET = null; P.meteor = Math.max(P.meteor, reached); P.combo = Math.max(P.combo, M.maxCombo);
    Object.keys(M.keyMiss).forEach(k => { const v = P.keys[k] || (P.keys[k] = [0, 0]); v[1] += M.keyMiss[k]; });
    const goal = goalFor(lastKeyLesson()), r = { wpm, acc, ms, combo: M.maxCombo, weak: weakKeys(M.keyMiss, M.keyHit), chars: M.correct };
    saveP();
    const nb = BADGES.filter(b => haveBadge(b) && before.indexOf(b[0]) < 0);
    const score = scoreOf(acc, wpm, goal);
    const saved = M.correct ? sendRow("m=meteors", "Typing Quest: Word Meteors", { score, missed: "Wave " + reached + " · " + M.score + " points · " + missedTxt(null, wpm, acc, M.maxCombo, r.weak), written: "Word Meteors\nReached wave " + reached + " · " + M.score + " points\nWPM " + wpm + " · Accuracy " + acc + "%" }) : false;
    resultView({ g: { restart: meteors }, r, st: null, score: M.correct ? score : null, goal, need: null, saved, rewards: nb.filter(b => b[5]).map(b => ({ id: b[5] })), newBadges: nb, l: null, head: "Game over!", extra: '<p class="place">☄️ You reached wave ' + reached + " with " + M.score.toLocaleString() + " points.</p>" });
  }
  hud(); setTimeout(() => cap.focus(), 50);
}

/* ---------- race classmates: a class race the teacher opens on the board (Teacher Home → Class Typing Race).
   Uses the Live Class Quiz join codes (lqJoin, lqState, lqAnswer): each answer is this racer's progress,
   packed into one number: finish time in tenths of a second x 1,000,000 + letters typed x 1,000 + accuracy. No extra server file. */
let CR = null;
function apiCall(body) { return new Promise(res => cfg(u => { if (!u) return res({ ok: false, error: "offline" });
  fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }).then(r => r.json()).then(res).catch(() => res({ ok: false, error: "net" })); })); }
function stopCR() { if (CR) { clearInterval(CR.poll); CR = null; } }
const crNow = () => Date.now() + (CR ? CR.off : 0);
function classJoin() {
  stop(); G = null; stopMet(); stopCR(); view = "cjoin"; const s = stu();
  $("app").innerHTML = topBar() + '<section class="card"><h2>👥 Race classmates</h2><p>When Mr. Walker opens a class race on the board, type the race code here. Everyone types the same text at the same time.</p>' +
    (s ? '<form id="crF" class="row"><label>Race code <input id="crCode" inputmode="numeric" autocomplete="off" maxlength="6" style="font:700 28px Fredoka,sans-serif;width:150px;letter-spacing:4px;padding:4px 10px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink)"></label><button type="submit">Join the race</button></form><p class="k" id="crErr" aria-live="polite"></p>'
      : '<p class="warn">Sign in first so your race counts. <button type="button" class="g sm" id="crSign">Sign in</button></p>') + "</section>";
  wireTop();
  if (!s) { $("crSign").onclick = () => window.mwStudent && mwStudent.signIn(); return; }
  $("crCode").focus();
  $("crF").onsubmit = async e => { e.preventDefault(); const code = $("crCode").value.replace(/\D/g, ""); if (code.length < 4) { $("crErr").textContent = "Type the code from the board."; return; }
    $("crErr").textContent = "Joining…"; const r = await apiCall({ action: "lqJoin", code, name: s.name, hour: s.hour, grade: s.grade });
    if (!r.ok) { $("crErr").textContent = r.error === "nogame" ? "No race with that code. Check the board." : r.error === "full" ? "This race is full." : r.error === "offline" || r.error === "net" ? "Could not reach the server. Check the Wi-Fi and try again." : "Could not join (" + r.error + ")."; return; }
    if (!r.state || r.state.kind !== "typing") { $("crErr").textContent = "That code is for a Live Quiz, not a typing race. Join it on the Live Quiz page."; return; }
    CR = { code, slot: r.slot, off: (r.now || Date.now()) - Date.now(), st: r.state, lastN: null, fin: null, opens: 0 };
    crLobby(); CR.poll = setInterval(crPoll, 1500); };
}
function crLobby() {
  view = "clobby"; const st = CR.st, names = st.names || [];
  $("app").innerHTML = '<section class="card res"><h2>👥 You\'re in the race!</h2><p class="place">Code ' + esc(CR.code) + '</p><p>Waiting for Mr. Walker to start. Put your fingers on the home row.</p><div class="crn">' + names.map(n => '<span class="chip">' + esc(n) + "</span>").join(" ") + '</div><div class="row"><button type="button" class="g" id="crLeave">Leave the race</button></div></section>';
  CR.names = names.join("|"); $("crLeave").onclick = () => { stopCR(); arcadeView(); };
}
async function crPoll() {
  if (!CR || CR.busy) return; CR.busy = true; const me = CR;
  try {
    const r = await apiCall({ action: "lqState", code: me.code, slot: me.slot }); if (CR !== me) return;
    if (!r.ok) { if (r.error === "nogame") { stopCR(); if (view === "clobby" || view === "cwait") { $("app").innerHTML = '<section class="card res"><h2>This race has ended.</h2><div class="row"><button type="button" id="crB">← Arcade</button></div></section>'; $("crB").onclick = arcadeView; } } return; }
    if (r.now) me.off = r.now - Date.now(); me.st = r.state; const st = me.st;
    if (st.phase === "lobby") { if (G && G.mode === "classrace") { stop(); G = null; } me.fin = null; me.shown = false; if (["clobby", "cwait", "result"].indexOf(view) >= 0 && (view !== "clobby" || me.names !== (st.names || []).join("|"))) crLobby(); }
    else if (st.phase === "q") {
      if (me.opens !== st.opens) { me.opens = st.opens; me.fin = null; me.lastN = null; crStart(); }
      else if (G && G.mode === "classrace" && !G.ended && crNow() > st.opens + st.limit * 1000) finish();
      crSend(); if (view === "cwait") crWait();
    } else if (st.phase === "end") { if (G && G.mode === "classrace" && !G.ended) { finish(); return; } if (me.fin && !me.shown) crResult(); else if (view === "clobby") crLobby(); }
  } finally { me.busy = false; }
}
function crStart() {
  const st = CR.st;
  start({ mode: "classrace", title: "Class Typing Race", screens: [{ t: st.text, cap: "Race your classmates!" }], restart: () => {}, back: () => { stopCR(); arcadeView(); }, onEnd: crDone });
  G.blockUntil = st.opens - CR.off; if ($("pRe")) $("pRe").hidden = true; crLanes();
}
function crProgress() {
  if (CR.fin) return CR.fin.c;
  if (!G || G.mode !== "classrace") return 0; return G.pos * 1000 + Math.min(100, liveAcc());
}
function crSend() {
  const st = CR.st; if (st.phase !== "q" || st.n === CR.lastN || crNow() < st.opens) return;
  CR.lastN = st.n; apiCall({ action: "lqAnswer", code: CR.code, slot: CR.slot, n: st.n, c: crProgress() });
}
function crBoard() {
  const st = CR.st, names = st.names || [], B = {}; (st.board || []).forEach(b => { B[b[0]] = { ch: b[1], acc: b[2], ft: b[3] }; });
  const mine = G && G.mode === "classrace" && !CR.fin ? { ch: G.pos, acc: liveAcc(), ft: 0 } : CR.fin ? { ch: CR.fin.ch, acc: CR.fin.acc, ft: CR.fin.ft } : B[CR.slot] || { ch: 0, acc: 100, ft: 0 };
  B[CR.slot] = mine;
  return names.map((n, i) => ({ i, n, g: B[i] || { ch: 0, acc: 0, ft: 0 } })).sort((a, b) => (a.g.ft ? 0 : 1) - (b.g.ft ? 0 : 1) || (a.g.ft && b.g.ft ? a.g.ft - b.g.ft : 0) || b.g.ch - a.g.ch);
}
function crLanes() {
  const box = $("race"); if (!box || !CR) return; const st = CR.st, len = st.text.length, all = crBoard();
  if (window.MW_AV) MW_AV.loadClass();
  let show = all.slice(0, 5); if (!show.some(x => x.i === CR.slot)) show = show.slice(0, 4).concat(all.filter(x => x.i === CR.slot));
  const wait = crNow() < st.opens;
  box.innerHTML = (wait ? '<p class="place">🚦 Starts in ' + Math.max(1, Math.ceil((st.opens - crNow()) / 1000)) + "…</p>" : '<p class="k" style="margin:0">⏱ ' + Math.max(0, Math.ceil((st.opens + st.limit * 1000 - crNow()) / 1000)) + " seconds left · " + all.length + " racers</p>") +
    show.map(x => { const p = Math.min(1, x.g.ch / len), me = x.i === CR.slot; return '<div class="lane' + (me ? " me" : "") + '"><span class="ln">' + (all.indexOf(x) + 1) + ". " + lnAv(me ? myAv() : window.MW_AV ? MW_AV.find(x.n) : "") + esc(me ? "You" : x.n.split(" ")[0]) + '</span><div class="trk"><span class="car" style="left:calc(' + (p * 100).toFixed(1) + "% - " + (p * 34).toFixed(1) + 'px)">' + (me ? "🏎️" : ["🚙", "🚕", "🚓", "🚗", "🛻", "🚐"][x.i % 6]) + '</span><span class="fin">🏁</span></div></div>'; }).join("");
}
function crDone(r, g) {
  const st = CR.st, ft = g.pos >= st.text.length ? Math.max(1, Math.round((Date.now() + CR.off - st.opens) / 100)) : 0, acc = Math.min(100, r.acc);
  CR.fin = { r, ft, ch: g.pos, acc, c: ft * 1e6 + g.pos * 1000 + acc }; CR.lastN = null; crSend();
  if (st.phase === "end") return crResult(); crWait();
}
function crWait() {
  view = "cwait"; const all = crBoard(), place = all.findIndex(x => x.i === CR.slot) + 1;
  $("app").innerHTML = '<section class="card res"><h2>' + (CR.fin.ft ? "🏁 You finished!" : "⏱ Time's up!") + '</h2><p class="place">You are in ' + ord(place) + " place right now</p><p>" + CR.fin.r.wpm + " WPM · " + CR.fin.acc + '% accuracy</p><p class="k">Waiting for the rest of the class to finish…</p><div class="race" id="race"></div></section>';
  crLanes();
}
const ord = n => n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th");
function crResult() {
  if (!CR || !CR.fin || CR.shown) return; const me = CR, st = me.st, all = crBoard(), names = st.names || [], place = (st.places && st.places[me.slot]) || (all.findIndex(x => x.i === me.slot) + 1), r = me.fin.r; me.shown = true;
  const goal = goalFor(lastKeyLesson()), score = scoreOf(r.acc, r.wpm, goal), before = BADGES.filter(haveBadge).map(b => b[0]);
  P.raceTries++; if (place === 1) P.races++; saveP();
  const nb = BADGES.filter(b => haveBadge(b) && before.indexOf(b[0]) < 0);
  const saved = sendRow("m=classrace", "Typing Quest: Class Race", { score, missed: ord(place) + " place of " + names.length + " · " + missedTxt(null, r.wpm, r.acc, r.combo, r.weak), written: "Class Typing Race (code " + me.code + ")\nPlace " + place + " of " + names.length + "\nWPM " + r.wpm + " · Accuracy " + r.acc + "%" });
  const len = st.text.length;
  resultView({ g: { restart: classJoin }, again: false, r, st: null, score, goal, need: null, saved, rewards: nb.filter(b => b[5]).map(b => ({ id: b[5] })), newBadges: nb, l: null, head: "Race over!",
    extra: '<p class="place">' + (["🥇", "🥈", "🥉"][place - 1] || "🏁") + " " + ord(place) + " place of " + names.length + '!</p><ol class="crb">' + all.slice(0, 5).map(x => "<li" + (x.i === me.slot ? ' class="me"' : "") + ">" + esc(x.i === me.slot ? "You" : x.n) + " · " + (x.g.ft ? "finished" : Math.round(100 * x.g.ch / len) + "%") + "</li>").join("") + '</ol><p class="k">Stay on this screen to race again when Mr. Walker starts a new race.</p>' });
  if (place === 1) confetti(120);
}

/* ---------- certificate ---------- */
function cert(u) {
  const s = stu(), name = s ? s.name : prompt("Name for the certificate:") || "Typing Quest Student";
  const b = u ? best(u.id + "-b") : null, d = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  let el = $("certP"); if (!el) { el = document.createElement("div"); el.id = "certP"; document.body.appendChild(el); }
  el.innerHTML = '<div class="certin"><p class="cl">Walker Labs · Typing Quest</p><h1>Certificate of ' + (u ? "Achievement" : "Completion") + '</h1><p>This certifies that</p><h2>' + esc(name) + "</h2><p>" + (u ? "has mastered <b>" + esc(u.n) + "</b> and defeated " + esc(u.boss.n) + " " + u.boss.e : "has completed every island of <b>Typing Quest</b> and defeated the Keyboard Dragon 🐲") + "</p>" +
    (b ? "<p>Best boss run: <b>" + (b.w || 0) + " WPM</b> with <b>" + (b.a || 0) + "% accuracy</b></p>" : "<p>Best speed: <b>" + maxWpm() + " WPM</b> · Stars: <b>" + totalStars() + "</b></p>") +
    '<div class="sig"><span>' + d + '<br><small>Date</small></span><span>Mr. Walker<br><small>Teacher</small></span></div></div>';
  setTimeout(() => print(), 60);
}

/* ---------- settings ---------- */
function settings() {
  const o = document.createElement("div"); o.className = "ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "setT");
  const row = (k, t) => '<label class="sw"><input type="checkbox" data-k="' + k + '"' + (P.set[k] ? " checked" : "") + "> " + t + "</label>";
  o.innerHTML = '<div class="card box"><h2 id="setT">⚙️ Settings</h2>' + row("sound", "🔊 Sounds") + row("kb", "⌨️ Show the keyboard picture") + row("hands", "🖐️ Show the hands") + row("big", "🔍 Bigger text") +
    '<p class="k">Your grade level (' + grade() + 'th) sets your speed goals. Change it by signing in again.</p><div class="row"><button type="button" id="setX">Done</button></div></div>';
  document.body.appendChild(o);
  o.querySelectorAll("input").forEach(i => i.onchange = () => { P.set[i.dataset.k] = i.checked; saveP(); if (i.dataset.k === "sound" && i.checked) sfx.win(); });
  const close = () => { o.remove(); redraw(); }; $("setX").onclick = close; o.addEventListener("keydown", e => { if (e.key === "Escape") close(); }); $("setX").focus();
}
function redraw() { const f = { map: home, unit: home, album, badges: badgesView, practice: practiceView, arcade: arcadeView }[view]; if (f) f(); }

/* ---------- start ---------- */
function route() {
  const q = new URLSearchParams(location.search), l = q.get("l"), m = q.get("m");
  if (l && LBY[l]) return playLesson(LBY[l]);
  if (m === "test") return timedTest(+(q.get("t") || 60) === 180 ? 180 : +(q.get("t") || 60) === 120 ? 120 : 60);
  if (m === "daily") return daily(); if (m === "race") return race(); if (m === "classrace") return classJoin(); if (m === "meteors") return meteors(); if (m === "practice") return practiceView();
  home();
}
addEventListener("mwstudent", () => { loadP(); sync(() => { if (["map", "unit", "album", "badges", "practice", "arcade"].indexOf(view) >= 0) redraw(); }); });
document.addEventListener("visibilitychange", () => { if (document.hidden && MET && MET.on) { const c = $("cap"); if (c) c.blur(); } });
route();
sync(() => { if (["map", "album", "badges", "practice", "arcade"].indexOf(view) >= 0) redraw(); });
window.TQ = { P: () => P, G: () => G, MET: () => MET, CR: () => CR, ALL, screensFor, streamFor, scoreOf, starsOf, goalFor, parseMissed, BADGES };
})();

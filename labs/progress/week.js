/* My Progress: "This week" tab. Daily XP goal, weekly challenge, personal bests and learning history.
   Everything is worked out on this device from the student's own result rows (no server change).
   XP comes from MW_XP, which counts each item's BEST score, so trying again only earns more when the score improves.
   That keeps the rewards about learning, not speed. Needs /shared/xp.js first. */
(function () {
  var X = window.MW_XP; if (!X) return;
  var GOAL = 30; /* XP a day */
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  var DAY = 864e5;

  function noon(d) { d = new Date(d); d.setHours(12, 0, 0, 0); return d; }
  function monday(d) { d = noon(d); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); d.setHours(0, 0, 0, 0); return d; }
  function startOf(d) { d = new Date(d); d.setHours(0, 0, 0, 0); return d; }
  function t(r) { var x = new Date(r.at).getTime(); return isNaN(x) ? 0 : x; }
  function short(d) { return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }); }

  /* XP earned before a moment (all rows with at < ms) */
  function xpBefore(rows, ms) { return X.totalXP(X.items(rows.filter(function (r) { return t(r) < ms; }))); }

  /* the weekly challenges; one each week, picked by week number so everyone in class has the same one */
  var CH = [
    { icon: "🎯", name: "Practice what you missed", how: "Finish 3 practice sets this week (🎯 Practice tab).", goal: 3,
      now: function (c) { return c.wRows.filter(function (r) { return /^pr:/.test(r.id); }).length; } },
    { icon: "📈", name: "Raise a standard", how: "Raise any one standard by 5 points or more this week.", goal: 5,
      now: function (c) { var best = 0; for (var s in c.mA) { var a = c.mA[s].pct, b = c.mB[s] ? c.mB[s].pct : 0; if (a - b > best) best = a - b; } return best; } },
    { icon: "🔬", name: "Lab week", how: "Finish 2 different labs this week.", goal: 2,
      now: function (c) { return uniq(c.wRows.filter(function (r) { return /^lab:/.test(r.id); })); } },
    { icon: "💪", name: "Comeback", how: "Redo something you scored under 70% on and beat your old score.", goal: 1,
      now: function (c) { var n = 0; for (var k in c.iB) { var b = c.iB[k], a = c.iA[k]; if (b.best != null && b.best < 70 && a && a.best > b.best) n++; } return n; } },
    { icon: "🧭", name: "Explorer", how: "Turn in work in 2 different subjects this week.", goal: 2,
      now: function (c) { var s = {}; c.wRows.forEach(function (r) { if (r.area) s[r.area] = 1; }); return Object.keys(s).length; } },
    { icon: "🌟", name: "Sharp work", how: "Score 90% or more on 2 different things this week.", goal: 2,
      now: function (c) { var s = {}; c.wRows.forEach(function (r) { var sc = X.scoreOf(r); if (sc != null && sc >= 90) s[r.id || r.test] = 1; }); return Object.keys(s).length; } },
    { icon: "📅", name: "Steady learner", how: "Meet your daily XP goal on 3 school days this week.", goal: 3,
      now: function (c) { return c.days.filter(function (d) { return d.xp >= GOAL; }).length; } },
    { icon: "📄", name: "Worksheet week", how: "Finish 2 worksheets with 80% or more this week.", goal: 2,
      now: function (c) { var s = {}; c.wRows.forEach(function (r) { var sc = X.scoreOf(r); if (/^ws:/.test(r.id) && sc != null && sc >= 80) s[r.id] = 1; }); return Object.keys(s).length; } }
  ];
  function uniq(rows) { var s = {}; rows.forEach(function (r) { s[r.id || r.test] = 1; }); return Object.keys(s).length; }
  function weekNo(mon) { return Math.round((mon.getTime() - Date.UTC(2026, 0, 5)) / (7 * DAY)); }
  function challengeFor(mon) { var n = weekNo(mon); return CH[((n % CH.length) + CH.length) % CH.length]; }

  /* everything for one week (mon = that Monday at 00:00) */
  function week(rows, mon) {
    var a = mon.getTime(), b = a + 7 * DAY;
    var before = rows.filter(function (r) { return t(r) < a; }), upto = rows.filter(function (r) { return t(r) < b; });
    var iB = X.items(before), iA = X.items(upto);
    var days = [], prev = X.totalXP(iB);
    for (var i = 0; i < 5; i++) { var e = a + (i + 1) * DAY, x = xpBefore(rows, e); days.push({ d: new Date(a + i * DAY + DAY / 2), xp: x - prev }); prev = x; }
    var c = { wRows: rows.filter(function (r) { var x = t(r); return x >= a && x < b; }), iB: iB, iA: iA, mB: X.mastery(iB), mA: X.mastery(iA), days: days };
    c.xp = X.totalXP(iA) - X.totalXP(iB);
    c.ch = challengeFor(mon); c.chNow = c.ch.now(c); c.chDone = c.chNow >= c.ch.goal;
    return c;
  }

  /* past weeks, newest first, back to the first week with work (at most 20) */
  function history(rows) {
    var first = rows.reduce(function (m, r) { var x = t(r); return x && x < m ? x : m; }, Date.now());
    var out = [], mon = monday(new Date());
    for (var i = 0; i < 20 && mon.getTime() + 7 * DAY > first; i++) { out.push(Object.assign(week(rows, mon), { mon: new Date(mon) })); mon = new Date(mon.getTime() - 7 * DAY); }
    return out;
  }

  function bests(rows, its, hist) {
    var b = [];
    var bw = hist.slice().sort(function (p, q) { return q.xp - p.xp; })[0];
    if (bw && bw.xp > 0) b.push(["📈", "Best week", bw.xp.toLocaleString() + " XP", "week of " + short(bw.mon)]);
    var bd = null; hist.forEach(function (w) { w.days.forEach(function (d) { if (!bd || d.xp > bd.xp) bd = d; }); });
    if (bd && bd.xp > 0) b.push(["☀️", "Best day", bd.xp.toLocaleString() + " XP", short(bd.d)]);
    var cb = null; for (var k in its) { var it = its[k]; if (it.scores.length > 1 && it.best != null) { var up = it.best - it.scores[0]; if (up > 0 && (!cb || up > cb.up)) cb = { up: up, it: it }; } }
    if (cb) b.push(["💪", "Biggest comeback", "+" + Math.round(cb.up) + " points", cb.it.title]);
    var tops = {}; for (var k2 in its) { var i2 = its[k2]; if (i2.best == null) continue; if (!tops[i2.type] || i2.best > tops[i2.type].best) tops[i2.type] = i2; }
    ["Test", "Worksheet", "Lab", "Live quiz"].forEach(function (ty) { var i3 = tops[ty]; if (i3) b.push([{ "Test": "📝", "Worksheet": "📄", "Lab": "🔬", "Live quiz": "🎮" }[ty], "Top " + ty.toLowerCase(), Math.round(i3.best) + "%", i3.title]); });
    var m = X.mastery(its), n = 0; for (var s in m) if (m[s].pct >= 85) n++;
    if (n) b.push(["🏆", "Standards mastered", String(n), "85% or more"]);
    var run = 0, best = 0; hist.slice().reverse().forEach(function (w) { if (w.chDone) { run++; if (run > best) best = run; } else if (w.mon.getTime() < monday(new Date()).getTime()) run = 0; });
    if (best) b.push(["🔁", "Weekly challenges in a row", String(best), "weeks"]);
    return b;
  }

  function css() {
    if (document.getElementById("wkcss")) return;
    var s = document.createElement("style"); s.id = "wkcss";
    s.textContent = ".wkg{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}.wkg .card{margin:0}" +
      ".ring{--p:0;width:120px;height:120px;border-radius:50%;background:conic-gradient(var(--acc) calc(var(--p)*1%),var(--line) 0);display:grid;place-items:center;flex:none}" +
      ".ring>div{width:92px;height:92px;border-radius:50%;background:var(--card);display:grid;place-items:center;text-align:center;font:700 22px/1.1 Fredoka,sans-serif}.ring small{display:block;font:500 12px Lexend,sans-serif;color:var(--mut)}" +
      ".dots{display:flex;gap:8px;margin-top:10px}.dots span{flex:1;text-align:center;font-size:12px;color:var(--mut)}.dots i{display:block;height:12px;border-radius:6px;background:var(--line);margin-bottom:4px}.dots i.y{background:#1a9850}.dots i.t{outline:2px solid var(--acc);outline-offset:2px}" +
      ".pb{height:14px;border-radius:8px;background:var(--line);overflow:hidden;margin:10px 0 4px}.pb i{display:block;height:100%;background:#1a9850;border-radius:8px;transition:width .6s}" +
      ".bests{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}.bests div{border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--soft)}.bests b{display:block;font:700 22px Fredoka,sans-serif}.bests small{display:block;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      ".wbars{display:flex;align-items:flex-end;gap:6px;height:130px;margin-top:10px}.wbars div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:11px;color:var(--mut)}" +
      ".wbars i{display:block;width:100%;max-width:40px;border-radius:6px 6px 0 0;background:var(--acc);min-height:2px}.wbars i.c{background:#1a9850}.wbars b{font:600 11px Lexend,sans-serif;color:var(--ink)}" +
      ".chk{display:inline-block;padding:2px 10px;border-radius:99px;background:#1a985022;color:light-dark(#0f5e30,#7fd89a);font-weight:700;font-size:14px}";
    document.head.appendChild(s);
  }

  /* games that fit this week in class (pacing guide week for the student's grade; 6th grade also gets geography) */
  function classWeek(D) {
    var G = window.MWGames, g = D && D.s && String(D.s.grade || "").replace(/\D/g, ""); if (!G || !g) return "";
    var r = G.thisWeek("sci" + g, { max: 3 }); if (!r || !r.games.length) return "";
    var ss = g === "6" ? G.thisWeek("ss6", { max: 2 }) : null;
    return '<section class="card" style="margin-top:18px"><h2>🎮 Games for this week in class</h2><p class="mut" style="margin:0">Week ' + r.n + " in science: " + esc(r.w.t) + (r.codes.length && (r.w.s || []).length ? " (" + esc(r.w.s.join(", ")) + ")" : "") + "</p>" + G.html(r.games, { two: true }) +
      (ss && ss.games.length ? '<p class="mut" style="margin:14px 0 0">Week ' + ss.n + " in geography: " + esc(ss.w.t) + "</p>" + G.html(ss.games, { two: true }) : "") + "</section>";
  }
  function draw(O, D) {
    css();
    var rows = D.rows || [], hist = history(rows), w = hist[0], today = startOf(new Date()).getTime();
    var td = w.days.filter(function (d) { return startOf(d.d).getTime() === today; })[0];
    var weekend = !td, txp = td ? td.xp : 0, pct = Math.min(100, Math.round(100 * txp / GOAL));
    var met = w.days.filter(function (d) { return d.xp >= GOAL; }).length;
    var ch = w.ch, cpct = Math.min(100, Math.round(100 * w.chNow / ch.goal));
    var done = hist.filter(function (x) { return x.chDone; }).length;
    var recent = Object.values(D.its).filter(function (i) { return t({ at: i.last }) >= w.mon.getTime(); }).sort(function (a, b) { return String(b.last).localeCompare(String(a.last)); });
    var h8 = hist.slice(0, 8).reverse(), mx = Math.max.apply(null, h8.map(function (x) { return x.xp; }).concat([GOAL]));
    var bs = bests(rows, D.its, hist);
    O.innerHTML =
      '<div class="wkg">' +
      '<section class="card"><h2>☀️ Today\'s goal</h2>' +
        '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:8px"><div class="ring" style="--p:' + pct + '" role="img" aria-label="' + txp + ' of ' + GOAL + ' XP today"><div>' + txp + '<small>of ' + GOAL + ' XP</small></div></div>' +
        '<p style="margin:0;flex:1;min-width:140px">' + (weekend ? "It's the weekend. Your goal starts again Monday." : txp >= GOAL ? '<span class="chk">✓ Goal met</span><br>Nice work today.' : "Earn " + (GOAL - txp) + " more XP today. Turning in new work or beating an old score both count.") + '</p></div>' +
        '<div class="dots" aria-label="Daily goal met on ' + met + ' of 5 days this week">' + w.days.map(function (d) { var isT = startOf(d.d).getTime() === today; return '<span><i class="' + (d.xp >= GOAL ? "y" : "") + (isT ? " t" : "") + '"></i>' + d.d.toLocaleDateString(undefined, { weekday: "short" }) + "</span>"; }).join("") + "</div>" +
        '<p class="mut" style="margin:8px 0 0;font-size:14px">Goal met on ' + met + " of 5 days this week.</p></section>" +
      '<section class="card"><h2>' + ch.icon + " Weekly challenge</h2><p style=\"margin:4px 0 0;font:600 18px Fredoka,sans-serif\">" + esc(ch.name) + "</p><p class=\"mut\" style=\"margin:2px 0 0\">" + esc(ch.how) + "</p>" +
        '<div class="pb" role="progressbar" aria-valuenow="' + Math.min(w.chNow, ch.goal) + '" aria-valuemin="0" aria-valuemax="' + ch.goal + '" aria-label="Weekly challenge"><i style="width:' + cpct + '%"></i></div>' +
        "<p style=\"margin:0\">" + (w.chDone ? '<span class="chk">✓ Done!</span> A new challenge starts Monday.' : Math.min(w.chNow, ch.goal) + " of " + ch.goal + " so far. It ends Friday.") + "</p>" +
        '<p class="mut" style="margin:8px 0 0;font-size:14px">You\'ve finished ' + done + " weekly challenge" + (done === 1 ? "" : "s") + ". Finishing them earns badges.</p></section>" +
      "</div>" + classWeek(D) +
      '<section class="card" style="margin-top:18px"><h2>🏅 Personal bests</h2>' + (bs.length ? '<div class="bests">' + bs.map(function (b) { return '<div><span aria-hidden="true">' + b[0] + "</span> " + esc(b[1]) + "<b>" + esc(b[2]) + "</b><small title=\"" + esc(b[3]) + "\">" + esc(b[3]) + "</small></div>"; }).join("") + "</div>" : '<p class="mut">Turn in some work and your best results show up here.</p>') + "</section>" +
      '<section class="card"><h2>📚 Learning history</h2><p class="mut" style="margin:0">XP you earned each week. Green weeks are weeks you finished the challenge.</p>' +
        '<div class="wbars" role="img" aria-label="XP per week for the last ' + h8.length + ' weeks">' + h8.map(function (x) { return "<div><b>" + x.xp + "</b><i class=\"" + (x.chDone ? "c" : "") + "\" style=\"height:" + Math.round(100 * x.xp / mx) + '%"></i>' + short(x.mon) + "</div>"; }).join("") + "</div>" +
        '<h3 style="margin:16px 0 6px;font-size:18px">This week</h3>' + (recent.length ? "<ul style=\"margin:0;padding-left:20px\">" + recent.slice(0, 8).map(function (i) { return "<li>" + esc(i.title) + (i.best != null ? " · <b>" + Math.round(i.best) + "%</b>" : "") + ' <span class="mut">(' + esc(i.type) + ")</span></li>"; }).join("") + "</ul>" : '<p class="mut" style="margin:0">Nothing turned in yet this week.</p>') +
        '<p style="margin:10px 0 0"><a href="?tab=his">See all my work</a></p></section>';
  }

  /* badges for the Badges tab */
  X.addBadges(function (ctx) {
    var rows = ctx.rows || []; if (!rows.length) return [];
    var hist = history(rows), n = hist.filter(function (w) { return w.chDone; }).length, g = 0;
    hist.forEach(function (w) { w.days.forEach(function (d) { if (d.xp >= GOAL) g++; }); });
    var G = "Daily goals & challenges";
    return [
      { icon: "☀️", name: "Goal getter", how: "Meet your daily XP goal (" + GOAL + " XP) once", got: g >= 1, group: G },
      { icon: "🌞", name: "Goal streak", how: "Meet your daily XP goal on 10 days", got: g >= 10, group: G },
      { icon: "🏁", name: "Challenger", how: "Finish a weekly challenge", got: n >= 1, group: G },
      { icon: "🏆", name: "Challenge champ", how: "Finish 5 weekly challenges", got: n >= 5, group: G }
    ];
  });

  window.MW_WEEK = { draw: draw, GOAL: GOAL, challenges: CH };
})();

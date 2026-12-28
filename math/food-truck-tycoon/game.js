/* Food Truck Tycoon: run a food truck across Oklahoma. Every math answer is part of running the business. */
(function () {
  const { PLACES, WEATHER, SEASON, ITEMS, UPGRADES, STORES, STD, LEVELS, Q, deals, r, pick, $c } = window.FTT;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DAYS = 6, GOAL = 100000, START = 15000, GRANT = 6000;
  const app = $("app"), live = $("live");
  const say = t => { live.textContent = ""; setTimeout(() => { live.textContent = t; }, 30); };
  const IT = id => ITEMS.find(i => i.id === id);

  /* ---------- save ---------- */
  let P = { name: "The Math Mobile", best: {}, save: null };
  try { const s = JSON.parse(localStorage.getItem("foodTruckTycoon1")); if (s) P = Object.assign(P, s); } catch (e) { }
  const saveP = () => { try { localStorage.setItem("foodTruckTycoon1", JSON.stringify(P)); } catch (e) { } };

  let S = null, D = null, step = "";
  const GS = MWGame({ name: "Food Truck Tycoon", key: "ftruck", area: "math", site: "Math Lab", where: () => !S ? "Menu" : `Grade ${S.g} · Day ${S.day} · ${step || "planning"}` });
  GS.box($("save"));

  function newSeason(g) {
    return { g, day: 1, cash: START, rep: 3, up: {}, lots: {}, ledger: [], math: {}, first: 0, qn: 0, bought: 0, wasted: 0, endless: false, grants: 0 };
  }
  const unlocked = () => ITEMS.filter(i => !i.lock || S.up[i.id]);
  const repFactor = () => 0.8 + 0.1 * S.rep;
  const stars = n => "★".repeat(n) + "☆".repeat(Math.max(0, 3 - n));
  const rstars = v => { const n = Math.round(v); return "★".repeat(n) + "☆".repeat(5 - n) + " " + v.toFixed(1); };
  const round25 = c => Math.max(25, Math.round(c / 25) * 25);

  /* ---------- menu ---------- */
  function menu() {
    S = null; D = null; step = "";
    const sv = P.save;
    app.innerHTML = `<section class="hero card">
      <div><h2>Run your own food truck across Oklahoma</h2>
      <p>Find the better buy at the store, set your prices, serve the crowd and close the books. Every math answer you work out is part of running the business, and right answers build your truck's star rating so more customers come.</p>
      <label class="nm">Your truck's name <input id="tname" maxlength="18" value="${esc(P.name)}" autocomplete="off"></label>
      ${sv ? `<div class="cont"><b>Keep going:</b> ${esc(LEVELS.find(l => l.g === sv.g).t)}, Day ${sv.day}${sv.endless ? "" : " of " + DAYS}, ${$c(sv.cash)} in the bank. <button id="cont">Continue</button></div>` : ""}
      </div>${truckArt()}</section>
      <h2 class="sec">Pick your math level</h2>
      <div class="levels">${LEVELS.map(l => { const b = P.best[l.g]; return `<button data-g="${l.g}" style="--c:${l.c}"><b>${l.t}</b><span class="sub">${l.sub}</span><small>${l.d}</small><span class="bst">${b ? `<span class="stars">${stars(b.stars)}</span> best season ${$c(b.profit)}` : "Not played yet"}</span></button>`; }).join("")}</div>
      <div class="card warnc" id="newq" hidden></div>
      <details class="how card"><summary>How to play</summary><ul>
        <li>A season is ${DAYS} days at six stops: a park, a football game, a farmers market, a Route 66 festival, the State Fair and a holiday parade.</li>
        <li>Each day: <b>Plan</b> how many people will want today's special, <b>Shop</b> for supplies at two stores, <b>Price</b> your menu, <b>Open</b> the truck, then <b>close the books</b>.</li>
        <li>Too few servings and you sell out. Too many and the extra goes in the trash. Price too high and customers walk away. Price too low and you sell out with little profit.</li>
        <li>Each day has 5 math checks. You get two tries. Right on the first try raises your star rating, which brings more customers.</li>
        <li>Spend your profit on upgrades: new menu items, a sign, a second window, a fridge and solar panels.</li>
        <li>Season stars: earn ${$c(GOAL)} profit, get 80% of math checks right on the first try, and throw away less than 15% of your food.</li></ul></details>
      <details class="how card"><summary>For teachers</summary>
        <p>Each grade gets its own questions, built from the student's own numbers (their prices, their sales, their supplies), so no two seasons are the same.</p>
        <ul>${LEVELS.map(l => `<li><b>${l.t}:</b> ${l.stds.map(c => c + " " + STD[c]).join("; ")}</li>`).join("")}</ul>
        <p>Results save to the results sheet like other Walker Labs games (one row per visit, with right and wrong by standard). Students type answers; a wrong answer gets a hint, a common mistake gets its own feedback, and a second miss shows the worked answer.</p></details>`;
    $("tname").oninput = e => { P.name = e.target.value.trim().slice(0, 18) || "The Math Mobile"; saveP(); };
    if (sv) $("cont").onclick = () => { S = JSON.parse(JSON.stringify(sv)); startDay(true); };
    app.querySelectorAll(".levels button").forEach(b => b.onclick = () => {
      const g = +b.dataset.g;
      if (!P.save) { S = newSeason(g); startDay(); return; }
      const box = $("newq"); box.hidden = false;
      box.innerHTML = `<p>Start a new ${esc(LEVELS.find(l => l.g === g).t)} season? It replaces your saved season (Day ${P.save.day}).</p><div class="row"><button id="newy">Start new season</button><button class="g" id="newn">Keep my saved season</button></div>`;
      $("newy").onclick = () => { S = newSeason(g); startDay(); }; $("newn").onclick = () => { box.hidden = true; b.focus(); }; $("newy").focus();
    });
    window.scrollTo(0, 0);
  }

  /* ---------- a new day ---------- */
  function startDay(resume) {
    let place, weather;
    if (S.day <= DAYS && !S.endless) { const s = SEASON[S.day - 1]; place = PLACES.find(p => p.id === s[0]); const wid = pick(s[1]); weather = WEATHER.find(w => w.id === wid); }
    else { place = pick(PLACES); weather = pick(WEATHER.filter(w => !(place.id === "parade" && w.id === "hot"))); }
    if (S.cash < GRANT) { S.grants += GRANT - S.cash; S.cash = GRANT; S.grantNote = true; } else S.grantNote = false;
    const menuItems = unlocked();
    const special = menuItems[(S.day - 1) % menuItems.length];
    const fixed = place.fee + Math.max(0, place.gas - (S.up.solar ? 1000 : 0));
    const want = {};
    menuItems.forEach(it => { const wf = it.kind === "cold" ? weather.cold : it.kind === "warm" ? weather.warm : weather.food; want[it.id] = Math.min(0.85, it.want * wf * (place.id === "football" && it.kind === "food" ? 1.15 : 1)); });
    const people = Math.round(place.crowd * weather.crowd * repFactor() * (S.up.sign ? 1.15 : 1));
    D = { place, weather, menu: menuItems.map(i => i.id), special: special.id, fixed, want, people, deals: {}, cart: {}, price: {}, cost: {}, q: {}, sup: 0, unit: S.g === 5 };
    menuItems.forEach(it => { D.deals[it.id] = deals(it); D.cart[it.id] = { big: 0, corner: 0 }; });
    /* the forecast question sets the stated share of the special and the stated crowd */
    const f = Q.forecast[S.g]({ people, share: want[special.id], it: special });
    D.want[special.id] = Math.min(0.9, f.share); D.people = f.people; D.fq = f.q;
    D.wantN = {}; menuItems.forEach(it => { D.wantN[it.id] = Math.round(D.people * D.want[it.id]); });
    P.save = JSON.parse(JSON.stringify(S)); saveP();
    plan();
  }

  /* ---------- the bar on top of every day screen ---------- */
  const STEPS = ["Plan", "Shop", "Price", "Open", "Books"];
  function hud(cur) {
    const L = LEVELS.find(l => l.g === S.g);
    return `<div class="hud"><span class="pill gold">Day ${S.day}${S.endless ? "" : " of " + DAYS}</span><span class="pill">${D.place.e} ${esc(D.place.t)}</span><span class="pill">${D.weather.e} ${D.weather.t}, ${D.weather.f}°F</span><span class="pill">💵 <b id="cashv">${$c(S.cash)}</b></span><span class="pill" title="Star rating">⭐ <span aria-label="Star rating ${S.rep.toFixed(1)} out of 5">${rstars(S.rep)}</span></span><span class="sp"></span><button class="g sm" id="ledgerB">Ledger</button><button class="g sm" id="quitB">Menu</button></div>
      <ol class="steps" aria-label="Today's steps">${STEPS.map((s, i) => `<li class="${i < cur ? "done" : i === cur ? "on" : ""}"${i === cur ? ' aria-current="step"' : ""}>${s}</li>`).join("")}</ol>
      <p class="k lvl">${L.t} · ${L.sub}</p>`;
  }
  function wireHud() {
    $("ledgerB").onclick = ledger;
    $("quitB").onclick = () => { if (step === "Open" && D.anim) { cancelAnimationFrame(D.anim.raf); } menu(); };
  }

  /* ---------- math check ---------- */
  function ask(q, mount, done) {
    let tries = 0, over = false;
    const unit = q.unit, isMC = !!q.mc; window.FTT.cur = q;
    const lab = unit === "$" ? "Answer in dollars" : unit === "%" ? "Answer as a percent" : unit === "n" ? "Answer: " + (q.word || "how many") : "Your answer";
    mount.innerHTML = `<div class="qcard"><div class="qh">🧮 Math check <span class="std">${q.std} · ${esc(STD[q.std] || "")}</span></div>
      <div class="qt">${q.text}</div>
      ${isMC ? `<div class="opts" role="group" aria-label="Choices">${q.mc.map((o, i) => `<button class="g" data-i="${i}">${esc(o)}</button>`).join("")}</div>`
        : `<div class="ans"><label class="sr" for="qin">${lab}</label>${unit === "$" ? '<span class="u">$</span>' : ""}<input id="qin" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="qfb">${unit === "%" ? '<span class="u">%</span>' : unit === "n" ? `<span class="u w">${esc(q.word || "")}</span>` : ""}<button id="qchk">Check</button></div>`}
      <div id="qfb" class="fb" hidden></div><div class="row end" id="qnext" hidden><button id="qgo">Continue</button></div></div>`;
    const fb = mount.querySelector("#qfb");
    const finish = ok1 => {
      over = true; S.qn++; if (ok1) { S.first++; S.rep = Math.min(5, S.rep + 0.15); }
      const m = S.math[q.std] || (S.math[q.std] = [0, 0]); m[1]++; if (ok1) m[0]++;
      D.qs = D.qs || []; D.qs.push([q.std, ok1]);
      GS.answer(q.std, ok1);
      mount.querySelector("#qnext").hidden = false; const g = mount.querySelector("#qgo"); g.focus(); g.onclick = () => done(ok1);
      if (!isMC) { mount.querySelector("#qin").disabled = true; mount.querySelector("#qchk").disabled = true; }
    };
    const show = (cls, html) => { fb.hidden = false; fb.className = "fb " + cls; fb.innerHTML = html; say(fb.textContent); };
    const judge = (ok, trap) => {
      tries++;
      if (ok) { show("ok", (tries === 1 ? "✅ Right on the first try! Your star rating goes up. " : "✅ Right! ") + "<br>" + q.show); finish(tries === 1); return; }
      if (tries === 1) { show("no", "❌ Not quite. " + (trap ? trap + " " : "") + "<br><b>Hint:</b> " + q.hint + " Try once more."); return; }
      show("no", "❌ Here's how it works out:<br>" + q.show); finish(false);
    };
    if (isMC) {
      mount.querySelectorAll(".opts button").forEach(b => b.onclick = () => {
        if (over) return; const i = +b.dataset.i, ok = i === q.ai;
        b.classList.add(ok ? "ok" : "no"); if (!ok && tries === 0) b.disabled = true;
        judge(ok); if (over) mount.querySelectorAll(".opts button").forEach(x => { x.disabled = true; if (+x.dataset.i === q.ai) x.classList.add("ok"); });
      });
      return;
    }
    const inp = mount.querySelector("#qin"), chk = mount.querySelector("#qchk");
    const go = () => {
      if (over) return;
      const raw = inp.value.replace(/[$,%\s]/g, "").replace(/[a-z]+/gi, "").replace(/^−/, "-");
      const v = parseFloat(raw);
      if (raw === "" || isNaN(v)) { show("no", "Type a number" + (unit === "$" ? ", like 3.25" : "") + "."); return; }
      const ok = Math.abs(v - q.ans) <= q.tol + 1e-9;
      let trap = ""; if (!ok) (q.traps || []).some(t => { if (Math.abs(v - t.v) <= (t.tol || q.tol) + 1e-9 && Math.abs(t.v - q.ans) > q.tol) { trap = t.m; return true; } return false; });
      judge(ok, trap);
      if (!over) { inp.select(); }
    };
    chk.onclick = go; inp.onkeydown = e => { if (e.key === "Enter") go(); };
    setTimeout(() => inp.focus({ preventScroll: true }), 50);
  }

  /* ---------- 1. Plan ---------- */
  function plan() {
    step = "Plan"; const sp = IT(D.special);
    app.innerHTML = hud(0) + `<div class="two">
      <div class="card"><h2>${D.place.e} ${esc(D.place.t)}</h2><p>${esc(D.place.d)}</p>
        <ul class="facts"><li>${D.weather.e} ${D.weather.t}, ${D.weather.f}°F</li><li>🎟️ Permit ${$c(D.place.fee)} · ⛽ Gas ${$c(Math.max(0, D.place.gas - (S.up.solar ? 1000 : 0)))}${S.up.solar ? " (solar saves $10.00)" : ""}</li><li>💲 People here pay ${D.place.pm > 1.05 ? "more than usual" : D.place.pm < 0.95 ? "a little less than usual" : "the usual prices"}.</li><li>⭐ Today's special: <b>${sp.e} ${sp.t}</b></li></ul>
        ${S.grantNote ? `<p class="coach">🤝 Your bank was low, so a Marble City small business grant brought it back up to ${$c(GRANT)}.</p>` : ""}
        ${S.day === 1 && !S.endless ? `<p class="coach">👋 Welcome! Start by planning how many people will want today's special. That tells you how much to buy at the store.</p>` : ""}
      </div><div id="qbox"></div></div>
      <div class="row end"><button id="next" hidden>Go shopping 🛒</button></div>`;
    wireHud();
    ask(D.fq, $("qbox"), () => { $("next").hidden = false; $("next").focus(); });
    $("next").onclick = shop;
  }

  /* ---------- 2. Shop ---------- */
  function shop() {
    step = "Shop"; const sp = IT(D.special), when = Q.shop.when(S.g);
    const leftN = id => (S.lots[id] || []).reduce((a, l) => a + l.n, 0);
    const draw = () => {
      let total = 0;
      const rows = D.menu.map(id => {
        const it = IT(id), dd = D.deals[id], c = D.cart[id], n = c.big * dd.big.n + c.corner * dd.corner.n + leftN(id);
        total += c.big * dd.big.p + c.corner * dd.corner.p;
        const deal = (k) => { const d = dd[k], st = STORES.find(s => s.id === k); return `<div class="deal"><div><b>${st.e} ${st.t}</b><br>${d.n} servings for <b>${$c(d.p)}</b>${D.unit ? `<br><span class="k">${$c(d.u)} a serving</span>` : ""}</div>
          <div class="step" role="group" aria-label="${esc(st.t)} packs of ${esc(it.t)}"><button class="g sm" data-id="${id}" data-k="${k}" data-d="-1" aria-label="One less pack">−</button><span aria-live="polite">${c[k]} pack${c[k] === 1 ? "" : "s"}</span><button class="g sm" data-id="${id}" data-k="${k}" data-d="1" aria-label="One more pack">+</button></div></div>`; };
        return `<div class="card shopi${id === D.special ? " spec" : ""}"><h3>${it.e} ${it.t}${id === D.special ? ' <span class="tag">Today\'s special</span>' : ""}</h3>
          <p class="k">About <b>${D.wantN[id]}</b> people will want ${it.many}. Not everyone who wants one will buy at your price.${leftN(id) ? ` You have <b>${leftN(id)}</b> left in the fridge from yesterday.` : ""}</p>
          ${deal("big")}${deal("corner")}<p class="tot">You'll have <b>${n}</b> servings</p></div>`;
      }).join("");
      const spN = D.cart[D.special].big + D.cart[D.special].corner + leftN(D.special);
      $("shopL").innerHTML = rows;
      $("cartT").innerHTML = `Supply bill: <b>${$c(total)}</b> · Bank after paying: <b class="${total > S.cash ? "not" : ""}">${$c(S.cash - total)}</b>`;
      const pay = $("pay"); pay.disabled = total > S.cash || !spN || (when === "before" && !D.shopAsked);
      $("payNote").textContent = total > S.cash ? "That's more than you have in the bank. Take a pack off." : !spN ? `Buy at least one pack of ${sp.many}. It's today's special.` : (when === "before" && !D.shopAsked) ? "Finish the math check first." : "";
      app.querySelectorAll(".step button").forEach(b => b.onclick = () => { const c = D.cart[b.dataset.id]; c[b.dataset.k] = Math.max(0, Math.min(20, c[b.dataset.k] + +b.dataset.d)); draw(); const nb = app.querySelector(`.step button[data-id="${b.dataset.id}"][data-k="${b.dataset.k}"][data-d="${b.dataset.d}"]`); if (nb) nb.focus(); });
      D.total = total;
    };
    app.innerHTML = hud(1) + `${when === "before" ? `<div id="qbox"></div>` : ""}
      <p class="coach">🛒 Each store sells packs. Pick how many packs to buy at each store. ${when === "before" ? "Use the math check to find the better buy." : "The cheaper price for one serving is the better buy."}</p>
      <div class="shopgrid" id="shopL"></div>
      <div class="card cart"><p id="cartT"></p><p class="k" id="payNote"></p><div id="qbox2"></div><div class="row end"><button id="pay">Pay and go to the truck</button></div></div>`;
    wireHud();
    if (when === "before") {
      const q = Q.shop[S.g]({ it: sp, d: D.deals[D.special], fixed: D.fixed });
      ask(q, $("qbox"), () => { D.shopAsked = true; D.unit = true; $("qbox").querySelector("#qnext").hidden = true; $("qbox").insertAdjacentHTML("beforeend", '<p class="k">Unit prices are now shown on every deal.</p>'); draw(); });
    }
    draw();
    $("pay").onclick = () => {
      const lines = [];
      D.menu.forEach(id => { const it = IT(id), dd = D.deals[id], c = D.cart[id]; ["big", "corner"].forEach(k => { for (let i = 0; i < c[k]; i++) lines.push({ label: `${it.t} pack (${STORES.find(s => s.id === k).t})`, cents: dd[k].p }); }); });
      const doPay = () => {
        S.cash -= D.total; D.sup = D.total;
        D.menu.forEach(id => {
          const dd = D.deals[id], c = D.cart[id], n = c.big * dd.big.n + c.corner * dd.corner.n, cost = c.big * dd.big.p + c.corner * dd.corner.p;
          const lots = S.lots[id] = (S.lots[id] || []);
          if (n) { lots.push({ n, c: cost / n, old: false }); S.bought += n; }
          const tn = lots.reduce((a, l) => a + l.n, 0);
          D.cost[id] = n ? Math.round(cost / n) : tn ? Math.round(lots[0].c) : 0;
        });
        price();
      };
      if (when === "after") {
        $("pay").disabled = true; app.querySelectorAll(".step button").forEach(b => b.disabled = true);
        $("qbox2").closest(".cart").classList.add("unstick");
        if (lines.length > 8) { /* keep the bill readable: group packs */ const g = {}; lines.forEach(l => { g[l.label] = g[l.label] || { n: 0, c: l.cents }; g[l.label].n++; }); lines.length = 0; Object.keys(g).forEach(k => { for (let i = 0; i < g[k].n; i++) lines.push({ label: k, cents: g[k].c }); }); }
        ask(Q.shop[5]({ lines, total: D.total }), $("qbox2"), () => doPay());
        $("qbox2").scrollIntoView({ block: "start", behavior: RM ? "auto" : "smooth" });
      } else doPay();
    };
  }

  /* ---------- 3. Price ---------- */
  function price() {
    step = "Price"; const sp = IT(D.special);
    D.stock = {}; D.menu.forEach(id => { D.stock[id] = (S.lots[id] || []).reduce((a, l) => a + l.n, 0); });
    D.open = D.menu.filter(id => D.stock[id] > 0);
    D.open.forEach(id => { if (!D.price[id]) { const f = IT(id).fair * D.place.pm; D.price[id] = Math.max(round25(f), round25(D.cost[id] + 50)); } });
    const range = id => { const f = IT(id).fair * D.place.pm; return [round25(f * 0.8), round25(f * 1.2)]; };
    const draw = () => {
      $("board").innerHTML = D.open.map(id => { const it = IT(id), [lo, hi] = range(id), bad = D.price[id] < D.cost[id] + 10; return `<div class="card pri${id === D.special ? " spec" : ""}"><h3>${it.e} ${it.t}${id === D.special ? ' <span class="tag">Today\'s special</span>' : ""}</h3>
        <p class="k">${D.stock[id]} servings · Cost to make one: <b>${$c(D.cost[id])}</b></p><p class="k">📋 Customer survey: most people here will pay <b>${$c(lo)} to ${$c(hi)}</b>.</p>
        <div class="step big" role="group" aria-label="Price of ${esc(it.one)}"><button class="g" data-id="${id}" data-d="-25" aria-label="Lower the price 25 cents">−25¢</button><span class="pv" aria-live="polite">${$c(D.price[id])}</span><button class="g" data-id="${id}" data-d="25" aria-label="Raise the price 25 cents">+25¢</button></div>
        ${bad ? `<p class="not">That's less than it costs you to make. You'd lose money on every ${esc(it.one)}.</p>` : ""}</div>`; }).join("");
      app.querySelectorAll("#board .step button").forEach(b => b.onclick = () => { const id = b.dataset.id; D.price[id] = Math.max(25, Math.min(1500, D.price[id] + +b.dataset.d)); draw(); const nb = app.querySelector(`#board .step button[data-id="${id}"][data-d="${b.dataset.d}"]`); if (nb) nb.focus(); });
      const bad = D.open.some(id => D.price[id] < D.cost[id] + 10);
      $("lock").disabled = bad; $("lockNote").textContent = bad ? "Every price has to be more than its cost." : "";
    };
    app.innerHTML = hud(2) + `<p class="coach">💲 Set a price for each item. Too high and people walk away. Too low and you sell out fast and make little money.</p>
      <div class="shopgrid" id="board"></div><div class="card"><p class="k" id="lockNote"></p><div id="qbox"></div><div class="row end"><button id="lock">Lock in my prices</button><button id="open" hidden>Open the truck! 🚚</button></div></div>`;
    wireHud(); draw();
    $("lock").onclick = () => {
      $("lock").hidden = true; app.querySelectorAll("#board button").forEach(b => b.disabled = true);
      ask(Q.price[S.g]({ it: sp, c: D.cost[D.special], p: D.price[D.special], fixed: D.fixed }), $("qbox"), () => { $("open").hidden = false; $("open").focus(); });
    };
    $("open").onclick = openTruck;
  }

  /* ---------- 4. Open: simulate the day, then play it ---------- */
  function simulate() {
    const cap = 100 + (S.up.window ? 50 : 0), n = Math.max(10, Math.round(D.people * (0.92 + Math.random() * 0.16)));
    const stock = Object.assign({}, D.stock), sold = {}, pricey = {}, out = {}, rev = {}; D.open.forEach(id => { sold[id] = 0; pricey[id] = 0; out[id] = 0; rev[id] = 0; });
    const ppl = []; let served = 0, line = 0;
    const times = [...Array(n)].map(() => Math.random()).sort((a, b) => a - b);
    const one = t => {
      const got = [], miss = []; let wants = false;
      D.open.forEach(id => {
        if (Math.random() >= D.want[id]) return; wants = true;
        const w = IT(id).fair * D.place.pm * (0.65 + 0.7 * Math.random());
        if (D.price[id] > w) { miss.push(["p", id]); return; }
        if (stock[id] <= 0) { miss.push(["o", id]); return; }
        got.push(id);
      });
      if (!wants) return;
      if (got.length && served >= cap) { line++; ppl.push({ t, k: "line" }); return; }
      got.forEach(id => { stock[id]--; sold[id]++; rev[id] += D.price[id]; });
      miss.forEach(m => { if (m[0] === "p") pricey[m[1]]++; else out[m[1]]++; });
      if (got.length) served++;
      ppl.push({ t, k: got.length ? "buy" : miss[0][0] === "o" ? "out" : "pricey", got, miss });
    };
    let i = 0; for (; i < n && times[i] < 0.5; i++) one(times[i]);
    /* midday event */
    let ev = null;
    const cand = D.open.filter(id => stock[id] >= 4).sort((a, b) => (b === D.special) - (a === D.special) || stock[b] - stock[a]);
    if (cand.length) {
      const eid = cand[0], o = D.open.filter(id => id !== eid && stock[id] >= 3)[0] || null;
      const by = t => ppl.filter(p => p.t < t && p.k === "buy" && p.got.indexOf(eid) >= 0).length;
      const e = Q.event[S.g]({ it: IT(eid), p: D.price[eid], stock: stock[eid], o: o ? IT(o) : null, po: o ? D.price[o] : 0, stock2: o ? stock[o] : 0, s1: by(0.25), s2: by(0.5) });
      e.id = eid; e.o = o;
      stock[eid] -= e.qty; sold[eid] += e.qty; if (o && e.qty2) { stock[o] -= e.qty2; sold[o] += e.qty2; }
      ev = e;
    }
    for (; i < n; i++) one(times[i]);
    return { n, cap, stock, sold, pricey, out, rev, ppl, served, line, ev, evRev: ev ? ev.cents : 0 };
  }

  function openTruck() {
    step = "Open"; D.sim = simulate();
    const R = D.sim;
    app.innerHTML = hud(3) + `<div class="sceneW"><div class="scene">${sceneSVG()}</div>
      <div class="live card"><div class="clock" id="clk">11:00 AM</div><div id="cnt"></div><div class="ctl"><button class="g sm" id="spd" aria-pressed="false">Speed 2×</button><button class="g sm" id="skip">Skip to closing</button></div></div></div>
      <div id="evbox"></div><div class="row end"><button id="books" hidden>Close the books 📒</button></div>`;
    wireHud();
    const shown = new Set(); let done = 0, revNow = 0; const cnt = {}; D.open.forEach(id => cnt[id] = 0);
    const paint = () => { $("cnt").innerHTML = D.open.map(id => `<div class="ln"><span>${IT(id).e} ${esc(IT(id).t)} <span class="k">${$c(D.price[id])}</span></span><b>${cnt[id]} sold · ${Math.max(0, D.stock[id] - cnt[id])} left</b></div>`).join("") + `<div class="ln tot"><span>Sales so far</span><b>${$c(revNow)}</b></div>`; };
    paint();
    const DUR = RM ? 4 : 24, WALK = 1.7, STAY = 0.9, EXIT = 1.4;
    const vis = R.ppl.length > 70 ? R.ppl.filter((p, i) => i % Math.ceil(R.ppl.length / 70) === 0) : R.ppl;
    const layer = $("ppl"); let el = 0, last = performance.now(), speed = 1, paused = false, evDone = !R.ev, finished = false;
    const A = D.anim = { raf: 0 };
    const tick = now => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!paused) el += dt * speed;
      const dayT = Math.min(evDone ? 1 : 0.5, el / DUR);
      /* sales happen when people reach the window */
      while (done < R.ppl.length && (evDone ? R.ppl[done].t <= dayT : R.ppl[done].t < Math.min(dayT, 0.5))) { const p = R.ppl[done++]; if (p.k === "buy") p.got.forEach(id => { cnt[id]++; revNow += D.price[id]; }); paint(); }
      const mins = Math.floor(dayT * 480), hh = 11 + Math.floor(mins / 60), mm = mins % 60;
      $("clk").textContent = `${((hh - 1) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh >= 12 ? "PM" : "AM"}`;
      if (!RM) people(el, DUR, vis, shown, layer, WALK, STAY, EXIT);
      if (!evDone && dayT >= 0.5) { evDone = true; paused = true; midday(() => { paused = false; last = performance.now(); }); if (R.ev) { cnt[R.ev.id] += R.ev.qty; if (R.ev.o && R.ev.qty2) cnt[R.ev.o] += R.ev.qty2; revNow += R.ev.cents; paint(); } }
      if (dayT >= 1 && evDone && !paused && !finished) { finished = true; closeUp(); return; }
      A.raf = requestAnimationFrame(tick);
    };
    const closeUp = () => { layer.innerHTML = ""; $("clk").textContent = "7:00 PM · Closed"; D.open.forEach(id => cnt[id] = R.sold[id]); revNow = D.open.reduce((a, id) => a + R.rev[id], 0) + R.evRev; paint(); $("books").hidden = false; $("books").focus(); $("spd").disabled = $("skip").disabled = true; say("Closing time. Sales: " + $c(revNow)); };
    A.raf = requestAnimationFrame(tick);
    $("spd").onclick = () => { speed = speed === 1 ? 2.5 : 1; $("spd").setAttribute("aria-pressed", speed > 1); $("spd").textContent = speed > 1 ? "Normal speed" : "Speed 2×"; };
    $("skip").onclick = () => { el = Math.max(el, evDone ? DUR : DUR * 0.5); };
    $("books").onclick = books;
  }

  function people(el, DUR, vis, shown, layer, WALK, STAY, EXIT) {
    const WX = 347, START = 840, END = -60;
    vis.forEach((p, i) => {
      const ta = p.t * DUR, t0 = ta - WALK, t2 = ta + STAY, t3 = t2 + EXIT;
      let g = layer.querySelector(`[data-i="${i}"]`);
      if (el < t0 || el > t3) { if (g) g.remove(); return; }
      if (!g) {
        const col = ["#e8701a", "#2f6fde", "#2e9d52", "#8a3fbf", "#c92a2a", "#0b8a8f", "#b98418"][i % 7], skin = ["#f1c7a3", "#c68e62", "#8d5a3b", "#e0ac7e", "#5c3a24"][(i * 3) % 5];
        const txt = p.k === "buy" ? p.got.map(id => IT(id).e).join("") + " Yum!" : p.k === "pricey" ? "Too pricey!" : p.k === "out" ? "Sold out?!" : "Line's too long!";
        g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("data-i", i);
        g.innerHTML = `<g class="walker"><rect x="-13" y="268" width="26" height="40" rx="11" fill="${col}"/><circle cx="0" cy="256" r="12" fill="${skin}"/><rect x="-10" y="306" width="7" height="22" rx="3" fill="#33415c"/><rect x="3" y="306" width="7" height="22" rx="3" fill="#33415c"/></g><g class="bub" opacity="0"><rect x="-62" y="176" width="124" height="34" rx="12" fill="#fff" stroke="#0003"/><text x="0" y="199" text-anchor="middle" font-size="17" font-family="Lexend,sans-serif" fill="${p.k === "buy" ? "#1f6a35" : "#a3221a"}">${txt}</text></g>`;
        layer.appendChild(g);
      }
      let x, bub = 0;
      if (el < ta) x = START + (WX - START) * ((el - t0) / WALK);
      else if (el < t2) { x = WX; bub = 1; }
      else x = WX + (END - WX) * ((el - t2) / EXIT);
      g.setAttribute("transform", `translate(${x.toFixed(1)},0)`);
      g.querySelector(".bub").setAttribute("opacity", bub);
      g.querySelector(".walker").setAttribute("transform", el >= ta && el < t2 ? "" : `translate(0,${(Math.abs(Math.sin(el * 9 + i)) * -3).toFixed(1)})`);
    });
  }

  function midday(resume) {
    const ev = D.sim.ev, box = $("evbox");
    if (!ev) { box.innerHTML = `<div class="card"><p>🚌 A tour bus stopped by this afternoon, but you were almost out of everything!</p><div class="row end"><button id="evgo">Back to work</button></div></div>`; $("evgo").onclick = () => { box.innerHTML = ""; resume(); }; $("evgo").focus(); return; }
    box.innerHTML = `<div class="card evc"><h3>${ev.title ? esc(ev.title) : "🎉 Big order: " + esc(ev.who) + "!"}</h3><div id="evq"></div></div>`;
    box.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" });
    ask(ev.q, $("evq"), () => { box.innerHTML = `<p class="k evdone">🎉 ${esc(ev.who)}: ${ev.qty} ${esc(IT(ev.id).many)}${ev.o && ev.qty2 ? " and " + ev.qty2 + " " + esc(IT(ev.o).many) : ""} sold for ${$c(ev.cents)}.</p>`; resume(); });
  }

  /* ---------- 5. Books ---------- */
  function books() {
    step = "Books"; const R = D.sim, sp = IT(D.special);
    const rev = D.open.reduce((a, id) => a + R.rev[id], 0) + R.evRev;
    const evRev = {}; if (R.ev) { evRev[R.ev.id] = (R.ev.o && R.ev.qty2 ? R.ev.cents - R.ev.qty2 * D.price[R.ev.o] : R.ev.cents); if (R.ev.o && R.ev.qty2) evRev[R.ev.o] = R.ev.qty2 * D.price[R.ev.o]; }
    /* sell oldest first, then throw away or keep what's left */
    let waste = 0, wasteN = 0; const keepN = {};
    D.open.forEach(id => {
      let n = R.sold[id]; const lots = S.lots[id];
      lots.sort((a, b) => b.old - a.old); lots.forEach(l => { const t = Math.min(n, l.n); l.n -= t; n -= t; });
      const left = []; lots.forEach(l => { if (!l.n) return; if (l.old || !S.up.fridge) { waste += l.n * l.c; wasteN += l.n; } else left.push({ n: l.n, c: l.c, old: true }); });
      S.lots[id] = left; keepN[id] = left.reduce((a, l) => a + l.n, 0);
    });
    D.menu.forEach(id => { if (D.open.indexOf(id) < 0) { const lots = S.lots[id] || []; lots.forEach(l => { if (l.old || !S.up.fridge) { waste += l.n * l.c; wasteN += l.n; } }); S.lots[id] = lots.filter(l => !l.old && S.up.fridge).map(l => ({ n: l.n, c: l.c, old: true })); } });
    waste = Math.round(waste); S.wasted += wasteN;
    const profit = rev - D.sup - D.fixed;
    const rows = D.open.map(id => { const it = IT(id); return `<tr><th scope="row">${it.e} ${it.t}</th><td>${D.stock[id]}</td><td>${R.sold[id]}</td><td>${$c(D.price[id])}</td><td>${$c(R.rev[id] + (evRev[id] || 0))}</td><td>${R.pricey[id]}</td><td>${R.out[id]}</td><td>${D.stock[id] - R.sold[id]}${keepN[id] ? " (kept)" : ""}</td></tr>`; }).join("");
    app.innerHTML = hud(4) + `<div class="card"><h2>📒 Today's books</h2><div class="tw"><table class="tb wide"><tr><th>Item</th><th>Had</th><th>Sold</th><th>Price</th><th>Sales</th><th>"Too pricey"</th><th>Missed (sold out)</th><th>Left</th></tr>${rows}</table></div>
      <p class="k">${R.n} people walked by. You served ${R.served + (R.ev ? 1 : 0)} customers.${R.line ? ` ${R.line} gave up because the line was too long.` : ""}${R.ev ? ` ${esc(R.ev.who)} added ${$c(R.ev.cents)} in sales.` : ""}</p></div>
      <div id="qbox"></div><div id="after"></div>`;
    wireHud();
    const x = { rev, sup: D.sup, fees: D.fixed, it: sp, sold: R.sold[D.special] || 0, p: D.price[D.special], c: D.cost[D.special] };
    ask(Q.books[S.g](x), $("qbox"), () => {
      /* rating: fair prices, sold out, long lines */
      const why = [], r0 = S.rep;
      const ratio = D.open.reduce((a, id) => a + D.price[id] / (IT(id).fair * D.place.pm), 0) / D.open.length;
      if (ratio > 1.2) { S.rep -= 0.3; why.push("Customers grumbled about high prices (−)"); } else if (ratio > 1.1) { S.rep -= 0.1; why.push("Some customers thought prices were high (−)"); } else if (ratio < 0.95) { S.rep += 0.1; why.push("Customers loved your prices (+)"); }
      const outN = D.open.reduce((a, id) => a + R.out[id], 0); if (outN >= 8) { S.rep -= 0.15; why.push(`${outN} people missed out because you sold out (−)`); }
      if (R.line >= 10) { S.rep -= 0.15; why.push(`${R.line} people left a long line (−)`); }
      const mOK = (D.qs || []).filter(q => q[1]).length; if (mOK) why.unshift(`${mOK} math check${mOK > 1 ? "s" : ""} right on the first try (+)`);
      S.rep = Math.max(1, Math.min(5, S.rep));
      const cash0 = S.cash; S.cash += rev - D.fixed;
      S.ledger.push({ day: S.day, place: D.place.t, e: D.place.e, w: D.weather.e, rev, sup: D.sup, fees: D.fixed, profit, waste, wasteN });
      GS.run(`Grade ${S.g} · Day ${S.day} ${D.place.t}: ${profit < 0 ? "loss" : "profit"} ${$c(profit)}`);
      const tips = coachTips(R, waste, wasteN);
      $("after").innerHTML = `<div class="card res"><div class="big ${profit < 0 ? "not" : "okt"}">${profit < 0 ? "Loss " : "Profit "}${$c(profit)}</div>
        <p>Sales ${$c(rev)} − supplies ${$c(D.sup)} − permit and gas ${$c(D.fixed)}. Bank: ${$c(cash0)} → <b>${$c(S.cash)}</b>.</p>
        ${waste ? `<p>🗑️ You threw away ${wasteN} servings (${$c(waste)} of food).</p>` : Object.keys(keepN).some(k => keepN[k]) ? `<p>🧊 Leftovers are in the fridge for tomorrow.</p>` : `<p>🎯 Nothing went to waste. Nice planning!</p>`}
        <p>⭐ Star rating: ${rstars(r0)} → <b>${rstars(S.rep)}</b></p><ul class="why">${why.map(w => `<li>${esc(w)}</li>`).join("")}</ul>
        ${tips.length ? `<div class="coach"><b>Coach's notes</b><ul>${tips.map(t => `<li>${t}</li>`).join("")}</ul></div>` : ""}
        <div class="row end"><button id="nx">${!S.endless && S.day === DAYS ? "See my season results 🏆" : "Upgrades and next day ➡️"}</button></div></div>`;
      $("cashv").textContent = $c(S.cash);
      $("nx").focus();
      $("nx").onclick = () => { if (!S.endless && S.day === DAYS) seasonEnd(); else upgrades(); };
    });
  }
  function coachTips(R, waste, wasteN) {
    const t = [];
    D.open.forEach(id => {
      const it = IT(id), w = R.pricey[id], o = R.out[id], left = D.stock[id] - R.sold[id];
      if (o >= 5) t.push(`You ran out of ${it.many} and ${o} people missed out. Buy more next time, or raise the price a little so they last.`);
      else if (w > R.sold[id] && w >= 8) t.push(`${w} people said your ${it.many} were too pricey, more than the ${R.sold[id]} who bought. Try a lower price.`);
      else if (!w && !o && R.sold[id] > 5 && left < 3) t.push(`Nobody said your ${it.many} were too pricey. You may be able to charge a little more.`);
      if (left > 10 && !S.up.fridge) t.push(`${left} ${it.many} were left over. Buy fewer, or lower the price to sell more.`);
    });
    if (R.line >= 10) t.push("Your line got too long. A second serving window serves 50 more people a day.");
    return t.slice(0, 3);
  }

  /* ---------- upgrades ---------- */
  function upgrades() {
    step = "Upgrades";
    const draw = () => {
      app.innerHTML = hud(5) + `<div class="card"><h2>🔧 Upgrade your truck</h2><p>You have <b>${$c(S.cash)}</b>. Keep enough to buy supplies tomorrow (about $60 or more).</p>
        <div class="ups">${UPGRADES.map(u => { const own = S.up[u.id]; return `<div class="up${own ? " own" : ""}"><span class="e">${u.e}</span><div><b>${u.t}</b> <span class="k">${own ? "Owned" : $c(u.c)}</span><p>${u.d}</p></div>${own ? '<span class="tag okt">✓ Yours</span>' : `<button data-u="${u.id}" ${S.cash < u.c ? "disabled" : ""}>Buy</button>`}</div>`; }).join("")}</div>
        <div class="row end"><button id="nd">Start Day ${S.day + 1} 🚚</button></div></div>`;
      wireHud();
      app.querySelectorAll(".ups button").forEach(b => b.onclick = () => { const u = UPGRADES.find(x => x.id === b.dataset.u); if (S.cash < u.c) return; S.cash -= u.c; S.up[u.id] = true; say(u.t + " bought."); draw(); });
      $("nd").onclick = () => { S.day++; startDay(); };
    };
    draw();
  }

  /* ---------- season results ---------- */
  function seasonEnd() {
    step = "Season results";
    const total = S.ledger.reduce((a, d) => a + d.profit, 0), pctR = S.qn ? Math.round(100 * S.first / S.qn) : 0, wp = S.bought ? Math.round(100 * S.wasted / S.bought) : 0;
    const st = [total >= GOAL, pctR >= 80, wp < 15], n = st.filter(Boolean).length;
    const b = P.best[S.g]; if (!b || n > b.stars || (n === b.stars && total > b.profit)) P.best[S.g] = { stars: Math.max(n, b ? b.stars : 0), profit: Math.max(total, b ? b.profit : 0) };
    else P.best[S.g] = { stars: Math.max(n, b.stars), profit: Math.max(total, b.profit) };
    P.save = null; saveP();
    GS.run(`Grade ${S.g} season: ${$c(total)} profit, ${n} star${n === 1 ? "" : "s"}, ${pctR}% math first try`);
    const stdRows = Object.keys(S.math).sort().map(c => `<tr><th scope="row">${c}</th><td>${esc(STD[c] || "")}</td><td>${S.math[c][0]} of ${S.math[c][1]}</td></tr>`).join("");
    app.innerHTML = `<div class="card fin"><h2>🏆 Season results: ${esc(P.name)}</h2><div class="stars big">${stars(n)}</div>
      <ul class="starlist"><li>${st[0] ? "⭐" : "☆"} Earn ${$c(GOAL)} profit: <b>${$c(total)}</b></li><li>${st[1] ? "⭐" : "☆"} Math checks right on the first try, 80% or more: <b>${pctR}%</b> (${S.first} of ${S.qn})</li><li>${st[2] ? "⭐" : "☆"} Throw away less than 15% of your food: <b>${wp}%</b></li></ul>
      ${chart()}
      <h3>Math by standard</h3><div class="tw"><table class="tb"><tr><th>Standard</th><th></th><th>First try</th></tr>${stdRows}</table></div>
      <div class="row end"><button class="g" id="endless">Keep running the truck</button><button class="g" id="again">New season</button><button id="mn">Menu</button></div></div>`;
    $("endless").onclick = () => { S.endless = true; S.day++; startDay(); };
    $("again").onclick = () => { S = newSeason(S.g); startDay(); };
    $("mn").onclick = menu;
    window.scrollTo(0, 0); say(`Season over. ${n} stars.`);
  }
  function chart() {
    const L = S.ledger.slice(-12), mx = Math.max(1000, ...L.map(d => Math.abs(d.profit))), W = 640, H = 220, mid = L.some(d => d.profit < 0) ? 130 : 190, bw = Math.min(70, (W - 60) / L.length - 10);
    return `<figure class="chart"><svg viewBox="0 0 ${W} ${H + 30}" role="img" aria-label="Profit by day: ${L.map(d => "day " + d.day + " " + $c(d.profit)).join(", ")}">
      <line x1="40" x2="${W - 10}" y1="${mid}" y2="${mid}" stroke="currentColor" opacity=".5"/>
      ${L.map((d, i) => { const h = Math.abs(d.profit) / mx * (mid - 30), x = 50 + i * (bw + 10); return `<rect x="${x}" y="${d.profit >= 0 ? mid - h : mid}" width="${bw}" height="${Math.max(1, h)}" rx="5" fill="${d.profit >= 0 ? "#2e9d52" : "#c92a2a"}"/><text x="${x + bw / 2}" y="${d.profit >= 0 ? mid - h - 6 : mid + h + 16}" text-anchor="middle" font-size="13" fill="currentColor">${$c(d.profit).replace(".00", "")}</text><text x="${x + bw / 2}" y="${mid === 190 ? mid + 26 : H + 22}" text-anchor="middle" font-size="18">${d.e}</text>`; }).join("")}
    </svg><figcaption class="k">Profit for each day</figcaption></figure>`;
  }

  /* ---------- ledger ---------- */
  function ledger() {
    const dlg = $("dlg"), L = S.ledger;
    dlg.innerHTML = `<div class="dh"><h2>📒 Ledger</h2><button class="g sm" id="dx">Close</button></div><div class="db">${L.length ? `<div class="tw"><table class="tb wide"><tr><th>Day</th><th>Stop</th><th>Sales</th><th>Supplies</th><th>Permit + gas</th><th>Profit</th><th>Thrown away</th></tr>${L.map(d => `<tr><td>${d.day}</td><td>${d.e} ${esc(d.place)}</td><td>${$c(d.rev)}</td><td>${$c(d.sup)}</td><td>${$c(d.fees)}</td><td class="${d.profit < 0 ? "not" : "okt"}">${$c(d.profit)}</td><td>${$c(d.waste)}</td></tr>`).join("")}<tr><th colspan="5">Total profit</th><th>${$c(L.reduce((a, d) => a + d.profit, 0))}</th><td></td></tr></table></div>${chart()}` : "<p>No days finished yet. Your first day will show up here after you close the books.</p>"}
      <p class="k">Upgrades: ${UPGRADES.filter(u => S.up[u.id]).map(u => u.e + " " + u.t).join(", ") || "none yet"}${S.grants ? ` · Grants received: ${$c(S.grants)}` : ""}</p></div>`;
    dlg.showModal(); $("dx").onclick = () => dlg.close();
  }

  /* ---------- art ---------- */
  /* ---------- Graphics: Fancy art (only changes how it looks) ---------- */
  const ftFancy = () => !!(window.WLGfx && WLGfx.q.fancy);
  function ftRnd(n) { let s = n * 7919 + 17; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function ftCloud(cx, cy, w, col, op) { return `<g opacity="${op}"><ellipse cx="${cx}" cy="${cy}" rx="${w * 1.4}" ry="${w * .4}" fill="${col}"/><ellipse cx="${cx - w * .45}" cy="${cy - w * .22}" rx="${w * .55}" ry="${w * .45}" fill="${col}"/><ellipse cx="${cx + w * .3}" cy="${cy - w * .32}" rx="${w * .72}" ry="${w * .58}" fill="${col}"/><ellipse cx="${cx}" cy="${cy + w * .18}" rx="${w * 1.3}" ry="${w * .14}" fill="#000" opacity=".06"/></g>`; }
  function ftSky(w) {
    const sunny = w === "hot" || w === "nice", r = ftRnd(w.length + 3); let g = `<defs><radialGradient id="ftSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff7cf"/><stop offset=".35" stop-color="#ffe58a" stop-opacity=".55"/><stop offset="1" stop-color="#ffe58a" stop-opacity="0"/></radialGradient>
<linearGradient id="ftGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".18"/><stop offset="1" stop-color="#000000" stop-opacity=".12"/></linearGradient>
<linearGradient id="ftRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d727b"/><stop offset="1" stop-color="#4b4f57"/></linearGradient></defs>`;
    if (sunny) g += `<circle cx="80" cy="60" r="70" fill="url(#ftSun)"/><circle cx="80" cy="60" r="28" fill="#ffe066"/>`;
    const col = w === "rain" ? "#c3cbd4" : w === "cloud" ? "#eef2f6" : "#ffffff", n = sunny ? 3 : 5;
    for (let i = 0; i < n; i++) g += ftCloud(Math.round(160 + i * 640 / n + r() * 60), Math.round(36 + r() * 50), Math.round(26 + r() * 22), col, sunny ? .85 : .9);
    /* far hills with a row of trees */
    g += `<path d="M0 214 Q120 180 240 204 T480 198 T800 192 V232 H0Z" fill="#8fb89a" opacity=".55"/>`;
    for (let x = 6; x < 800; x += 18 + r() * 16) { const h = 10 + r() * 14; g += `<ellipse cx="${x.toFixed(0)}" cy="${(226 - h / 2).toFixed(0)}" rx="${(7 + r() * 5).toFixed(0)}" ry="${(h / 2 + 3).toFixed(0)}" fill="${r() < .5 ? "#5f9a55" : "#4f8848"}" opacity=".7"/>`; }
    return g;
  }
  function ftGround(ground) {
    const r = ftRnd(9); let g = `<rect y="230" width="800" height="66" fill="${ground}"/><rect y="230" width="800" height="66" fill="url(#ftGrass)"/>`;
    const grassy = ground !== "#a7a29a";
    for (let i = 0; i < 70; i++) { const x = r() * 800, y = 236 + r() * 56; g += grassy ? `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-2 -6 M${x.toFixed(0)} ${y.toFixed(0)} l0 -8 M${x.toFixed(0)} ${y.toFixed(0)} l2 -6" stroke="${r() < .5 ? "#5c9a48" : "#9fd27e"}" stroke-width="1.4" stroke-linecap="round"/>` : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1 + r() * 1.5).toFixed(1)}" fill="#000" opacity=".08"/>`; }
    g += `<rect y="292" width="800" height="6" fill="#c9ccd2"/><rect y="296" width="800" height="44" fill="url(#ftRoad)"/>`;
    for (let x = 10; x < 800; x += 60) g += `<rect x="${x}" y="316" width="34" height="4" rx="2" fill="#f2d04b" opacity=".85"/>`;
    g += `<ellipse cx="380" cy="278" rx="230" ry="12" fill="#000" opacity=".22"/>`;
    return g;
  }
  function ftTruckShine() {
    return `<path d="M164 112 H516 Q526 112 526 124 V140 H154 V124 Q154 112 164 112Z" fill="#fff" opacity=".18"/><path d="M98 164 L112 164 L96 204 L88 204Z" fill="#fff" opacity=".45"/><path d="M234 148 L262 148 L246 202 L232 202Z" fill="#fff" opacity=".22"/>
<rect x="150" y="268" width="380" height="6" fill="#000" opacity=".15"/><rect x="66" y="262" width="22" height="10" rx="3" fill="#cfd5dc"/><rect x="518" y="262" width="20" height="10" rx="3" fill="#cfd5dc"/>
<circle cx="205" cy="276" r="5" fill="#666"/><circle cx="465" cy="276" r="5" fill="#666"/><circle cx="198" cy="269" r="3" fill="#fff" opacity=".6"/><circle cx="458" cy="269" r="3" fill="#fff" opacity=".6"/>`;
  }
  function truckBody(prices) {
    const name = esc(P.name);
    const lines = prices ? prices.slice(0, 5).map((p, i) => `<text x="420" y="${160 + i * 19}" font-size="15" fill="#fff" font-family="Lexend,sans-serif">${p}</text>`).join("") : "";
    return `<g class="truck"><rect x="150" y="104" width="380" height="170" rx="22" fill="#e8701a"/><rect x="150" y="236" width="380" height="38" rx="0" fill="#c85a10"/>
      <path d="M150 150 H100 Q86 150 82 166 L72 230 V274 H150 Z" fill="#f08a2e"/><path d="M96 162 H142 V206 H86 Z" fill="#cfe8f7" stroke="#7a3a08" stroke-width="3"/>
      <rect x="222" y="138" width="170" height="74" rx="8" fill="#3b2a1a"/><rect x="230" y="146" width="154" height="58" rx="6" fill="#ffe7b0"/>
      <path d="M214 120 H400 L392 140 H222 Z" fill="#fff"/><path d="M226 120 h22 l-3 20 h-20z M270 120 h22 l-2 20 h-22z M314 120 h22 l-1 20 h-22z M358 120 h22 l1 20 h-22z" fill="#c92a2a"/>
      <rect x="226" y="208" width="162" height="10" rx="3" fill="#7a3a08"/>
      <rect x="408" y="138" width="110" height="${prices ? Math.max(40, prices.slice(0, 5).length * 19 + 14) : 74}" rx="8" fill="#1f2a24" stroke="#7a3a08" stroke-width="4"/>${lines}
      <text x="340" y="262" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" font-family="Fredoka,Lexend,sans-serif">${name}</text>
      <circle cx="205" cy="276" r="24" fill="#222"/><circle cx="205" cy="276" r="10" fill="#bbb"/><circle cx="465" cy="276" r="24" fill="#222"/><circle cx="465" cy="276" r="10" fill="#bbb"/>
      <rect x="290" y="162" width="36" height="30" rx="14" fill="#f1c7a3"/><circle cx="308" cy="160" r="14" fill="#8d5a3b"/><rect x="292" y="146" width="32" height="10" rx="4" fill="#fff"/>${ftFancy() ? ftTruckShine() : ""}</g>`;
  }
  function truckArt() {
    return `<svg class="hero-truck" viewBox="60 60 500 250" role="img" aria-label="Your food truck">${truckBody(["🌮 Tacos", "🍋 Lemonade", "🥧 Pies"])}<rect x="60" y="298" width="500" height="10" fill="#8a8f98" opacity=".5"/></svg>`;
  }
  function sceneSVG() {
    const w = D.weather.id, sky = { hot: ["#5fb4f5", "#cfeaff"], nice: ["#7cc3f2", "#e2f3ff"], cloud: ["#9fb2c4", "#dde6ee"], cold: ["#a9c2d8", "#eef4f8"], rain: ["#7d8b99", "#c3ccd5"] }[w];
    const ground = D.place.bg === "park" || D.place.bg === "market" ? "#7fbf6a" : D.place.bg === "stadium" ? "#5aa25a" : "#a7a29a";
    let bg = "";
    if (D.place.bg === "park") bg = [100, 600, 700].map(x => `<rect x="${x - 6}" y="150" width="12" height="80" fill="#7a4b14"/><circle cx="${x}" cy="140" r="42" fill="#3f8f3a"/>`).join("") + `<rect x="560" y="210" width="90" height="10" fill="#8a5a2b"/>`;
    if (D.place.bg === "stadium") bg = `<rect x="520" y="140" width="260" height="90" fill="#6b7686"/>${[0, 1, 2, 3].map(i => `<rect x="525" y="${150 + i * 20}" width="250" height="6" fill="#9aa6b5"/>`).join("")}<rect x="600" y="40" width="8" height="110" fill="#555"/><rect x="580" y="30" width="48" height="20" fill="#fff8c0" stroke="#555"/>`;
    if (D.place.bg === "market") bg = [560, 680].map(x => `<path d="M${x - 50} 170 L${x} 130 L${x + 50} 170 Z" fill="#e85a5a"/><path d="M${x - 30} 170 L${x} 130 L${x + 10} 170 Z" fill="#fff"/><rect x="${x - 46}" y="170" width="92" height="56" fill="#f2d9a6"/>`).join("");
    if (D.place.bg === "route") bg = `<rect x="620" y="110" width="6" height="120" fill="#555"/><path d="M592 70 h62 v38 q0 30 -31 40 q-31 -10 -31 -40 z" fill="#fff" stroke="#222" stroke-width="4"/><text x="623" y="118" text-anchor="middle" font-size="30" font-weight="700" font-family="Lexend,sans-serif" fill="#222">66</text>`;
    if (D.place.bg === "fair") bg = `<circle cx="660" cy="130" r="80" fill="none" stroke="#c92a2a" stroke-width="6"/>${[0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return `<line x1="660" y1="130" x2="${660 + 80 * Math.cos(a)}" y2="${130 + 80 * Math.sin(a)}" stroke="#c92a2a" stroke-width="3"/><circle cx="${660 + 80 * Math.cos(a)}" cy="${130 + 80 * Math.sin(a)}" r="9" fill="#f2b632"/>`; }).join("")}<path d="M630 230 L660 130 L690 230" stroke="#7a1f2b" stroke-width="6" fill="none"/>`;
    if (D.place.bg === "parade") bg = `<path d="M0 60 Q200 100 400 60 T800 60" fill="none" stroke="#333" stroke-width="2"/>${[...Array(16)].map((_, i) => `<circle cx="${25 + i * 50}" cy="${70 + 10 * Math.sin(i)}" r="6" fill="${["#c92a2a", "#2e9d52", "#f2b632", "#2f6fde"][i % 4]}"/>`).join("")}<rect x="560" y="170" width="200" height="56" rx="10" fill="#2e9d52"/><text x="660" y="206" text-anchor="middle" font-size="20" fill="#fff" font-family="Fredoka,sans-serif">Happy Holidays</text>`;
    const rain = w === "rain" ? [...Array(40)].map((_, i) => `<line x1="${(i * 97) % 800}" y1="${(i * 53) % 240}" x2="${(i * 97) % 800 - 6}" y2="${(i * 53) % 240 + 16}" stroke="#ffffff99" stroke-width="2"/>`).join("") : "";
    const sun = w === "hot" || w === "nice" ? `<circle cx="80" cy="60" r="30" fill="#ffd34d"/>` : `<ellipse cx="120" cy="60" rx="60" ry="22" fill="#fff" opacity=".8"/><ellipse cx="420" cy="44" rx="70" ry="20" fill="#fff" opacity=".7"/>`;
    const prices = D.open.map(id => `${IT(id).e} ${$c(D.price[id])}`);
    return `<svg viewBox="0 0 800 340" role="img" aria-label="Your food truck at ${esc(D.place.t)}, with customers walking up to the window"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
      <rect width="800" height="340" fill="url(#sky)"/>${ftFancy() ? ftSky(w) : sun}${bg}${ftFancy() ? ftGround(ground) : `<rect y="230" width="800" height="110" fill="${ground}"/><rect y="296" width="800" height="44" fill="#8a8f98"/>`}
      <g transform="translate(40,-20)">${truckBody(prices)}</g><g id="ppl"></g>${rain}</svg>`;
  }

  if (window.WLGfx) WLGfx.onChange(() => {
    try {
      const h = document.querySelector("svg.hero-truck"); if (h) h.outerHTML = truckArt();
      const sc = document.querySelector(".scene svg"); if (sc && D && D.place) { const old = sc.querySelector("#ppl"), t = document.createElement("div"); t.innerHTML = sceneSVG(); const n = t.firstElementChild, np = n.querySelector("#ppl"); if (old && np) while (old.firstChild) np.appendChild(old.firstChild); sc.replaceWith(n); }
    } catch (e) {}
  });
  window.FTTgame = { get S() { return S; }, get D() { return D; }, menu };
  menu();
})();

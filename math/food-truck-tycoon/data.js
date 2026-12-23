/* Food Truck Tycoon: places, weather, menu, upgrades and the math questions for each grade.
   Money is kept in cents inside the game; questions show dollars. */
(function () {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const $c = c => (c < 0 ? "-$" : "$") + (Math.abs(c) / 100).toFixed(2);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  /* stops on the season: crowd = people who walk by; pm = how much people there will pay compared with usual; fee and gas in cents */
  const PLACES = [
    { id: "park", e: "🌳", t: "Marble City Park", d: "A quiet Saturday at the park. Small crowd, and people want a bargain.", crowd: 70, pm: 0.9, fee: 1000, gas: 800, bg: "park" },
    { id: "football", e: "🏈", t: "Sallisaw Friday Night Football", d: "Bleachers full of hungry fans and a marching band.", crowd: 150, pm: 1.0, fee: 2500, gas: 1000, bg: "stadium" },
    { id: "market", e: "🧺", t: "Tahlequah Farmers Market", d: "Families shopping for tomatoes, honey and something good to eat.", crowd: 110, pm: 1.0, fee: 1500, gas: 1200, bg: "market" },
    { id: "route66", e: "🛣️", t: "Route 66 Festival in Tulsa", d: "Old cars, live music and visitors from all over the world.", crowd: 180, pm: 1.1, fee: 3000, gas: 1400, bg: "route" },
    { id: "fair", e: "🎡", t: "Oklahoma State Fair in OKC", d: "The biggest crowd of the year, and fair food costs more.", crowd: 250, pm: 1.3, fee: 6000, gas: 1600, bg: "fair" },
    { id: "parade", e: "🎄", t: "Muskogee Holiday Parade", d: "Floats, lights and a chilly crowd lining the street.", crowd: 150, pm: 1.0, fee: 2000, gas: 1000, bg: "parade" }
  ];
  /* weather: crowd factor and how much each kind of food sells */
  const WEATHER = [
    { id: "hot", e: "☀️", t: "Hot and sunny", f: 96, crowd: 1.0, cold: 1.8, warm: 0.25, food: 0.9 },
    { id: "nice", e: "🌤️", t: "Warm and pleasant", f: 76, crowd: 1.08, cold: 1.2, warm: 0.6, food: 1.0 },
    { id: "cloud", e: "⛅", t: "Cool and cloudy", f: 58, crowd: 0.95, cold: 0.75, warm: 1.3, food: 1.05 },
    { id: "cold", e: "🧣", t: "Cold and windy", f: 38, crowd: 0.85, cold: 0.4, warm: 2.0, food: 1.1 },
    { id: "rain", e: "🌧️", t: "Rainy", f: 62, crowd: 0.7, cold: 0.8, warm: 1.3, food: 1.0 }
  ];
  /* the season: each stop's likely weather */
  const SEASON = [["park", ["nice", "hot"]], ["football", ["cloud", "nice"]], ["market", ["hot", "nice", "rain"]], ["route66", ["hot", "nice"]], ["fair", ["nice", "cloud", "hot"]], ["parade", ["cold", "cloud"]]];

  /* menu: want = share of people who want it on a usual day, fair = usual price in cents, cost = cost per serving range (cents), kind = cold drink, warm drink or food */
  const ITEMS = [
    { id: "taco", e: "🌮", t: "Tacos", one: "taco", many: "tacos", want: 0.5, fair: 300, cost: [70, 95], kind: "food" },
    { id: "lemon", e: "🍋", t: "Lemonade", one: "lemonade", many: "lemonades", want: 0.42, fair: 200, cost: [25, 45], kind: "cold" },
    { id: "pie", e: "🥧", t: "Fried Pies", one: "fried pie", many: "fried pies", want: 0.32, fair: 350, cost: [80, 120], kind: "food", lock: true },
    { id: "cocoa", e: "☕", t: "Hot Cocoa", one: "hot cocoa", many: "hot cocoas", want: 0.32, fair: 250, cost: [30, 50], kind: "warm", lock: true },
    { id: "chili", e: "🌶️", t: "Chili Pie", one: "chili pie", many: "chili pies", want: 0.34, fair: 425, cost: [120, 160], kind: "food", lock: true }
  ];
  const UPGRADES = [
    { id: "pie", e: "🥧", t: "Fried pie fryer", c: 10000, d: "Add fried pies to the menu. Oklahomans love a peach or apple fried pie." },
    { id: "cocoa", e: "☕", t: "Hot cocoa machine", c: 9000, d: "Add hot cocoa to the menu. It sells best on cold days." },
    { id: "chili", e: "🌶️", t: "Chili pot", c: 14000, d: "Add chili pie to the menu: chili and cheese over corn chips. Costs more to make, sells for more." },
    { id: "sign", e: "💡", t: "Bright LED sign", c: 12000, d: "15% more people notice your truck." },
    { id: "window", e: "🪟", t: "Second serving window", c: 18000, d: "Serve 50 more customers a day, so fewer people give up and leave the line." },
    { id: "fridge", e: "🧊", t: "Big fridge", c: 15000, d: "Leftover servings stay fresh for the next day instead of going in the trash." },
    { id: "solar", e: "🔆", t: "Solar panels", c: 20000, d: "Run the lights and fridge on sunshine. Saves $10.00 on gas every day." }
  ];
  const STORES = [{ id: "big", t: "Big Box Warehouse", e: "🏬" }, { id: "corner", t: "Corner Market", e: "🏪" }];

  const STD = {
    "5.N.2": "Multi-Digit Division", "5.N.3": "Adding & Subtracting Fractions and Decimals",
    "6.N.3": "Ratios, Rates & Percents", "6.N.4": "Fraction & Decimal Operations",
    "7.A.1": "Proportional Relationships", "7.A.2": "Proportions & Percent Problems", "7.N.2": "Operations with Rational Numbers",
    "PA.A.1": "Functions", "PA.A.2": "Linear Functions & Slope", "PA.A.3": "Multi-Step Linear Equations"
  };
  const LEVELS = [
    { g: 5, t: "5th grade", sub: "Decimals and money", d: "Add and subtract money, split a crowd into equal groups, make change and find your profit.", c: "#2e7d32", stds: ["5.N.2", "5.N.3"] },
    { g: 6, t: "6th grade", sub: "Ratios, unit rates, percents", d: "Use ratios to plan, find the better buy with unit rates, work with percents and multiply decimals.", c: "#0f7c80", stds: ["6.N.3", "6.N.4"] },
    { g: 7, t: "7th grade", sub: "Proportions and percent markup", d: "Use proportions to forecast, find the constant of proportionality, set a percent markup, give discounts and track gains and losses.", c: "#26386b", stds: ["7.A.1", "7.A.2", "7.N.2"] },
    { g: 8, t: "8th grade", sub: "Linear functions and break-even", d: "Read cost and profit functions, find rates of change, and solve equations to find how many you must sell to break even.", c: "#7a1f2b", stds: ["PA.A.1", "PA.A.2", "PA.A.3"] }
  ];

  /* deals for one item on one day: two stores, packs with exact cents. The cheaper store per serving changes from day to day. */
  function deals(it) {
    const u1 = r(it.cost[0], it.cost[1]), gap = r(3, 12), cheapBig = Math.random() < 0.6;
    const bigSizes = [30, 40, 48, 50, 60], smallSizes = [12, 15, 20, 24, 25];
    const sb = pick(bigSizes), ss = pick(smallSizes);
    const ub = cheapBig ? u1 : u1 + gap, us = cheapBig ? u1 + gap : u1;
    return { big: { store: "big", n: sb, u: ub, p: sb * ub }, corner: { store: "corner", n: ss, u: us, p: ss * us } };
  }

  /* ---------------- questions ----------------
     Each question: { std, text (html), unit ('$', '%', 'n' or ''), ans (number, dollars when unit is '$'), tol, hint, show (worked answer), traps [{v, m}] (common mistakes), mc [options], ai (right option) } */
  const Q = {};
  const money = (std, text, cents, hint, show, traps) => ({ std, text, unit: "$", ans: cents / 100, tol: 0.005, hint, show, traps: (traps || []).map(t => ({ v: t.v / 100, m: t.m })) });
  const count = (std, text, n, word, hint, show, traps) => ({ std, text, unit: "n", word, ans: n, tol: 0.01, hint, show, traps: traps || [] });
  const pct = (std, text, p, hint, show, traps) => ({ std, text, unit: "%", ans: Math.round(p), tol: 0.55, hint, show, traps: (traps || []).map(t => ({ v: Math.round(t.v), m: t.m, tol: 0.55 })) });
  const fmtN = n => String(+n.toFixed(2));

  /* FORECAST: x.people (expected crowd), x.share (real share who want the special item), x.it */
  Q.forecast = {
    5(x) {
      const k = [2, 3, 4, 5].sort((a, b) => Math.abs(1 / a - x.share) - Math.abs(1 / b - x.share))[0];
      const P = Math.max(k * Math.ceil(40 / k), Math.round(x.people / k) * k);
      return { share: 1 / k, people: P, q: count("5.N.2", `About <b>${P} people</b> will walk by today. Usually <b>1 out of every ${k}</b> people wants ${x.it.many}. How many people will want ${x.it.many}?`, P / k, x.it.many,
        `"1 out of every ${k}" means split the crowd into groups of ${k}. Each group has one person who wants ${x.it.many}. Divide.`,
        `${P} ÷ ${k} = <b>${P / k}</b>. Plan on about ${P / k} ${x.it.many}.`, [{ v: P * k, m: `That's ${P} × ${k}. The answer should be smaller than the crowd. Divide instead.` }, { v: P - k, m: "Subtracting doesn't make equal groups. Divide the crowd into groups." }]) };
    },
    6(x) {
      const R = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [3, 10], [7, 10]].sort((a, b) => Math.abs(a[0] / a[1] - x.share) - Math.abs(b[0] / b[1] - x.share))[0];
      const [a, b] = R, P = Math.max(b * Math.ceil(40 / b), Math.round(x.people / b) * b), n = P * a / b;
      return { share: a / b, people: P, q: count("6.N.3", `About <b>${P} people</b> will walk by. The ratio of people who want ${x.it.many} to all people is <b>${a} : ${b}</b>. How many people will want ${x.it.many}?`, n, x.it.many,
        `${a} out of every ${b} people. Find how many groups of ${b} are in ${P}, then multiply by ${a}. Or build a ratio table.`,
        `${P} ÷ ${b} = ${P / b} groups. ${P / b} × ${a} = <b>${n}</b>.`, [{ v: P / b, m: `That's how many groups of ${b} there are. Each group has ${a} people who want ${x.it.many}.` }, { v: P * a, m: "Multiply by the groups, not the whole crowd." }]) };
    },
    7(x) {
      const R = [[1, 2], [2, 5], [3, 5], [3, 8], [5, 8], [1, 4], [3, 4], [7, 20], [9, 20]].sort((a, b) => Math.abs(a[0] / a[1] - x.share) - Math.abs(b[0] / b[1] - x.share))[0];
      const [a, b] = R, m = r(4, 7), s = a * m, n0 = b * m, P = Math.max(b * Math.ceil(40 / b), Math.round(x.people / b) * b), n = P * a / b;
      return { share: a / b, people: P, q: count("7.A.1", `At your last stop, <b>${s} of ${n0}</b> people who walked by wanted ${x.it.many}. About <b>${P} people</b> will walk by today. At the same rate, how many will want ${x.it.many}?`, n, x.it.many,
        `Set up a proportion: ${s}/${n0} = x/${P}. Find the unit rate or scale up.`,
        `${s}/${n0} = ${a}/${b}. ${a}/${b} × ${P} = <b>${n}</b>.`, [{ v: P - (n0 - s), m: "Subtracting doesn't keep the same rate. Use a proportion." }]) };
    },
    8(x) {
      const m = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7].sort((a, b) => Math.abs(a - x.share) - Math.abs(b - x.share))[0];
      const P = Math.max(40, Math.round(x.people / 10) * 10), b = r(2, 6), n = Math.round(m * P + b);
      return { share: (m * P + b) / P, people: P, q: count("PA.A.1", `Your sales records fit the function <b>w = ${m}p + ${b}</b>, where p is the number of people who walk by and w is the number who want ${x.it.many}. About <b>${P} people</b> will walk by today. Find w.`, n, x.it.many,
        `Put ${P} in for p: w = ${m}(${P}) + ${b}. Multiply first, then add.`,
        `w = ${m}(${P}) + ${b} = ${fmtN(m * P)} + ${b} = <b>${n}</b>.`, [{ v: m * (P + b), m: `Multiply ${m} by ${P} first, then add ${b}.` }, { v: m * P, m: `Don't forget to add ${b}.` }]) };
    }
  };

  /* SHOP: asked before the cart for grades 6 to 8 (about the special item's two deals), after the cart for grade 5 (the bill). */
  Q.shop = {
    when: g => g === 5 ? "after" : "before",
    5(x) { /* x.lines [{label, cents}] , x.total */
      const lines = x.lines.map(l => `${l.label}: ${$c(l.cents)}`).join("<br>");
      return money("5.N.3", `Add up your supply bill before you pay.<div class="bill">${lines}</div>What is the total?`, x.total,
        "Line up the decimal points. Add the cents, then the dollars. Carry when the cents go past 100.",
        `${x.lines.map(l => $c(l.cents)).join(" + ")} = <b>${$c(x.total)}</b>.`);
    },
    6(x) { /* x.it, x.d deals */
      const B = x.d.big, C = x.d.corner, best = B.u <= C.u ? B : C, other = best === B ? C : B;
      return money("6.N.3", `${x.it.e} <b>${x.it.t}</b> supplies:<br>🏬 Big Box Warehouse: <b>${B.n} servings for ${$c(B.p)}</b><br>🏪 Corner Market: <b>${C.n} servings for ${$c(C.p)}</b><br>Find the unit price (cost for one serving) at the store with the better buy.`, best.u,
        "Unit price = total price ÷ number of servings. Find it for both stores. The smaller unit price is the better buy.",
        `Big Box: ${$c(B.p)} ÷ ${B.n} = ${$c(B.u)} a serving. Corner Market: ${$c(C.p)} ÷ ${C.n} = ${$c(C.u)} a serving. The better buy is <b>${STORES.find(s => s.id === best.store).t} at ${$c(best.u)}</b>.`,
        [{ v: other.u, m: "That's the unit price at the other store. Which one is smaller?" }, { v: Math.round(100 * best.n / (best.p / 100)), m: "You divided servings by price. Divide the price by the servings to get dollars for one serving." }]);
    },
    7(x) {
      const B = x.d.big, rows = [5, 10, B.n].map(n => `<tr><td>${n}</td><td>${$c(n * B.u)}</td></tr>`).join("");
      return Object.assign(money("7.A.1", `Big Box Warehouse charges the same rate for every serving of ${x.it.many}. The table shows the cost.<table class="tb"><tr><th>Servings</th><th>Cost</th></tr>${rows}</table>What is the constant of proportionality k in c = k·s (the cost for one serving)?<br><small>Corner Market sells ${x.d.corner.n} servings for ${$c(x.d.corner.p)}. Compare before you shop.</small>`, B.u,
        "Pick any row and divide cost by servings: k = c ÷ s. Every row gives the same k.",
        `k = ${$c(10 * B.u)} ÷ 10 = <b>${$c(B.u)}</b> a serving. (Corner Market: ${$c(x.d.corner.p)} ÷ ${x.d.corner.n} = ${$c(x.d.corner.u)}, so the better buy is ${B.u <= x.d.corner.u ? "Big Box" : "Corner Market"}.)`,
        [{ v: Math.round(10000 / B.u), m: "Divide cost by servings, not servings by cost." }]), {});
    },
    8(x) {
      const B = x.d.big.u <= x.d.corner.u ? x.d.big : x.d.corner, F = x.fixed;
      if (Math.random() < 0.5) {
        const opts = [`It costs ${$c(F)} to bring the truck even if you sell nothing (permit and gas).`, `Each ${x.it.one} costs ${$c(F)} to make.`, `You make ${$c(F)} profit for each ${x.it.one}.`, `You need to sell ${F / 100} ${x.it.many}.`];
        return { std: "PA.A.2", text: `At the better store, today's cost to sell ${x.it.many} is <b>C = ${(B.u / 100).toFixed(2)}t + ${F / 100}</b>, where t is the number of ${x.it.many} and C is dollars. What does <b>${F / 100}</b> tell you?`, mc: opts, ai: 0,
          hint: "Look at the equation when t = 0. The starting value (the y-intercept) is what you pay before you sell a single one.",
          show: `When t = 0, C = ${F / 100}. The y-intercept is the fixed cost: <b>${$c(F)} for the permit and gas</b>. The slope, ${(B.u / 100).toFixed(2)}, is the cost of each ${x.it.one}.` };
      }
      const t = r(4, 9) * 10, C = B.u * t + F;
      return money("PA.A.2", `At the better store, today's cost to sell ${x.it.many} is <b>C = ${(B.u / 100).toFixed(2)}t + ${F / 100}</b>, where t is the number of ${x.it.many}. What is the cost to make and sell <b>${t}</b> ${x.it.many}?`, C,
        `Put ${t} in for t. Multiply ${(B.u / 100).toFixed(2)} × ${t} first, then add ${F / 100}.`,
        `C = ${(B.u / 100).toFixed(2)}(${t}) + ${F / 100} = ${$c(B.u * t)} + ${$c(F)} = <b>${$c(C)}</b>.`, [{ v: B.u * t, m: `Add the fixed cost of ${$c(F)} too.` }, { v: B.u * (t + F / 100), m: "Multiply first, then add." }]);
    }
  };

  /* PRICE: x.it, x.c (cost per serving, cents), x.p (your price, cents), x.fixed (cents) */
  Q.price = {
    5(x) {
      return money("5.N.3", `You charge <b>${$c(x.p)}</b> for one ${x.it.one}. One ${x.it.one} costs you <b>${$c(x.c)}</b> to make. How much profit do you make on each ${x.it.one}?`, x.p - x.c,
        "Profit = price − cost. Line up the decimal points and subtract. Borrow from the dollars if you need more cents.",
        `${$c(x.p)} − ${$c(x.c)} = <b>${$c(x.p - x.c)}</b> profit on each ${x.it.one}.`, [{ v: x.p + x.c, m: "You added. Profit is what's left after you take away the cost. Subtract." }]);
    },
    6(x) {
      const p = 100 * x.c / x.p;
      return pct("6.N.3", `You charge <b>${$c(x.p)}</b> for one ${x.it.one}. It costs you <b>${$c(x.c)}</b> to make. What percent of the price goes to paying for the food? Round to the nearest whole percent.`, p,
        "Percent = part ÷ whole × 100. The part is the cost. The whole is the price.",
        `${$c(x.c)} ÷ ${$c(x.p)} = ${(x.c / x.p).toFixed(3)}. × 100 = ${p.toFixed(1)}%, so about <b>${Math.round(p)}%</b>. The other ${100 - Math.round(p)}% is yours to pay the bills and keep as profit.`,
        [{ v: 100 * x.p / x.c, m: "You divided price by cost. The cost is the part and the price is the whole: cost ÷ price." }, { v: 100 - p, m: "That's the percent left over after the food is paid for. The question asks for the food's part." }]);
    },
    7(x) {
      const p = 100 * (x.p - x.c) / x.c;
      return pct("7.A.2", `Your cost for one ${x.it.one} is <b>${$c(x.c)}</b>, and you charge <b>${$c(x.p)}</b>. What is your percent markup? Round to the nearest whole percent.`, p,
        "Markup = price − cost. Percent markup = markup ÷ cost × 100. Always divide by the cost (the original amount).",
        `Markup = ${$c(x.p)} − ${$c(x.c)} = ${$c(x.p - x.c)}. ${$c(x.p - x.c)} ÷ ${$c(x.c)} = ${((x.p - x.c) / x.c).toFixed(3)}, so about <b>${Math.round(p)}%</b>.`,
        [{ v: 100 * (x.p - x.c) / x.p, m: "You divided by the price. Percent markup compares the markup to the cost, so divide by the cost." }, { v: 100 * x.p / x.c, m: `That's the price as a percent of the cost. Subtract 100% (the cost itself) to get the markup.` }]);
    },
    8(x) {
      const per = x.p - x.c, n = Math.ceil(x.fixed / per);
      return count("PA.A.3", `You make <b>${$c(per)}</b> on each ${x.it.one} (${$c(x.p)} − ${$c(x.c)}). Today's permit and gas cost <b>${$c(x.fixed)}</b>. Solve <b>${(per / 100).toFixed(2)}x − ${x.fixed / 100} = 0</b> to find how many ${x.it.many} you must sell to break even. Round up to a whole number.`, n, x.it.many,
        `Add ${x.fixed / 100} to both sides, then divide both sides by ${(per / 100).toFixed(2)}. You can't sell part of one, so round up.`,
        `${(per / 100).toFixed(2)}x = ${x.fixed / 100}. x = ${x.fixed / 100} ÷ ${(per / 100).toFixed(2)} = ${(x.fixed / per).toFixed(2)}. Round up: <b>${n} ${x.it.many}</b>. Every one after that is profit.`,
        [{ v: Math.floor(x.fixed / per), m: "Close! You can't sell part of one, and stopping there leaves you a little short. Round up." }, { v: Math.round(x.fixed / x.p), m: `Use the profit on each one (${$c(per)}), not the price.` }]);
    }
  };

  /* EVENT in the middle of the day. x.it (special), x.p (price, cents), x.stock (servings left, at least 4), x.o (a second item with at least 3 left, or null), x.po, x.stock2 */
  const GROUPS = ["the Marble City softball team", "a bus full of band students", "a family reunion", "the 4-H club", "a church youth group", "the robotics team"];
  Q.event = {
    5(x) {
      const q = Math.max(2, Math.min(5, x.stock)), b = x.o ? r(1, 3) : 0, tot = q * x.p + b * (x.po || 0), bill = tot <= 2000 ? 2000 : tot <= 5000 ? 5000 : 10000;
      const what = `${q} ${x.it.many} at ${$c(x.p)} each` + (b ? ` and ${b} ${b > 1 ? x.o.many : x.o.one} at ${$c(x.po)} each` : "");
      return { qty: q, qty2: b, cents: tot, who: "A family", q: money("5.N.3", `A family buys <b>${what}</b>. They pay with a <b>${$c(bill)}</b> bill. How much change do you give back?`, bill - tot,
        "First find the cost of their order (add the price once for each item). Then subtract from what they paid.",
        `Order: ${[...Array(q)].map(() => $c(x.p)).join(" + ")}${b ? " + " + [...Array(b)].map(() => $c(x.po)).join(" + ") : ""} = ${$c(tot)}. Change: ${$c(bill)} − ${$c(tot)} = <b>${$c(bill - tot)}</b>.`, [{ v: tot, m: "That's what the order costs. Now subtract it from the bill they paid with to find the change." }]) };
    },
    6(x) {
      const who = pick(GROUPS);
      const R = pick([[2, 1], [3, 2], [3, 1], [4, 3], [5, 3]]), m = x.o ? Math.min(4, Math.floor(x.stock / R[0]), Math.floor((x.stock2 || 0) / R[1])) : 0;
      if (m >= 1 && Math.random() < 0.6) {
        const tot = (R[0] + R[1]) * m;
        return { qty: R[0] * m, qty2: R[1] * m, cents: R[0] * m * x.p + R[1] * m * x.po, who, q: count("6.N.3", `${cap(who)} orders <b>${tot} items</b>: ${x.it.many} and ${x.o.many} in a <b>${R[0]} : ${R[1]}</b> ratio. How many ${x.it.many} do they want?`, R[0] * m, x.it.many,
          `The ratio ${R[0]} : ${R[1]} means every group of ${R[0] + R[1]} items has ${R[0]} ${x.it.many}. How many groups of ${R[0] + R[1]} are in ${tot}?`,
          `${tot} ÷ ${R[0] + R[1]} = ${m} groups. ${m} × ${R[0]} = <b>${R[0] * m} ${x.it.many}</b> (and ${R[1] * m} ${x.o.many}).`, [{ v: R[1] * m, m: `That's the number of ${x.o.many}. The ${x.it.many} are the first number in the ratio.` }, { v: R[0] * tot, m: "Find the number of groups first, then multiply." }]) };
      }
      const q = Math.max(4, Math.min(12, x.stock)), off = pick([10, 20, 25, 50]), tot = q * x.p, d = Math.round(tot * off / 100);
      return { qty: q, cents: tot - d, who, q: money("6.N.3", `${cap(who)} buys <b>${q} ${x.it.many}</b> for ${$c(tot)} with a coupon for <b>${off}% off</b>. How much money does the coupon take off?`, d,
        `${off}% means ${off} out of every 100. Change ${off}% to a decimal (${off / 100}) and multiply by ${$c(tot)}.`,
        `${off}% of ${$c(tot)} = ${off / 100} × ${(tot / 100).toFixed(2)} = <b>${$c(d)}</b> off. They pay ${$c(tot - d)}.`, [{ v: tot - d, m: "That's what they pay. The question asks how much the coupon takes off." }]) };
    },
    7(x) {
      const who = pick(GROUPS), q = Math.max(4, Math.min(15, x.stock)), tot = q * x.p;
      if (Math.random() < 0.6) {
        const off = pick([10, 15, 20, 25, 30]), pay = Math.round(tot * (100 - off) / 100);
        return { qty: q, cents: pay, who, q: money("7.A.2", `${cap(who)} orders <b>${q} ${x.it.many}</b> at your price of ${$c(x.p)}. You give them a <b>${off}% group discount</b>. What is their total after the discount?`, pay,
          `Find the full total first (${q} × ${$c(x.p)}). Then multiply by ${100 - off}% (what they still pay), or find ${off}% and subtract.`,
          `${q} × ${$c(x.p)} = ${$c(tot)}. ${$c(tot)} × ${(100 - off) / 100} = <b>${$c(pay)}</b> (they save ${$c(tot - pay)}).`, [{ v: tot - pay, m: "That's how much they save. Subtract it from the full total." }, { v: tot, m: "Don't forget the discount." }]) };
      }
      const tip = pick([10, 15, 18, 20]), t = Math.round(tot * tip / 100);
      return { qty: q, cents: tot + t, who, q: money("7.A.2", `${cap(who)} orders <b>${q} ${x.it.many}</b> at your price of ${$c(x.p)}. They're so happy they leave a <b>${tip}% tip</b> on top. How much is the tip?`, t,
        `Find the total first (${q} × ${$c(x.p)}). Then find ${tip}% of it: multiply by ${tip / 100}.`,
        `${q} × ${$c(x.p)} = ${$c(tot)}. ${tip}% of ${$c(tot)} = ${tip / 100} × ${(tot / 100).toFixed(2)} = <b>${$c(t)}</b>.`, [{ v: tot + t, m: "That's the total with the tip. The question asks for the tip alone." }]) };
    },
    8(x) {
      const real = x.s2 != null && x.s2 - x.s1 >= 4;
      const h = real ? 2 : r(2, 4), s1 = real ? x.s1 : r(10, 30), rate = real ? (x.s2 - x.s1) / 2 : r(8, 18), s2 = real ? x.s2 : s1 + rate * h, t1 = 1, t2 = 1 + h;
      const q = Math.max(3, Math.min(10, x.stock));
      return { qty: q, cents: q * x.p, who: "A busy afternoon", title: "📈 Afternoon sales check", q: count("PA.A.2", `${real ? "Today's" : "Last week's"} sales log: at <b>${t1}:00 PM</b> you had sold <b>${s1}</b> ${x.it.many}. At <b>${t2}:00 PM</b> you had sold <b>${s2}</b>. What is the rate of change, in ${x.it.many} per hour?`, rate, x.it.many + " per hour",
        "Rate of change = change in sold ÷ change in time = (y₂ − y₁) ÷ (x₂ − x₁).",
        `(${s2} − ${s1}) ÷ (${t2} − ${t1}) = ${s2 - s1} ÷ ${h} = <b>${rate} ${x.it.many} per hour</b>. That's the slope of your sales line. Then a busy afternoon brought ${q} more sales.`, [{ v: s2 - s1, m: `That's the change in sales. Divide by the change in time (${h} hours).` }, { v: s2 / t2, m: "Use the change in both numbers, not one point." }]) };
    }
  };

  /* BOOKS at closing. x.rev, x.sup (supplies bought today), x.fees, x.it, x.sold, x.p, x.c */
  Q.books = {
    5(x) {
      const p = x.rev - x.sup - x.fees;
      if (p >= 0) return money("5.N.3", `Closing time! You took in <b>${$c(x.rev)}</b> in sales. You spent <b>${$c(x.sup)}</b> on supplies and <b>${$c(x.fees)}</b> on the permit and gas. What is today's profit?`, p,
        "Profit = money in − money out. Subtract the supplies, then subtract the permit and gas. (Or add the two costs first, then subtract.)",
        `${$c(x.rev)} − ${$c(x.sup)} − ${$c(x.fees)} = <b>${$c(p)}</b>.`, [{ v: x.rev - x.sup, m: "Subtract the permit and gas too." }, { v: x.rev - x.fees, m: "Subtract the supplies too." }]);
      return money("5.N.3", `Closing time! You took in <b>${$c(x.rev)}</b> in sales, but you spent <b>${$c(x.sup + x.fees)}</b> on supplies, the permit and gas. How much more did you spend than you took in?`, -p,
        "Subtract the smaller amount from the bigger amount. Line up the decimal points.",
        `${$c(x.sup + x.fees)} − ${$c(x.rev)} = <b>${$c(-p)}</b>. You spent that much more than you took in today.`);
    },
    6(x) {
      return money("6.N.4", `You sold <b>${x.sold} ${x.it.many}</b> at <b>${$c(x.p)}</b> each. How much money did ${x.it.many} bring in today?`, x.sold * x.p,
        `Multiply ${x.sold} × ${(x.p / 100).toFixed(2)}. Multiply like whole numbers, then put the decimal point back: two decimal places.`,
        `${x.sold} × ${$c(x.p)} = <b>${$c(x.sold * x.p)}</b>.`, [{ v: x.sold * x.p / 10, m: "Check the decimal point. There should be two places after it." }, { v: x.sold * x.p * 10, m: "Check the decimal point. There should be two places after it." }]);
    },
    7(x) {
      const p = x.rev - x.sup - x.fees;
      return money("7.N.2", `Closing time! Sales: <b>+${$c(x.rev)}</b>. Supplies: <b>−${$c(x.sup)}</b>. Permit and gas: <b>−${$c(x.fees)}</b>. Add the three to find today's profit. Write a loss as a negative number.`, p,
        "Add the positive sales and the two negative costs. If the costs are bigger than the sales, the answer is negative.",
        `${(x.rev / 100).toFixed(2)} + (−${(x.sup / 100).toFixed(2)}) + (−${(x.fees / 100).toFixed(2)}) = <b>${$c(p)}</b>${p < 0 ? ", a loss" : ""}.`,
        p < 0 ? [{ v: -p, m: "You spent more than you took in, so it's a loss. Write it as a negative number." }] : [{ v: x.rev - x.sup, m: "Add the permit and gas cost (a negative) too." }]);
    },
    8(x) {
      const per = x.p - x.c, P = per * x.sold - x.fees;
      return money("PA.A.2", `For ${x.it.many} today, profit is <b>P = ${(per / 100).toFixed(2)}x − ${x.fees / 100}</b>, where x is the number sold (price ${$c(x.p)} minus cost ${$c(x.c)}, minus permit and gas). You sold <b>${x.sold}</b>. What was the profit from ${x.it.many}? Write a loss as a negative number.`, P,
        `Put ${x.sold} in for x. Multiply first, then subtract ${x.fees / 100}.`,
        `P = ${(per / 100).toFixed(2)}(${x.sold}) − ${x.fees / 100} = ${$c(per * x.sold)} − ${$c(x.fees)} = <b>${$c(P)}</b>. The slope ${(per / 100).toFixed(2)} is the extra profit from each one you sell.`, [{ v: per * x.sold, m: `Subtract the ${$c(x.fees)} for the permit and gas.` }]);
    }
  };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  window.FTT = { PLACES, WEATHER, SEASON, ITEMS, UPGRADES, STORES, STD, LEVELS, Q, deals, r, pick, $c, gcd };
})();

/* My Progress → 🧭 Collections: the hub (Deep Time path + open collections), each collection's own display,
   the daily expedition (5 questions) and packs. The server (version 30) checks unlocks, coins and limits and picks every item.
   Catalogs and pictures: /shared/collections.js (MW_COL). The aquarium itself stays in index.html. */
(function () {
  var C = null, ST = { view: null, data: null, off: false, wing: {}, quiz: null, busy: false, loading: false, fish: null };
  var DOM = { ice: ["LS", "ESS"], dino: ["LS", "ESS"], seas: ["LS", "ESS"], cambrian: ["LS", "ESS"], elements: ["PS"], space: ["ESS"], gems: ["ESS", "PS"] };
  var PACK = { ice: ["🦴", "Fossil dig"], dino: ["🦴", "Fossil dig"], seas: ["🦴", "Fossil dig"], cambrian: ["🪨", "Shale split"], elements: ["🧪", "Element sample"], space: ["🔭", "Telescope night"], gems: ["🪨", "Geode"] };
  var EXP = { ice: "Ice Age dig", dino: "Dinosaur dig", seas: "Ancient sea dive", cambrian: "Burgess Shale dig", elements: "Lab challenge", space: "Star watch", gems: "Geode hunt" };
  var NOUN = { ice: "animals", dino: "creatures", seas: "creatures", cambrian: "creatures", elements: "elements", space: "objects", gems: "minerals and gems" };
  var CSS = ".colbar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 14px}.colbar button{min-height:38px;padding:4px 12px;font-size:14px}.colbar button.on{background:var(--acc);border-color:var(--acc);color:light-dark(#fff,#08191c)}" +
    ".dtpath{position:relative;display:grid;gap:12px;padding-left:28px}.dtpath:before{content:'';position:absolute;left:10px;top:8px;bottom:8px;width:4px;border-radius:4px;background:linear-gradient(#4cc1cf,#c98a4b,#2a7fb0,#7a5a3a)}" +
    ".dtstop{position:relative;display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;border:2px solid var(--line);border-radius:16px;padding:10px 14px;background:var(--card)}" +
    ".dtstop:before{content:'';position:absolute;left:-24px;top:50%;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:var(--acc);border:3px solid var(--card)}" +
    ".dtstop.lock{opacity:.75}.dtstop.lock:before{background:#94a3b8}.dtstop .ic{font-size:44px;line-height:1;text-align:center}.dtstop h3{margin:0;font-size:19px}.dtstop .w{font-size:13px;color:var(--mut)}" +
    "@media(max-width:520px){.dtstop{grid-template-columns:44px 1fr;gap:8px 10px}.dtstop .ic{font-size:32px}.dtstop>:last-child{grid-column:1/-1}}" +
    ".pbar{height:10px;border-radius:9px;background:var(--soft);overflow:hidden;margin:6px 0 2px}.pbar i{display:block;height:100%;background:var(--acc);border-radius:9px}" +
    ".opcols{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.opcol{border:2px solid var(--line);border-radius:16px;padding:12px;background:var(--card);text-align:center}.opcol .ic{font-size:44px;line-height:1.1}" +
    ".scene{position:relative;height:300px;border-radius:18px;overflow:hidden;border:5px solid #3b2f22;box-shadow:inset 0 0 30px #0005}.scene .lake{position:absolute;right:-4%;bottom:-6%;width:44%;height:34%;border-radius:50%;background:radial-gradient(#5fb0d8,#2b7aa8)}" +
    ".scene .it{position:absolute;transform:translate(-50%,-50%);cursor:pointer;background:none;border:0;padding:0;min-height:0;filter:drop-shadow(0 2px 2px #0006)}.scene .it.bob{animation:cbob 4s ease-in-out infinite}" +
    "@keyframes cbob{50%{transform:translate(-50%,-62%)}}.scene .empty{position:absolute;inset:40% 0 auto;text-align:center;color:#fff;font-weight:700;text-shadow:0 1px 3px #000;padding:0 14px}" +
    ".scene.space{background:radial-gradient(ellipse at 30% 20%,#2b2f6b,#0b0d24 60%,#03040c)}.scene.space .star{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;opacity:.8}" +
    ".scene.case{background:linear-gradient(#5a3d24,#3b2716);height:auto;padding:14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px}" +
    ".scene.case .slot{aspect-ratio:1;border-radius:10px;background:radial-gradient(#2a1d12,#1a120b);border:2px solid #7a5a3a;display:grid;place-items:center;cursor:pointer;padding:0;min-height:0}" +
    ".scene.case .slot.no{opacity:.35;cursor:default}.cguide{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}" +
    ".cguide button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border:2px solid var(--qc);border-radius:12px;background:var(--card);font-size:12px;line-height:1.2;min-height:0}" +
    ".cguide button.no{border-style:dashed;cursor:default}.cguide button.no .cp{filter:brightness(0) opacity(.22)}.cguide button.new{outline:3px dashed #f2b632;outline-offset:2px}.cguide .qn{color:var(--qc);font-weight:800;font-size:10px;text-transform:uppercase}" +
    ".cp{height:62px;display:grid;place-items:center}.ptab{overflow-x:auto}.ptab .grid{display:grid;grid-template-columns:repeat(18,minmax(34px,1fr));gap:3px;min-width:680px}" +
    ".ptab .el{all:unset;box-sizing:border-box;aspect-ratio:1;border-radius:5px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 13px Lexend,sans-serif;line-height:1.05;cursor:pointer;color:#1b1b1b;border:2px solid #0003}" +
    ".ptab .el small{font-size:8px}.ptab .el.no{background:transparent!important;border:1.5px dashed #94a3b8;color:#94a3b8;cursor:default}.ptab .el.new{outline:3px dashed #f2b632}.ptab .gap{grid-column:1/-1;height:8px}" +
    ".plegend{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;font-size:12px}.plegend span{padding:2px 8px;border-radius:99px;color:#1b1b1b}" +
    ".wtabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.wtabs button{min-height:36px;padding:4px 12px;font-size:14px}.wtabs button.on{background:var(--acc);border-color:var(--acc);color:light-dark(#fff,#08191c)}" +
    ".geo{display:block;margin:0 auto}.colq button[data-c]{text-align:left;justify-content:flex-start}";
  try { var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); } catch (e) {}

  var M = function () { return window.MW_COL; };
  var esc = function (s) { return C ? C.esc(s) : String(s); };
  var $ = function (id) { return document.getElementById(id); };
  function out() { return $("out"); }
  function D() { return C.D(); }
  function cnt(c) { return ST.data && ST.data.finds && ST.data.finds[c] ? ST.data.finds[c].length : 0; }
  function tot(c) { return c === "aq" ? 45 : M().COL[c].items.length; }
  function owned(c) { return ST.data && ST.data.finds && ST.data.finds[c] ? ST.data.finds[c] : []; }
  function newKey() { return "mwColNew|" + D().s.name.toLowerCase() + "|" + D().s.hour; }
  function getNew() { try { return localStorage.getItem(newKey()) || ""; } catch (e) { return ""; } }
  function setNew(v) { try { if (v) localStorage.setItem(newKey(), v); else localStorage.removeItem(newKey()); } catch (e) {} }

  async function load(force) {
    if (ST.data && !force) return;
    ST.loading = true;
    var r = null; try { r = await C.post(Object.assign({ action: "colGet" }, C.sWho())); } catch (e) {}
    ST.loading = false;
    if (r && r.ok) { ST.data = r; ST.off = false; if (r.coins != null && D().np) { D().np.coins = r.coins; C.header(); } return; }
    ST.off = true; ST.data = null;
    if (ST.fish == null) { try { var f = await C.post({ action: "fishGet", name: D().s.name, hour: D().s.hour }); if (f && f.ok) { var k = {}; f.catches.forEach(function (x) { k[x.fish] = 1; }); ST.fish = Object.keys(k).length; } } catch (e) {} }
  }
  function fishHave() { return ST.data ? ST.data.fish : ST.fish == null ? 0 : ST.fish; }
  function unlockPct() { return ST.data ? ST.data.set.unlock : 75; }
  function needFor(c) { return ST.data && ST.data.need[c] ? ST.data.need[c] : Math.ceil(tot(prevOf(c)) * unlockPct() / 100); }
  function prevOf(c) { var ch = M().CHAIN; return ch[ch.indexOf(c) - 1]; }
  function isOpen(c) { return ST.data ? !!ST.data.open[c] : false; }

  function bar(cur) {
    var M_ = M(), chips = [["", "🧭 All"], ["aq", "🐠 Aquarium"]].concat(M_.CHAIN.slice(1).concat(M_.OPEN).map(function (c) { return [c, M_.COL[c].icon + " " + M_.COL[c].short]; }));
    return '<div class="colbar" role="navigation" aria-label="Collections">' + chips.map(function (x) { return '<button data-colgo="' + x[0] + '" class="' + ((cur || "") === x[0] ? "on" : "") + '">' + x[1] + "</button>"; }).join("") + "</div>";
  }
  function go(v) { ST.view = v || null; ST.quiz = null; window.scrollTo(0, 0); draw(); }

  /* ---------- the hub ---------- */
  async function hub() {
    var O = out(); O.innerHTML = '<p class="mut">Loading your collections…</p>';
    await load(); if (ST.view) return;
    var M_ = M(), d = ST.data, eras = { aq: "Today", ice: "66 million years ago", dino: "252 million years ago", seas: "419 million years ago", cambrian: "539 million years ago" };
    var stop = function (c) {
      var n = c === "aq" ? fishHave() : cnt(c), t = tot(c), pct = Math.round(100 * n / t), open = c === "aq" || isOpen(c), Cc = M_.COL[c];
      var name = c === "aq" ? "Aquarium" : Cc.name, ic = c === "aq" ? "🐠" : Cc.icon, w = c === "aq" ? "Today's oceans · Daily Dive, loot boxes and your tank" : Cc.when;
      var lockTxt = "";
      if (!open) { var p = prevOf(c), pn = p === "aq" ? "fish kinds in the Aquarium" : NOUN[p] + " in " + M_.COL[p].name, have = p === "aq" ? fishHave() : cnt(p);
        lockTxt = ST.off ? "Opens after Mr. Walker's next server update." : "🔒 Collect " + needFor(c) + " of the " + tot(p) + " " + pn + " to open it. You have " + have + "."; }
      return '<div class="dtstop' + (open ? "" : " lock") + '"><div class="ic" aria-hidden="true">' + (open ? ic : "🔒") + '</div><div><div class="w">' + eras[c] + '</div><h3>' + name + '</h3><div class="w">' + esc(w) + "</div>" +
        '<div class="pbar" role="progressbar" aria-label="' + name + ' progress" aria-valuenow="' + n + '" aria-valuemin="0" aria-valuemax="' + t + '"><i style="width:' + pct + '%"></i></div><div class="w"><b>' + n + " of " + t + "</b> collected" + (lockTxt ? " · " + lockTxt : "") + "</div></div>" +
        '<div><button class="' + (open ? "pri" : "") + '" data-colgo="' + c + '">' + (open ? "Open" : "Peek") + "</button></div></div>";
    };
    var opc = function (c) { var Cc = M_.COL[c], n = cnt(c), t = tot(c);
      return '<div class="opcol"><div class="ic" aria-hidden="true">' + Cc.icon + '</div><h3 style="margin:2px 0">' + Cc.name + '</h3><p class="mut" style="margin:0 0 4px;font-size:13px">' + esc(Cc.blurb) + "</p>" +
        '<div class="pbar"><i style="width:' + Math.round(100 * n / t) + '%"></i></div><p style="margin:0 0 8px;font-size:13px"><b>' + n + " of " + t + '</b> collected</p><button class="pri" data-colgo="' + c + '">Open</button></div>'; };
    var left = d ? Math.max(0, d.set.dayMax - d.exToday) : 0;
    O.innerHTML = bar("") + '<div class="ccBox"></div><section class="card"><h2>🧭 Collections</h2><p style="margin:0 0 6px">Collect real creatures from Earth&#39;s past, every element, objects in space, and rare gems. Each collection has its own display.</p>' +
      '<ul style="margin:0;padding-left:22px"><li>🧭 <b>Daily expedition:</b> answer 5 science questions in a collection. 3 or more right finds something new. The more you get right, the better your odds of a rare find.' + (d ? " You can do " + d.set.dayMax + " expeditions a day (<b>" + left + "</b> left today)." : "") + "</li>" +
      '<li>🪙 <b>Packs:</b> spend Lab Coins on a fossil dig, a geode, a telescope night and more.</li><li>⏳ <b>Deep Time:</b> collect ' + unlockPct() + "% of one stop to travel further back in time.</li></ul>" +
      (ST.off ? '<p class="mut" style="margin:10px 0 0">Coming soon: expeditions and packs start after Mr. Walker finishes a quick server update. You can look around now. The Aquarium and Daily Dive work like always.</p>' : d && !d.set.on ? '<p class="mut" style="margin:10px 0 0">Mr. Walker has collections turned off right now. The Aquarium still works.</p>' : "") + "</section>" +
      '<section class="card"><h2>⏳ Deep Time</h2><p class="mut" style="margin:0 0 12px">Start with today&#39;s oceans and travel back over 500 million years.</p><div class="dtpath">' + M_.CHAIN.map(stop).join("") + "</div></section>" +
      '<section class="card"><h2>🔓 Open to everyone</h2><div class="opcols">' + M_.OPEN.map(opc).join("") + "</div></section>";
    C.ccFill && C.ccFill();
  }

  /* ---------- one collection ---------- */
  function rarityChips(c) { var M_ = M(), Cc = M_.COL[c], own = owned(c);
    return '<div class="dex">' + M_.ORDER.map(function (q) { var n = own.filter(function (id) { return id.indexOf(q + "-") === 0; }).length; return '<span style="--qc:' + M_.R[q].c + '">' + M_.R[q].n + " " + n + "/" + Cc.N[q] + "</span>"; }).join("") + "</div>"; }
  function expCard(c) {
    var d = ST.data, nm = EXP[c];
    if (ST.off) return '<section class="card"><h2>🧭 ' + nm + '</h2><p class="mut" style="margin:0">Coming soon: answer 5 science questions a day to find new items. Mr. Walker needs to finish a quick server update first.</p></section>';
    if (!d.set.on) return '<section class="card"><h2>🧭 ' + nm + '</h2><p class="mut" style="margin:0">Mr. Walker has collections turned off right now.</p></section>';
    if (!isOpen(c)) return "";
    var ex = d.ex[c];
    if (ex) { var it = ex.item && M().item(c, ex.item), m = /ex:(\d+)\/(\d+)/.exec(ex.how) || [0, "?", "?"];
      return '<section class="card"><h2>✅ Today&#39;s ' + nm + ' is done</h2><p style="margin:0">You got <b>' + m[1] + " of " + m[2] + "</b> right" + (it ? " and found the <b>" + esc(it.name) + "</b> (" + it.qn + ")" : Number(m[1]) >= 3 ? "" : ". Get 3 or more right next time to find something") + ". Come back tomorrow for a new one.</p></section>"; }
    var left = Math.max(0, d.set.dayMax - d.exToday), saved = qLoad(c);
    return '<section class="card" style="border:3px solid var(--acc)"><h2>🧭 ' + nm + '</h2><p style="margin:0 0 8px">Answer 5 science questions. <b>3 or more right</b> finds something new for this collection. All 5 right gives the best odds of a rare find.</p>' +
      (left || saved ? '<button class="pri" id="colGo" style="font-size:18px;padding:12px 24px">' + (saved ? "▶ Finish today&#39;s " + nm : (c === "gems" ? "⛏️ " : "🧭 ") + "Start") + "</button>" : '<p class="mut" style="margin:0">That&#39;s all ' + d.set.dayMax + " expeditions for today. Come back tomorrow.</p>") +
      ' <span class="mut" id="colMsg" aria-live="polite"></span></section>';
  }
  function packCard(c) {
    if (ST.off || !ST.data.set.on || !isOpen(c)) return "";
    var d = ST.data, P = PACK[c], price = d.set.price, left = Math.max(0, d.set.packDay - d.packs), done = cnt(c) >= tot(c), coins = d.coins;
    var can = !done && left > 0 && coins >= price;
    return '<section class="card"><h2>' + P[0] + " " + P[1] + '</h2><p style="margin:0 0 8px">Spend 🪙 <b>' + price + "</b> Lab Coins for one new " + (c === "elements" ? "element" : c === "gems" ? "mineral or gem (crack it open!)" : c === "space" ? "object in space" : "fossil find") +
      ". You never get one you already have. You can buy " + d.set.packDay + " pack" + (d.set.packDay === 1 ? "" : "s") + " a day in all (<b>" + left + "</b> left today).</p>" +
      '<details style="margin:0 0 10px"><summary>See the odds</summary><ul class="lbk" style="margin:6px 0 0">' + oddsList(0.3) + "</ul></details>" +
      '<p style="margin:0 0 8px"><b>🪙 ' + Number(coins).toLocaleString() + ' Lab Coins</b></p><button class="pri" id="colBuy" ' + (can ? "" : "disabled") + ">" + (done ? "Collection complete!" : left <= 0 ? "Come back tomorrow" : coins < price ? "Need 🪙 " + (price - coins) + " more" : "Buy for 🪙 " + price) + '</button> <span class="mut" id="buyMsg" aria-live="polite"></span></section>';
  }
  function oddsList(luck) { var M_ = M(), o = (ST.data && ST.data.odds) || [["common", 40], ["uncommon", 28], ["rare", 17], ["epic", 9], ["legendary", 4.5], ["mythic", 1.5]];
    var w = o.map(function (x, i) { return [x[0], i === 0 ? x[1] * (1 - 0.5 * luck) : i === 1 ? x[1] : x[1] * (1 + 0.8 * luck)]; }), t = w.reduce(function (s, x) { return s + x[1]; }, 0);
    return w.slice().reverse().map(function (x) { return '<li><span style="color:' + M_.R[x[0]].c + ';font-weight:700">' + M_.R[x[0]].n + "</span> <b>" + (Math.round(1000 * x[1] / t) / 10) + "%</b></li>"; }).join(""); }

  function guideBtn(it, got, isNew) {
    var M_ = M();
    return '<button data-it="' + it.id + '" class="' + (got ? "" : "no") + (isNew ? " new" : "") + '" style="--qc:' + it.qc + '" ' + (got ? "" : 'aria-disabled="true"') + '><span class="cp" aria-hidden="true">' + M_.pic(it, 60) + "</span><b>" + (got ? esc(it.name) : "???") + '</b><span class="qn">' + it.qn + "</span></button>";
  }
  function parkView(c) {
    var M_ = M(), Cc = M_.COL[c], own = owned(c), nw = getNew(), wing = ST.wing[c] || Cc.wings[0].id, W = Cc.wings.find(function (w) { return w.id === wing; }) || Cc.wings[0];
    var items = Cc.items.filter(function (i) { return i.wing === W.id; }), got = items.filter(function (i) { return own.indexOf(i.id) >= 0; });
    var sea = c === "cambrian" || W.id === "dev" ? true : false, r = C.seeded(c + W.id), lake = !sea && got.some(function (i) { return i.hab === "w"; });
    var place = got.map(function (it, k) {
      var x = 6 + r() * 86, y, big = it.q === "legendary" || it.q === "mythic" ? 70 : it.q === "epic" ? 60 : 50, bob = false;
      if (it.hab === "a") { y = 10 + r() * 24; bob = true; } else if (it.hab === "w") { if (sea || W.id === "car") { y = sea ? 18 + r() * 52 : 64 + r() * 20; if (!sea) x = 70 + r() * 24; bob = true; } else { x = 66 + r() * 28; y = 78 + r() * 12; bob = true; } }
      else { y = sea ? 80 + r() * 10 : 62 + r() * 24; if (lake) x = 4 + r() * 54; }
      return '<button class="it' + (bob ? " bob" : "") + '" data-it="' + it.id + '" style="left:' + x + "%;top:" + y + "%;animation-delay:-" + (k % 4) + 's" title="' + esc(it.name) + '">' + M_.pic(it, big) + "</button>";
    }).join("");
    return '<div class="wtabs" role="tablist">' + Cc.wings.map(function (w) { var n = Cc.items.filter(function (i) { return i.wing === w.id && own.indexOf(i.id) >= 0; }).length, t = Cc.items.filter(function (i) { return i.wing === w.id; }).length;
        return '<button data-wing="' + w.id + '" class="' + (w.id === W.id ? "on" : "") + '">' + w.name + " (" + n + "/" + t + ")</button>"; }).join("") + "</div>" +
      '<p class="mut" style="margin:0 0 8px"><b>' + W.name + ":</b> " + esc(W.when) + "</p>" +
      '<div class="scene" style="background:' + W.bg + '">' + (lake ? '<div class="lake"></div>' : "") + place + (got.length ? "" : '<p class="empty">No ' + NOUN[c] + " here yet. Do an expedition or buy a pack to find some.</p>") + "</div>" +
      '<h3 style="margin:16px 0 8px">📖 Field guide: ' + W.name + " (" + got.length + " of " + items.length + ")</h3>" +
      '<div class="cguide">' + items.map(function (it) { return guideBtn(it, own.indexOf(it.id) >= 0, nw === c + ":" + it.id); }).join("") + "</div>";
  }
  function tableView() {
    var M_ = M(), Cc = M_.COL.elements, own = owned("elements"), nw = getNew(), cells = [];
    Cc.items.forEach(function (it) {
      var got = own.indexOf(it.id) >= 0;
      cells.push('<button class="el' + (got ? "" : " no") + (nw === "elements:" + it.id ? " new" : "") + '" data-it="' + it.id + '" style="background:' + M_.CAT[it.cat][1] + ";grid-row:" + it.row + ";grid-column:" + it.colm + '" title="' + (got ? esc(it.name) : "Element " + it.z + " (not found yet)") + '"><small>' + it.z + "</small>" + it.sym + "</button>");
    });
    cells.push('<span class="mut" style="grid-row:6;grid-column:3;font-size:9px;display:grid;place-items:center">57–71</span><span class="mut" style="grid-row:7;grid-column:3;font-size:9px;display:grid;place-items:center">89–103</span><span style="grid-row:8;grid-column:1;height:8px"></span>');
    var legend = Object.keys(M_.CAT).map(function (k) { return '<span style="background:' + M_.CAT[k][1] + '">' + M_.CAT[k][0] + "</span>"; }).join("");
    return '<div class="ptab"><div class="grid">' + cells.join("") + '</div></div><div class="plegend">' + legend + "</div>" +
      '<h3 style="margin:16px 0 8px">📖 Element cards (' + own.length + " of 118)</h3><div class=\"cguide\">" + Cc.items.filter(function (it) { return own.indexOf(it.id) >= 0; }).map(function (it) { return guideBtn(it, true, nw === "elements:" + it.id); }).join("") +
      (own.length ? "" : '<p class="mut">No elements yet. Do the lab challenge or buy an element sample.</p>') + "</div>";
  }
  function spaceView() {
    var M_ = M(), Cc = M_.COL.space, own = owned("space"), nw = getNew(), r = C.seeded("stars"), stars = "", k;
    for (k = 0; k < 70; k++) stars += '<span class="star" style="left:' + (r() * 100) + "%;top:" + (r() * 100) + "%;opacity:" + (0.3 + r() * 0.7) + '"></span>';
    var got = Cc.items.filter(function (it) { return own.indexOf(it.id) >= 0; }), r2 = C.seeded("sky");
    var place = got.map(function (it) { var big = it.grp === "ds" || it.q === "legendary" || it.q === "mythic" ? 72 : it.grp === "ss" && it.name !== "Sun" ? 54 : 50;
      return '<button class="it" data-it="' + it.id + '" style="left:' + (6 + r2() * 88) + "%;top:" + (10 + r2() * 80) + '%" title="' + esc(it.name) + '">' + M_.pic(it, big) + "</button>"; }).join("");
    return '<div class="scene space">' + stars + place + (got.length ? "" : '<p class="empty">Your sky is empty. Do a star watch or buy a telescope night.</p>') + "</div>" +
      Object.keys(Cc.groups).map(function (g) { var list = Cc.items.filter(function (it) { return it.grp === g; }), n = list.filter(function (it) { return own.indexOf(it.id) >= 0; }).length;
        return '<h3 style="margin:16px 0 8px">' + Cc.groups[g] + " (" + n + " of " + list.length + ')</h3><div class="cguide">' + list.map(function (it) { return guideBtn(it, own.indexOf(it.id) >= 0, nw === "space:" + it.id); }).join("") + "</div>"; }).join("");
  }
  function gemView() {
    var M_ = M(), Cc = M_.COL.gems, own = owned("gems"), nw = getNew();
    return '<p class="mut" style="margin:0 0 8px">Your display case. Every mineral and gem you crack out of a geode goes on a shelf.</p><div class="scene case">' +
      Cc.items.map(function (it) { var got = own.indexOf(it.id) >= 0; return got ? '<button class="slot" data-it="' + it.id + '" title="' + esc(it.name) + '" style="box-shadow:0 0 10px ' + it.qc + '">' + M_.gemSvg(it, 54) + "</button>" : '<span class="slot no" aria-hidden="true"></span>'; }).join("") + "</div>" +
      '<h3 style="margin:16px 0 8px">📖 Field guide (' + own.length + " of " + Cc.items.length + ')</h3><div class="cguide">' + Cc.items.map(function (it) { return guideBtn(it, own.indexOf(it.id) >= 0, nw === "gems:" + it.id); }).join("") + "</div>";
  }
  async function colView(c) {
    var O = out(), M_ = M(), Cc = M_.COL[c];
    if (!ST.data && !ST.off) { O.innerHTML = '<p class="mut">Loading…</p>'; await load(); if (ST.view !== c) return; }
    if (ST.quiz && ST.quiz.col === c) { quiz(); return; }
    var open = isOpen(c), n = cnt(c), t = tot(c), lockMsg = "";
    if (!open && Cc.chain) { var p = prevOf(c), have = p === "aq" ? fishHave() : cnt(p);
      lockMsg = '<p style="margin:8px 0 0;font-weight:600">🔒 ' + (ST.off ? "Opens after Mr. Walker's next server update." : "Locked. Collect " + needFor(c) + " of the " + tot(p) + " " + (p === "aq" ? "fish kinds in the Aquarium" : NOUN[p] + " in " + M_.COL[p].name) + " to travel here. You have " + have + ".") + " You can look at the field guide now.</p>"; }
    var disp = Cc.kind === "park" ? parkView(c) : c === "elements" ? tableView() : c === "space" ? spaceView() : gemView();
    O.innerHTML = bar(c) + '<section class="card"><h2>' + Cc.icon + " " + Cc.name + '</h2><p class="mut" style="margin:0 0 6px">' + esc(Cc.when) + " · " + esc(Cc.blurb) + "</p>" +
      '<div class="pbar"><i style="width:' + Math.round(100 * n / t) + '%"></i></div><p style="margin:0 0 8px"><b>' + n + " of " + t + "</b> collected" + (Cc.chain && Cc.chain < 4 && open ? " · collect " + Math.ceil(t * unlockPct() / 100) + " to open " + M_.COL[M_.CHAIN[Cc.chain + 1]].name : "") + "</p>" + rarityChips(c) + lockMsg + "</section>" +
      expCard(c) + packCard(c) + '<section class="card" id="colDisp"><h2>' + (c === "gems" ? "💎 Display case" : c === "elements" ? "⚛️ My periodic table" : c === "space" ? "🌌 My sky" : "🏞️ The park") + "</h2>" + disp + "</section>";
    if ($("colGo")) $("colGo").onclick = function () { qStart(c); };
    if ($("colBuy")) $("colBuy").onclick = function () { buy(c); };
    O.querySelectorAll("[data-wing]").forEach(function (b) { b.onclick = function () { ST.wing[c] = b.dataset.wing; colView(c).then(function () { var x = $("colDisp"); if (x) x.scrollIntoView({ block: "start" }); }); }; });
  }

  /* ---------- item details ---------- */
  function showItem(c, id) {
    var M_ = M(), it = M_.item(c, id); if (!it || owned(c).indexOf(id) < 0) return;
    var Cc = M_.COL[c], where = Cc.kind === "park" ? (Cc.wings.find(function (w) { return w.id === it.wing; }) || {}) : null;
    var sub = c === "elements" ? "Element " + it.z + " · " + M_.CAT[it.cat][0] + " · " + it.state + " at room temperature" : c === "gems" ? (it.hard ? "Hardness " + it.hard + " on the Mohs scale (1 is softest, 10 is hardest)" : "A meteorite") :
      c === "space" ? Cc.groups[it.grp] : it.note ? it.note : where.name + ", " + where.when;
    popup('<div style="display:flex;justify-content:center;margin-bottom:6px">' + M_.pic(it, 130) + '</div><h2 style="margin:0">' + esc(it.name) + '</h2><p style="margin:2px 0;color:' + it.qc + ';font-weight:800;text-transform:uppercase;font-size:13px">' + it.qn + "</p>" +
      '<p class="mut" style="margin:0 0 8px">' + esc(sub) + '</p><p style="margin:0;text-align:left">' + esc(it.fact) + '</p><button class="pri" data-close style="margin-top:14px">Close</button>', false);
  }
  function popup(html, shakeIcon, onDone) {
    var ov = document.createElement("div"); ov.className = "lbov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="lbpop">' + (shakeIcon ? '<div class="lbshake" aria-hidden="true">' + shakeIcon + '</div><div class="lbwin" hidden>' + html + "</div>" : '<div class="lbwin">' + html + "</div>") + "</div>";
    document.body.appendChild(ov);
    var close = function () { ov.remove(); if (onDone) onDone(); };
    var show = function () { var s = ov.querySelector(".lbshake"); if (s) s.hidden = true; ov.querySelector(".lbwin").hidden = false; var b = ov.querySelector("[data-close]"); if (b) b.focus(); };
    if (shakeIcon) { var t = setTimeout(show, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1400); ov.querySelector(".lbshake").onclick = function () { clearTimeout(t); show(); }; } else show();
    ov.addEventListener("click", function (e) { if (e.target.closest("[data-close]") || e.target === ov && !ov.querySelector(".lbwin").hidden) close(); });
    ov.addEventListener("keydown", function (e) { if (e.key === "Escape" && !ov.querySelector(".lbwin").hidden) close(); });
  }
  function geodeSvg(cracks, open) {
    var c = "", P = ["M60 20 L54 40 L62 52", "M30 60 L48 58 L52 72", "M92 46 L74 52 L72 66", "M44 30 L52 44", "M80 80 L68 70 L60 78"];
    for (var i = 0; i < Math.min(cracks, 5); i++) c += '<path d="' + P[i] + '" stroke="#2a2a2a" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return '<svg class="geo" viewBox="0 0 120 110" width="120" height="110" aria-hidden="true"><path d="M20 62 C14 34 40 14 64 16 C92 18 108 40 104 64 C100 88 78 100 58 98 C34 98 24 84 20 62Z" fill="#8a7d6b" stroke="#5a5040" stroke-width="3"/>' +
      '<path d="M30 50 C40 46 44 56 54 50 M70 84 C76 80 84 84 90 78" stroke="#a89a85" stroke-width="3" fill="none"/>' + c + "</svg>";
  }
  function reveal(c, r, how) {
    var M_ = M(), it = r.item && M_.item(c, r.item);
    var icon = c === "gems" ? geodeSvg(5) : c === "space" ? "🔭" : c === "elements" ? "🧪" : "🦴";
    var body = it ? '<h2 style="margin:0 0 10px">🎉 You found…</h2><div style="display:flex;justify-content:center">' + M_.card(c, it.id, { fact: true, size: 90 }) + "</div>" + (c === "gems" ? '<p class="mut" style="margin:10px 0 0">It&#39;s on a shelf in your display case.</p>' : '<p class="mut" style="margin:10px 0 0">It&#39;s in your ' + M_.COL[c].name + " now.</p>")
      : r.back ? '<h2 style="margin:0 0 10px">🏆 Collection complete!</h2><p>You already have everything here, so you got 🪙 ' + r.back + " Lab Coins instead.</p>"
      : '<h2 style="margin:0 0 10px">' + r.right + " of " + r.total + ' right</h2><p>Get 3 or more right to find something. Try again tomorrow!</p>';
    if (it) setNew(c + ":" + it.id);
    popup(body + '<button class="pri" data-close style="margin-top:14px">Awesome!</button>', it || r.back ? icon : "", function () { go(c); });
    if (r.np && D().np) { D().np = r.np; C.header(); }
  }

  /* ---------- daily expedition: 5 questions ---------- */
  function qKey(c) { return "mwCol|" + D().s.name.toLowerCase() + "|" + D().s.hour + "|" + c; }
  function qLoad(c) { try { var x = JSON.parse(localStorage.getItem(qKey(c)) || "null"); return x && ST.data && x.date === ST.data.today && x.qs && x.qs.length ? x : null; } catch (e) { return null; } }
  function qSave() { try { localStorage.setItem(qKey(ST.quiz.col), JSON.stringify(ST.quiz)); } catch (e) {} }
  async function qStart(c) {
    var saved = qLoad(c); if (saved) { ST.quiz = saved; quiz(); return; }
    var g = String(D().s.grade || ""); if (!/^[5-8]$/.test(g)) { $("colMsg").textContent = "Sign in again with your grade (Not you? at the top) to start."; return; }
    $("colGo").disabled = true; $("colMsg").textContent = "Getting your questions…";
    var pool = await C.divePool(g), doms = DOM[c] || [];
    var dom = pool.filter(function (q) { return q.std.some(function (s) { var m = /\.(ESS|LS|PS|ETS)/.exec(s); return m && doms.indexOf(m[1]) >= 0; }); });
    var use = dom.length >= 12 ? dom : pool;
    if (use.length < 5) { $("colMsg").textContent = "Couldn't load the questions. Try again in a minute."; $("colGo").disabled = false; return; }
    var r = C.seeded(ST.data.today + "|" + c + "|" + D().s.name.toLowerCase() + "|" + D().s.hour), pick = C.sshuf(use, r).slice(0, 5);
    ST.quiz = { col: c, date: ST.data.today, i: 0, picks: [], qs: pick.map(function (q) { var o = C.sshuf([0, 1, 2, 3], r); return { std: q.std.join(", "), t: q.m[0], ch: o.map(function (i) { return q.m[1 + i]; }), ok: o.indexOf(0), why: q.m[5] || "", from: q.from }; }) };
    qSave(); quiz();
  }
  function quiz() {
    var Q = ST.quiz, c = Q.col, O = out(), q = Q.qs[Q.i]; if (!q) { qEnd(); return; }
    var p = Q.picks[Q.i], n = Q.qs.length, right = Q.qs.filter(function (x, i) { return Q.picks[i] != null && Q.picks[i] === x.ok; }).length;
    O.innerHTML = bar(c) + '<section class="card colq"><p class="mut" style="margin:0">' + M().COL[c].icon + " " + EXP[c] + " · Question " + (Q.i + 1) + " of " + n + " · " + right + " right · " + esc(q.std) + "</p>" +
      (c === "gems" ? '<div style="margin:6px 0">' + geodeSvg(right) + '<p class="mut" style="text-align:center;margin:0;font-size:13px">Each right answer cracks the geode a little more.</p></div>' : '<div class="pbar" style="margin:8px 0 16px"><i style="width:' + (100 * Q.i / n) + '%"></i></div>') +
      '<h2 style="font-size:24px;line-height:1.3">' + esc(q.t) + '</h2><div style="display:grid;gap:10px;margin-top:14px">' + q.ch.map(function (ch, i) {
        return '<button data-c="' + i + '" style="' + (p == null ? "" : i === q.ok ? "background:#1a985022;border-color:#1a9850;" : i === p ? "background:#e8603c22;border-color:#e8603c;" : "opacity:.6;") + '" ' + (p == null ? "" : "disabled") + ">" + (p != null && i === q.ok ? "✔ " : p === i ? "✘ " : "") + esc(ch) + "</button>"; }).join("") + "</div>" +
      (p != null ? '<p style="margin:14px 0 0;font-weight:600;color:' + (p === q.ok ? "#1a9850" : "#c0392b") + '">' + (p === q.ok ? "Correct!" : "Not quite. The answer is: " + esc(q.ch[q.ok])) + "</p>" + (q.why ? '<p style="margin:4px 0 0">💡 ' + esc(q.why) + "</p>" : "") +
        '<div style="margin-top:14px"><button class="pri" id="cqNx">' + (Q.i + 1 < n ? "Next question ▶" : "🎁 See what I found") + "</button></div>"
        : '<div style="margin-top:14px"><button id="cqX">Back</button> <span class="mut">Your answers are saved. You can finish later today.</span></div>') + "</section>";
    O.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { if (Q.picks[Q.i] != null) return; Q.picks[Q.i] = Number(b.dataset.c); qSave(); quiz(); var x = $("cqNx"); if (x) x.focus(); }; });
    if ($("cqNx")) $("cqNx").onclick = function () { Q.i++; qSave(); quiz(); };
    if ($("cqX")) $("cqX").onclick = function () { ST.quiz = null; colView(c); };
  }
  async function qEnd() {
    var Q = ST.quiz, c = Q.col, O = out(), n = Q.qs.length, right = Q.qs.filter(function (q, i) { return Q.picks[i] === q.ok; }).length;
    O.innerHTML = bar(c) + '<section class="card" style="text-align:center"><h2 style="font-size:34px">' + right + " of " + n + ' right</h2><p class="mut" id="cqS">Saving…</p></section>';
    var r = null; try { r = await C.post(Object.assign({ action: "colDaily", col: c, right: right, total: n }, C.sWho())); } catch (e) {}
    if (!r || !r.ok) {
      var msg = !r ? "Couldn't reach the server." : r.error === "day" ? "That's all the expeditions for today." : r.error === "submode" ? "It's a sub day, so expeditions are closed today. Work on My Assignments instead." : r.error === "locked" ? "This collection is still locked." : r.error === "off" ? "Mr. Walker has collections turned off right now." : r.error === "pin" ? "Sign in with your PIN first (Not you? at the top)." : r.error === "busy" ? "Busy. Try again in a moment." : "Couldn't save (" + esc(r.error) + ").";
      $("cqS").innerHTML = esc(msg) + ' Your answers are saved. <button class="pri" id="cqR">Try again</button>'; $("cqR").onclick = qEnd; return;
    }
    try { localStorage.removeItem(qKey(c)); } catch (e) {}
    ST.quiz = null; keep(r);
    if (r.again) { r.right = right; r.total = n; }
    reveal(c, r);
  }
  function keep(r) { var d = ST.data || {}; ["finds", "open", "need", "ex", "exToday", "packs", "set", "today", "fish", "have"].forEach(function (k) { if (r[k] != null) d[k] = r[k]; }); if (r.np) d.coins = r.np.coins; ST.data = d; }
  async function buy(c) {
    if (ST.busy) return; var P = PACK[c], price = ST.data.set.price;
    if (!confirm("Buy a " + P[1].toLowerCase() + " for " + price + " Lab Coins?")) return;
    ST.busy = true; $("buyMsg").textContent = c === "gems" ? "Cracking…" : "Opening…";
    var r = null; try { r = await C.post(Object.assign({ action: "colBuy", col: c }, C.sWho())); } catch (e) {}
    ST.busy = false;
    if (!r || !r.ok) { $("buyMsg").textContent = !r ? "Couldn't reach the server. Your coins were not spent." : r.error === "submode" ? "It's a sub day, so packs are closed today. Your coins were not spent." : r.error === "coins" ? "Not enough Lab Coins yet." : r.error === "packs" ? "That's all the packs for today. Come back tomorrow." : r.error === "done" ? "You have everything in this collection!" : r.error === "off" ? "Mr. Walker has collections turned off right now." : r.error === "pin" ? "Sign in with your PIN first (Not you? at the top)." : r.error === "busy" ? "Busy. Try again in a moment." : "Couldn't buy it (" + r.error + ")."; return; }
    keep(r); reveal(c, r);
  }

  /* ---------- routing ---------- */
  function draw() {
    if (!ST.view) { hub(); return true; }
    if (ST.view === "aq") return false;
    colView(ST.view); return true;
  }
  document.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest("[data-colgo]"); if (g) { e.preventDefault(); var v = g.dataset.colgo; if (v === "aq") { ST.view = "aq"; ST.quiz = null; C.aquarium(); window.scrollTo(0, 0); } else go(v); return; }
    var it = e.target.closest && e.target.closest("[data-it]"); if (it && ST.view && ST.view !== "aq" && it.closest("#out")) { if (getNew() === ST.view + ":" + it.dataset.it) { setNew(""); it.classList.remove("new"); } showItem(ST.view, it.dataset.it); }
  });
  window.MW_COLUI = {
    init: function (ctx) { C = ctx; var p = new URLSearchParams(location.search), col = p.get("col");
      ST.view = col && window.MW_COL && (window.MW_COL.COL[col] || col === "aq") ? col : p.get("tab") === "aq" ? "aq" : null; },
    draw: draw, bar: function () { return bar("aq"); }, home: function () { ST.view = null; ST.quiz = null; },
    refresh: function () { ST.data = null; }, state: ST
  };
})();

/* Laser Maze engine: board setup and light tracing. No drawing here, so it also runs in Node for tests.
   Directions: 0 right, 1 down, 2 left, 3 up. Colors are bit masks: red 1, green 2, blue 4, white 7.
   Pieces: laser (d, c), target = crystal (c: 7 = any color, else exactly that color), bat (must stay dark),
   wall = brick (absorbs), glass = window (transmits), mirror (o 0 = "/", 1 = "\"), splitter (half mirror:
   reflects and transmits), panel = dark panel (absorbs), filter (c: transmits only its color, absorbs the rest). */
(function (root) {
  "use strict";
  var DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  var COL = { w: 7, r: 1, g: 2, b: 4 };
  var COLNAME = { 7: "white", 1: "red", 2: "green", 4: "blue", 3: "yellow", 5: "purple", 6: "cyan" };
  // "/" : right->up, up->right, left->down, down->left.  "\" : right->down, down->right, left->up, up->left
  var REF = [[3, 2, 1, 0], [1, 0, 3, 2]];
  var MAPCH = { "#": { t: "wall" }, "g": { t: "glass" }, ">": { t: "laser", d: 0, c: 7 }, "v": { t: "laser", d: 1, c: 7 },
    "<": { t: "laser", d: 2, c: 7 }, "^": { t: "laser", d: 3, c: 7 }, "T": { t: "target", c: 7 }, "B": { t: "bat" },
    "/": { t: "mirror", o: 0 }, "\\": { t: "mirror", o: 1 }, "x": { t: "block" } };
  var PIECE = { mirror: { t: "mirror", o: 0 }, splitter: { t: "splitter", o: 0 }, panel: { t: "panel" },
    fr: { t: "filter", c: 1 }, fg: { t: "filter", c: 2 }, fb: { t: "filter", c: 4 }, glass: { t: "glass" },
    laser: { t: "laser", d: 0, c: 7 }, target: { t: "target", c: 7 }, bat: { t: "bat" }, wall: { t: "wall" } };

  function cm(c) { return typeof c === "number" ? c : (COL[c] || 7); }
  function clone(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }

  /* Build a board from a level: map strings + extra fixed items. Every fixed thing has fixed: true. */
  function build(L) {
    var h = L.map.length, w = L.map[0].length, cells = new Array(w * h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var ch = L.map[y][x], m = MAPCH[ch];
      cells[y * w + x] = m ? Object.assign(clone(m), { fixed: true }) : null;
    }
    (L.extra || []).forEach(function (e) {
      var c = clone(e); delete c.x; delete c.y; if (c.c != null) c.c = cm(c.c); c.fixed = true;
      cells[e.y * w + e.x] = c;
    });
    return { w: w, h: h, cells: cells };
  }
  function at(B, x, y) { return (x < 0 || y < 0 || x >= B.w || y >= B.h) ? undefined : B.cells[y * B.w + x]; }
  function canPlace(B, x, y) { return at(B, x, y) === null; }
  function place(B, key, x, y, o) {
    if (!canPlace(B, x, y)) return false;
    var p = clone(PIECE[key]); p.key = key; if (o != null) { if (p.t === "laser") p.d = o; else if (p.o != null) p.o = o; }
    B.cells[y * B.w + x] = p; return true;
  }
  function remove(B, x, y) { var c = at(B, x, y); if (!c || c.fixed) return null; B.cells[y * B.w + x] = null; return c; }
  function copy(B) { return { w: B.w, h: B.h, cells: B.cells.map(function (c) { return c ? clone(c) : c; }) }; }

  /* Trace every beam. Returns segments to draw plus what the light touched.
     seg: [x1, y1, x2, y2, color] in cell units (cell centers are x + .5). */
  function trace(B) {
    var segs = [], lit = {}, woke = {}, warm = {}, through = {}, bounce = {}, wrong = {}, q = [], seen = {}, steps = 0;
    for (var i = 0; i < B.cells.length; i++) { var c = B.cells[i]; if (c && c.t === "laser") q.push([i % B.w, Math.floor(i / B.w), c.d, c.c]); }
    while (q.length && steps++ < 20000) {
      var s = q.shift(), x = s[0], y = s[1], d = s[2], m = s[3];
      var key = x + "," + y + "," + d + "," + m; if (seen[key]) continue; seen[key] = 1;
      var nx = x + DX[d], ny = y + DY[d], cell = at(B, nx, ny);
      if (cell === undefined) { segs.push([x + .5, y + .5, x + .5 + DX[d] * .5, y + .5 + DY[d] * .5, m]); continue; }
      var k = nx + "," + ny;
      if (cell === null || cell.t === "block") { segs.push([x + .5, y + .5, nx + .5, ny + .5, m]); q.push([nx, ny, d, m]); continue; }
      switch (cell.t) {
        case "glass": segs.push([x + .5, y + .5, nx + .5, ny + .5, m]); through[k] = (through[k] || 0) | m; q.push([nx, ny, d, m]); break;
        case "mirror": segs.push([x + .5, y + .5, nx + .5, ny + .5, m]); bounce[k] = (bounce[k] || 0) | m; q.push([nx, ny, REF[cell.o][d], m]); break;
        case "splitter": segs.push([x + .5, y + .5, nx + .5, ny + .5, m]); bounce[k] = (bounce[k] || 0) | m; through[k] = (through[k] || 0) | m;
          q.push([nx, ny, d, m]); q.push([nx, ny, REF[cell.o][d], m]); break;
        case "filter": {
          var m2 = m & cell.c; segs.push([x + .5, y + .5, nx + .5 - DX[d] * .32, ny + .5 - DY[d] * .32, m]);
          if (m2) { segs.push([nx + .5 - DX[d] * .32, ny + .5 - DY[d] * .32, nx + .5, ny + .5, m2]); through[k] = (through[k] || 0) | m2; q.push([nx, ny, d, m2]); }
          if (m & ~cell.c) warm[k] = (warm[k] || 0) | (m & ~cell.c);
          break; }
        case "target": segs.push([x + .5, y + .5, nx + .5 - DX[d] * .3, ny + .5 - DY[d] * .3, m]);
          if (cell.c === 7 || cell.c === m) lit[k] = (lit[k] || 0) | m; else wrong[k] = (wrong[k] || 0) | m; break;
        case "bat": segs.push([x + .5, y + .5, nx + .5 - DX[d] * .3, ny + .5 - DY[d] * .3, m]); woke[k] = 1; break;
        default: /* wall, panel, laser: absorbed */
          segs.push([x + .5, y + .5, nx + .5 - DX[d] * .42, ny + .5 - DY[d] * .42, m]); warm[k] = (warm[k] || 0) | m;
      }
    }
    var targets = 0, litN = 0, bats = 0;
    for (var j = 0; j < B.cells.length; j++) { var t = B.cells[j]; if (!t) continue; var kk = (j % B.w) + "," + Math.floor(j / B.w);
      if (t.t === "target") { targets++; if (lit[kk]) litN++; } if (t.t === "bat") bats++; }
    var wokeN = Object.keys(woke).length;
    return { segs: segs, lit: lit, woke: woke, warm: warm, through: through, bounce: bounce, wrong: wrong,
      targets: targets, litN: litN, bats: bats, wokeN: wokeN, solved: targets > 0 && litN === targets && wokeN === 0 };
  }

  /* Set up a level's board with a list of placed pieces [key, x, y, o]. */
  function withPieces(L, list) {
    var B = build(L);
    (list || []).forEach(function (p) { place(B, p[0], p[1], p[2], p[3]); });
    return B;
  }

  var api = { DX: DX, DY: DY, COL: COL, COLNAME: COLNAME, REF: REF, PIECE: PIECE, build: build, at: at, canPlace: canPlace,
    place: place, remove: remove, copy: copy, trace: trace, withPieces: withPieces, cm: cm };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.LME = api;
})(this);

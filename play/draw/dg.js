/* Draw It! shared code: the vocab word list and the drawing canvas.
   Used by the student page (/play/draw/) and the teacher host page (/tests/teacher/draw/).
   The drawing is sent as small "ops": ["s",color,size,x,y] starts a line, ["l",x,y,x,y…] continues it,
   ["u"] undoes the last line, ["c"] clears. x runs 0–1000 and y 0–700 on every screen. */
(function () {
  var W = 1000, H = 700;
  var COLORS = ["#111111", "#e03131", "#f08c00", "#f2c200", "#2f9e44", "#1971c2", "#7048e8", "#8d5524", "#e64980", "#868e96", "#ffffff"];
  var SIZES = [5, 12, 28];
  var SUBN = { vocab: "Science", ssvocab: "Social Studies", elavocab: "ELA", mathvocab: "Math" };

  /* every vocab word on the site that can be drawn: 1–3 words, letters only, 3–22 letters */
  function words() {
    var out = [], seen = {};
    (window.UNITS || []).forEach(function (u) {
      if (!SUBN[u.subj] || !u.words) return;
      u.words.forEach(function (w) {
        var word = String(w[0] || "").trim().replace(/\s+/g, " ");
        if (!/^[A-Za-z][A-Za-z' -]{1,21}$/.test(word) || word.split(" ").length > 3) return;
        var k = u.subj + "|" + u.g + "|" + word.toLowerCase(); if (seen[k]) return; seen[k] = 1;
        out.push({ w: word, d: String(w[1] || ""), g: String(u.g), s: u.subj, u: u.id, t: String(u.t || "").replace(/ Vocabulary$/, "") });
      });
    });
    return out;
  }
  /* "_ _ _ _   _ _" with some letters shown */
  function hint(word, shown) {
    shown = shown || [];
    return String(word).split("").map(function (c, i) { return c === " " ? "  " : /[A-Za-z]/.test(c) ? (shown.indexOf(i) >= 0 ? c.toUpperCase() : "_") : c; }).join(" ");
  }

  /* a canvas that can draw (for the drawer) or just show (for everyone else) */
  function Board(canvas, opt) {
    opt = opt || {};
    var ctx = canvas.getContext("2d"), lines = [], cur = null, queue = [], self = this;
    this.color = 0; this.size = 1; this.onOps = opt.onOps || null;
    function fit() {
      var r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      if (!r.width) return;
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.width * H / W * dpr);
      redraw();
    }
    function sc() { return canvas.width / W; }
    function seg(l, from) {
      var p = l.p, s = sc(); if (!p.length) return;
      ctx.strokeStyle = COLORS[l.c] || "#111"; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = (SIZES[l.w] || 12) * s; ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (p.length === 2) { ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, ctx.lineWidth / 2, 0, 7); ctx.fill(); return; }
      var i = Math.max(0, (from || 0) - 2);
      ctx.beginPath(); ctx.moveTo(p[i] * s, p[i + 1] * s);
      for (i += 2; i < p.length; i += 2) ctx.lineTo(p[i] * s, p[i + 1] * s);
      ctx.stroke();
    }
    function redraw() { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); lines.forEach(function (l) { seg(l, 0); }); }
    /* apply one op; returns true when only new ink was added (no full redraw needed) */
    function apply(op) {
      if (!op || !op.length) return;
      if (op[0] === "s") { cur = { c: op[1] | 0, w: op[2] | 0, p: [op[3] | 0, op[4] | 0] }; lines.push(cur); seg(cur, 0); }
      else if (op[0] === "l") { if (!cur) return; var from = cur.p.length; for (var i = 1; i + 1 < op.length; i += 2) cur.p.push(op[i] | 0, op[i + 1] | 0); seg(cur, from); }
      else if (op[0] === "u") { lines.pop(); cur = null; redraw(); }
      else if (op[0] === "c") { lines = []; cur = null; redraw(); }
    }
    this.apply = apply;
    this.reset = function () { lines = []; cur = null; queue = []; redraw(); };
    this.count = function () { return lines.length; };
    /* viewers: queue ops and play them out smoothly over about a second */
    this.feed = function (ops) {
      ops.forEach(function (op) {
        if (op[0] === "l") for (var i = 1; i + 1 < op.length; i += 2) queue.push(["l", op[i], op[i + 1]]);
        else queue.push(op);
      });
    };
    this.flush = function () { while (queue.length) apply(queue.shift()); };
    (function play() {
      if (queue.length) { var n = Math.max(1, Math.ceil(queue.length / 50)); while (n-- && queue.length) apply(queue.shift()); }
      requestAnimationFrame(play);
    })();
    window.addEventListener("resize", fit);
    fit(); this.fit = fit;

    if (!opt.draw) return;
    /* drawing with mouse, pen or finger */
    canvas.style.touchAction = "none"; canvas.style.cursor = "crosshair";
    var down = false, last = null, pend = [];
    function pt(e) { var r = canvas.getBoundingClientRect(); return [Math.max(0, Math.min(W, Math.round((e.clientX - r.left) / r.width * W))), Math.max(0, Math.min(H, Math.round((e.clientY - r.top) / r.height * H)))]; }
    function emit(op) { apply(op); if (self.onOps) self.onOps(op); }
    canvas.addEventListener("pointerdown", function (e) {
      if (self.locked) return; e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
      down = true; var p = pt(e); last = p; emit(["s", self.color, self.size, p[0], p[1]]); pend = [];
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!down) return; e.preventDefault();
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!evs.length) evs = [e];
      var add = [];
      evs.forEach(function (ev) { var p = pt(ev); if (Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) >= 4) { add.push(p[0], p[1]); last = p; } });
      if (add.length) emit(["l"].concat(add));
    });
    function up() { down = false; }
    canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") up(); });
    this.undo = function () { if (lines.length) emit(["u"]); };
    this.clear = function () { emit(["c"]); };
  }

  /* the color, size, undo and clear buttons for the drawer */
  function tools(box, board) {
    box.innerHTML = '<div class="dg-colors">' + COLORS.map(function (c, i) {
      return '<button type="button" class="dg-c' + (i === 0 ? " on" : "") + '" data-c="' + i + '" style="background:' + c + '" aria-label="' + (i === 10 ? "Eraser (white)" : "Color " + (i + 1)) + '">' + (i === 10 ? "🧽" : "") + "</button>";
    }).join("") + '</div><div class="dg-sizes">' + SIZES.map(function (s, i) {
      return '<button type="button" class="dg-s' + (i === 1 ? " on" : "") + '" data-s="' + i + '" aria-label="' + ["Thin", "Medium", "Thick"][i] + ' line"><i style="width:' + (6 + i * 7) + "px;height:" + (6 + i * 7) + 'px"></i></button>';
    }).join("") + '<button type="button" class="dg-t" data-a="u">↶ Undo</button><button type="button" class="dg-t" data-a="c">🗑 Clear</button></div>';
    box.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.c != null) { board.color = +b.dataset.c; box.querySelectorAll(".dg-c").forEach(function (x) { x.classList.toggle("on", x === b); }); }
      if (b.dataset.s != null) { board.size = +b.dataset.s; box.querySelectorAll(".dg-s").forEach(function (x) { x.classList.toggle("on", x === b); }); }
      if (b.dataset.a === "u") board.undo();
      if (b.dataset.a === "c" && (board.count() < 4 || confirm("Clear your whole drawing?"))) board.clear();
    };
  }
  window.DG = { W: W, H: H, COLORS: COLORS, SUBN: SUBN, words: words, hint: hint, Board: Board, tools: tools };
})();

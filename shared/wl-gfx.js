/* Walker Labs graphics helper: Fancy/Simple graphics switch (with auto-Simple on slow
   devices), particles, soft noise and color helpers. Used by game pages that draw on a canvas.
   WLGfx.q is the switch: WLGfx.q.fancy is true or false. WLGfx.button(el) makes a toggle.
   Nothing here touches saves, scores or game rules. */
(function(){
  if (window.WLGfx) return;
  var KEY = 'wl-gfx';               // 'fancy' | 'simple' (only set when the player picks)
  var chosen = null;
  try { chosen = localStorage.getItem(KEY); } catch (e) {}
  var lowCpu = (navigator.hardwareConcurrency || 4) <= 2;
  var q = { fancy: chosen ? chosen === 'fancy' : !lowCpu, chosen: !!chosen, listeners: [] };
  function set(f, byUser){
    q.fancy = !!f;
    if (byUser) { q.chosen = true; try { localStorage.setItem(KEY, f ? 'fancy' : 'simple'); } catch (e) {} }
    q.listeners.forEach(function(fn){ try { fn(q.fancy); } catch (e) {} });
    buttons.forEach(label);
  }
  var buttons = [];
  function label(b){ b.textContent = '✨ Graphics: ' + (q.fancy ? 'Fancy' : 'Simple'); b.setAttribute('aria-pressed', q.fancy ? 'true' : 'false'); }
  function button(el){
    var b = el;
    if (!b) { b = document.createElement('button'); b.type = 'button'; }
    b.title = 'Fancy graphics look better. Simple graphics run faster on slow computers.';
    b.addEventListener('click', function(){ set(!q.fancy, true); });
    buttons.push(b); label(b); return b;
  }
  // Auto-Simple: if frames are slow for about 4 seconds and the player never picked, switch once.
  var fr = { n: 0, sum: 0, done: false, last: 0 };
  function frame(now){
    if (fr.done || q.chosen || !q.fancy || document.hidden) { fr.last = now; return; }
    if (fr.last) {
      var d = now - fr.last;
      if (d < 500) { fr.n++; fr.sum += d; }
      if (fr.n >= 240) {
        if (fr.sum / fr.n > 50) { fr.done = true; set(false, false); toast('Switched to Simple graphics so the game runs smoothly. You can switch back with the Graphics button.'); }
        fr.n = 0; fr.sum = 0;
      }
    }
    fr.last = now;
  }
  function toast(msg){
    var t = document.createElement('div');
    t.textContent = msg; t.setAttribute('role', 'status');
    t.style.cssText = 'position:fixed;left:50%;bottom:72px;transform:translateX(-50%);z-index:9999;max-width:min(92vw,520px);background:#122326;color:#fff;font:15px/1.4 Lexend,system-ui,sans-serif;padding:10px 16px;border-radius:14px;box-shadow:0 6px 24px #0006';
    document.body.appendChild(t); setTimeout(function(){ t.remove(); }, 6000);
  }

  // ---------- helpers ----------
  function rng(seed){ var s = (seed >>> 0) || 1; return function(){ s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function hash(x, y){ var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function noise(x, y){
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct){ var t = 0, amp = .5, f = 1; for (var i = 0; i < (oct || 3); i++) { t += noise(x * f, y * f) * amp; f *= 2; amp *= .5; } return t / (1 - Math.pow(.5, oct || 3)); }
  function hex2rgb(h){ h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(function(c){ return c + c; }).join(''); var n = parseInt(h.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function shade(h, amt){ // amt -1..1 (negative darker)
    var c = hex2rgb(h); return 'rgb(' + c.map(function(v){ return Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt); }).join(',') + ')';
  }
  function rgba(h, a){ var c = hex2rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function canvas(w, h){ var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

  // ---------- particles ----------
  function particles(max){
    max = max || 400; var list = [];
    return {
      list: list,
      add: function(p){ if (list.length >= max) list.shift(); p.t = 0; p.life = p.life || .6; list.push(p); return p; },
      burst: function(x, y, o){
        o = o || {}; var n = q.fancy ? (o.n || 12) : Math.ceil((o.n || 12) / 3);
        for (var i = 0; i < n; i++) {
          var a = (o.angle != null ? o.angle + (Math.random() - .5) * (o.spread || 6.3) : Math.random() * 6.283), s = (o.speed || 80) * (.4 + Math.random() * .8);
          this.add({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: o.grav || 0, drag: o.drag == null ? 2 : o.drag, life: (o.life || .6) * (.6 + Math.random() * .7), size: (o.size || 3) * (.6 + Math.random() * .8), color: Array.isArray(o.color) ? o.color[i % o.color.length] : (o.color || '#fff'), shape: o.shape || 'dot', glow: o.glow, shrink: o.shrink !== false });
        }
      },
      update: function(dt){
        for (var i = list.length - 1; i >= 0; i--) {
          var p = list[i]; p.t += dt; if (p.t >= p.life) { list.splice(i, 1); continue; }
          var k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        }
      },
      draw: function(g){
        for (var i = 0; i < list.length; i++) {
          var p = list[i], f = 1 - p.t / p.life, r = p.shrink ? p.size * (.3 + .7 * f) : p.size;
          g.globalAlpha = Math.min(1, f * 1.4);
          if (p.glow && q.fancy) { g.globalCompositeOperation = 'lighter'; }
          g.fillStyle = p.color;
          if (p.shape === 'sq') g.fillRect(p.x - r, p.y - r, r * 2, r * 2);
          else if (p.shape === 'text') { g.font = '700 ' + p.size + 'px Lexend, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.text, p.x, p.y); }
          else { g.beginPath(); g.arc(p.x, p.y, r, 0, 6.283); g.fill(); }
          g.globalCompositeOperation = 'source-over';
        }
        g.globalAlpha = 1;
      },
      clear: function(){ list.length = 0; }
    };
  }

  window.WLGfx = { q: q, set: set, button: button, frame: frame, onChange: function(fn){ q.listeners.push(fn); },
    rng: rng, noise: noise, fbm: fbm, shade: shade, rgba: rgba, canvas: canvas, particles: particles, toast: toast,
    dark: function(){ return matchMedia('(prefers-color-scheme: dark)').matches; } };
})();

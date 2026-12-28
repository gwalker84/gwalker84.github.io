/* Walker Labs map art: gives the flat SVG maps a painted look (soft land colors by latitude,
   shaded relief, textured ocean, shallow water along coasts and a soft shadow under the land).
   Needs shared/wl-gfx.js. Only changes how the map is painted: dots, clicks and labels stay the same.
   Use: WLMapArt.apply(svg, {W, H, lat: y => latitude, land: 'polygon.land', water: 'polygon.water'}) */
(function(){
  if (window.WLMapArt || !window.WLGfx) return;
  var cache = {};
  function mix(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function landColor(lat, dark){
    var a = Math.abs(lat), c;
    var ice = [232, 238, 236], tundra = [176, 188, 160], boreal = [104, 146, 98], temp = [138, 186, 106], warm = [170, 190, 104], trop = [78, 150, 72];
    if (a > 70) c = ice;
    else if (a > 62) c = mix(tundra, ice, (a - 62) / 8);
    else if (a > 52) c = mix(boreal, tundra, (a - 52) / 10);
    else if (a > 38) c = mix(temp, boreal, (a - 38) / 14);
    else if (a > 22) c = mix(warm, temp, (a - 22) / 16);
    else if (a > 12) c = mix(trop, warm, (a - 12) / 10);
    else c = trop;
    if (dark) c = c.map(function(v){ return v * .52; });
    return c;
  }
  var DES = [[-17, 35, 15, 31], [35, 58, 15, 30], [-117, -103, 24, 36], [-72, -68.5, -28, -15], [114, 142, -31, -19], [15, 25, -27, -19], [90, 112, 39, 46], [55, 72, 25, 40]];
  function dryness(lon, lat){
    var m = 0; DES.forEach(function(b){ var dx = Math.max(b[0] - lon, 0, lon - b[1]), dy = Math.max(b[2] - lat, 0, lat - b[3]); m = Math.max(m, 1 - Math.min(1, Math.hypot(dx, dy) / 5)); }); return m;
  }
  function blobUrl(cv){
    var b64 = cv.toDataURL('image/jpeg', .86).split(',')[1], bin = atob(b64), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([u], { type: 'image/jpeg' }));
  }
  function paint(W, H, lat, dark, kind, res, lon, org){
    res = res || 700;
    var key = kind + '|' + W + 'x' + H + '|' + dark + '|' + lat(0).toFixed(2) + '|' + lat(H).toFixed(2) + '|' + res + '|' + (lon ? lon(0).toFixed(1) + lon(W).toFixed(1) : '') + (org ? '|o' : '');
    if (cache[key]) return cache[key];
    var sc = Math.min(1, res / Math.max(W, H)), w = Math.max(2, Math.round(W * sc)), h = Math.max(2, Math.round(H * sc));
    var cv = WLGfx.canvas(w, h), x = cv.getContext('2d'), img = x.createImageData(w, h), d = img.data;
    for (var py = 0; py < h; py++) for (var px = 0; px < w; px++) {
      var X = px / sc, Y = py / sc, i = (py * w + px) * 4, n = WLGfx.fbm(X / 55, Y / 55, 4), c;
      if (kind === 'land') {
        var la = lat(Y + (WLGfx.fbm(X / 90 + 7, Y / 90, 2) - .5) * 60 / Math.max(.4, sc));
        c = landColor(la, dark);
        if (lon) { var LX = lon(X), LY = lat(Y); if (org) { LX += (WLGfx.fbm(LX / 9 + 4, LY / 9, 3) - .5) * 14; LY += (WLGfx.fbm(LX / 9, LY / 9 + 8, 3) - .5) * 10; } var dr = dryness(LX, LY) * (.75 + WLGfx.fbm(X / 30, Y / 30, 2) * .5); if (dr > 0) { var sand = dark ? [118, 100, 62] : [226, 200, 140]; c = mix(c, sand, Math.min(1, dr)); } }
        // relief: light from the upper left
        var e = WLGfx.fbm((X + 3) / 40, (Y + 3) / 40, 3) - WLGfx.fbm((X - 3) / 40, (Y - 3) / 40, 3), k = (n - .5) * 26 - e * 95;
        c = c.map(function(v){ return v + (dark ? k * .55 : k); });
      } else {
        var la2 = Math.abs(lat(Y)), deep = dark ? [16, 48, 70] : [118, 182, 222], cold = dark ? [30, 62, 82] : [170, 210, 232];
        c = mix(deep, cold, Math.min(1, Math.max(0, (la2 - 40) / 35)));
        var wv = (WLGfx.noise(X / 7 + Y / 30, Y / 5) - .5) * (dark ? 8 : 12) + (n - .5) * (dark ? 16 : 22);
        c = c.map(function(v){ return v + wv; });
      }
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return cache[key] = blobUrl(cv);
  }
  function fine(dark){
    var key = 'fine' + dark; if (cache[key]) return cache[key];
    var S = 256, cv = WLGfx.canvas(S, S), x = cv.getContext('2d'), img = x.createImageData(S, S), d = img.data;
    for (var y = 0; y < S; y++) for (var X = 0; X < S; X++) {
      var u = X / S * 6.283, v = y / S * 6.283, i = (y * S + X) * 4;
      var n = WLGfx.fbm(5 + Math.cos(u) * 2.2, 5 + Math.sin(u) * 2.2 + Math.cos(v) * 2.2, 4) + (WLGfx.noise(20 + Math.cos(v) * 9, 20 + Math.sin(v) * 9 + Math.cos(u) * 9) - .5) * .4;
      var k = (n - .5) * 2; d[i] = k > 0 ? 255 : 40; d[i + 1] = k > 0 ? 255 : 50; d[i + 2] = k > 0 ? 235 : 25; d[i + 3] = Math.min(255, Math.abs(k) * (dark ? 55 : 70));
    }
    x.putImageData(img, 0, 0); return cache[key] = cv.toDataURL('image/png');
  }
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, at){ var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); e.setAttribute('class', ((at['class'] || '') + ' wlma').trim()); return e; }
  function apply(svg, o){
    if (!svg) return;
    svg.querySelectorAll('.wlma').forEach(function(n){ n.remove(); });
    if (!WLGfx.q.fancy) return;
    var W0 = o.W, H0 = o.H, pd = o.pad || 0, W = W0 + pd * 2, H = H0 + pd * 2, dark = WLGfx.dark(), id = 'wlma' + (svg.id || 'm');
    var LAT = pd ? function(y){ return o.lat(y - pd); } : o.lat, LON = o.lon && pd ? function(x){ return o.lon(x - pd); } : o.lon;
    var lands = svg.querySelectorAll(o.land), waters = o.water ? svg.querySelectorAll(o.water) : [];
    if (!lands.length) return;
    var defs = el('defs', {});
    var pl = el('pattern', { id: id + 'L', patternUnits: 'userSpaceOnUse', x: -pd, y: -pd, width: W, height: H });
    pl.appendChild(el('image', { href: paint(W, H, LAT, dark, 'land', o.res, LON, o.organic), x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none' }));
    var ps = el('pattern', { id: id + 'S', patternUnits: 'userSpaceOnUse', x: -pd, y: -pd, width: W, height: H });
    ps.appendChild(el('image', { href: paint(W, H, LAT, dark, 'sea', o.res), x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none' }));
    var f = el('filter', { id: id + 'F', x: '-5%', y: '-5%', width: '110%', height: '110%' });
    f.appendChild(el('feDropShadow', { dx: 1.5, dy: 2.5, stdDeviation: 2.2, 'flood-color': dark ? '#000' : '#0b3a55', 'flood-opacity': dark ? .55 : .32 }));
    defs.appendChild(pl); defs.appendChild(ps); defs.appendChild(f);
    var fs = o.fine || 0;
    if (fs) { var pf = el('pattern', { id: id + 'T', patternUnits: 'userSpaceOnUse', x: 0, y: 0, width: fs, height: fs }); pf.appendChild(el('image', { href: fine(dark), x: 0, y: 0, width: fs, height: fs })); defs.appendChild(pf); }
    svg.insertBefore(defs, svg.firstChild);
    var sb = o.seaBox || [-pd - 2, -pd - 2, W + 4, H + 4], sea = el('rect', { x: sb[0], y: sb[1], width: sb[2], height: sb[3], fill: 'url(#' + id + 'S)' });
    svg.insertBefore(sea, defs.nextSibling);
    // shallow water band along the coasts, then the land shadow
    var first = lands[0], shallow = el('g', { 'pointer-events': 'none' }), shade = el('g', { filter: 'url(#' + id + 'F)', 'pointer-events': 'none' });
    var tex = fs ? el('g', { 'pointer-events': 'none' }) : null;
    lands.forEach(function(p){
      var tag = p.tagName.toLowerCase(), an = tag === 'path' ? 'd' : 'points', pts = p.getAttribute(an); if (!pts) return;
      var a1 = { fill: 'none', stroke: dark ? '#3f7f9a' : '#d6f1fb', 'stroke-width': o.shallow || 7, 'stroke-opacity': dark ? .35 : .75, 'stroke-linejoin': 'round' }; a1[an] = pts;
      if (o.nonScaling) a1['vector-effect'] = 'non-scaling-stroke';
      shallow.appendChild(el(tag, a1));
      var a2 = { fill: dark ? '#22301c' : '#6f8f55' }; a2[an] = pts; shade.appendChild(el(tag, a2));
      if (tex) { var a3 = { fill: 'url(#' + id + 'T)' }; a3[an] = pts; tex.appendChild(el(tag, a3)); }
      p.style.fill = 'url(#' + id + 'L)';
      p.style.stroke = dark ? 'rgba(200,230,200,.45)' : 'rgba(60,80,40,.55)';
      p.style.strokeWidth = '1';
    });
    first.parentNode.insertBefore(shallow, first);
    first.parentNode.insertBefore(shade, first);
    if (tex) { var last = lands[lands.length - 1]; last.parentNode.insertBefore(tex, last.nextSibling); }
    waters.forEach(function(p){ p.style.fill = 'url(#' + id + 'S)'; });
  }
  window.WLMapArt = { apply: apply };
})();

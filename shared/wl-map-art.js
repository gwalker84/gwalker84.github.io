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
  function blobUrl(cv){
    var b64 = cv.toDataURL('image/jpeg', .86).split(',')[1], bin = atob(b64), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([u], { type: 'image/jpeg' }));
  }
  function paint(W, H, lat, dark, kind){
    var key = kind + '|' + W + 'x' + H + '|' + dark + '|' + lat(0).toFixed(2) + '|' + lat(H).toFixed(2);
    if (cache[key]) return cache[key];
    var sc = Math.min(1, 700 / Math.max(W, H)), w = Math.max(2, Math.round(W * sc)), h = Math.max(2, Math.round(H * sc));
    var cv = WLGfx.canvas(w, h), x = cv.getContext('2d'), img = x.createImageData(w, h), d = img.data;
    for (var py = 0; py < h; py++) for (var px = 0; px < w; px++) {
      var X = px / sc, Y = py / sc, i = (py * w + px) * 4, n = WLGfx.fbm(X / 55, Y / 55, 4), c;
      if (kind === 'land') {
        var la = lat(Y + (WLGfx.fbm(X / 90 + 7, Y / 90, 2) - .5) * 60 / Math.max(.4, sc));
        c = landColor(la, dark);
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
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, at){ var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); e.setAttribute('class', ((at['class'] || '') + ' wlma').trim()); return e; }
  function apply(svg, o){
    if (!svg) return;
    svg.querySelectorAll('.wlma').forEach(function(n){ n.remove(); });
    if (!WLGfx.q.fancy) return;
    var W = o.W, H = o.H, dark = WLGfx.dark(), id = 'wlma' + (svg.id || 'm');
    var lands = svg.querySelectorAll(o.land), waters = o.water ? svg.querySelectorAll(o.water) : [];
    if (!lands.length) return;
    var defs = el('defs', {});
    var pl = el('pattern', { id: id + 'L', patternUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H });
    pl.appendChild(el('image', { href: paint(W, H, o.lat, dark, 'land'), x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none' }));
    var ps = el('pattern', { id: id + 'S', patternUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H });
    ps.appendChild(el('image', { href: paint(W, H, o.lat, dark, 'sea'), x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none' }));
    var f = el('filter', { id: id + 'F', x: '-5%', y: '-5%', width: '110%', height: '110%' });
    f.appendChild(el('feDropShadow', { dx: 1.5, dy: 2.5, stdDeviation: 2.2, 'flood-color': dark ? '#000' : '#0b3a55', 'flood-opacity': dark ? .55 : .32 }));
    defs.appendChild(pl); defs.appendChild(ps); defs.appendChild(f);
    svg.insertBefore(defs, svg.firstChild);
    var sea = el('rect', { x: -2, y: -2, width: W + 4, height: H + 4, fill: 'url(#' + id + 'S)' });
    svg.insertBefore(sea, defs.nextSibling);
    // shallow water band along the coasts, then the land shadow
    var first = lands[0], shallow = el('g', { 'pointer-events': 'none' }), shade = el('g', { filter: 'url(#' + id + 'F)', 'pointer-events': 'none' });
    lands.forEach(function(p){
      var pts = p.getAttribute('points'); if (!pts) return;
      shallow.appendChild(el('polygon', { points: pts, fill: 'none', stroke: dark ? '#3f7f9a' : '#d6f1fb', 'stroke-width': o.shallow || 7, 'stroke-opacity': dark ? .35 : .75, 'stroke-linejoin': 'round' }));
      shade.appendChild(el('polygon', { points: pts, fill: dark ? '#22301c' : '#6f8f55' }));
      p.style.fill = 'url(#' + id + 'L)';
      p.style.stroke = dark ? 'rgba(200,230,200,.45)' : 'rgba(60,80,40,.55)';
      p.style.strokeWidth = '1';
    });
    first.parentNode.insertBefore(shallow, first);
    first.parentNode.insertBefore(shade, first);
    waters.forEach(function(p){ p.style.fill = 'url(#' + id + 'S)'; });
  }
  window.WLMapArt = { apply: apply };
})();

/* 13 Colonies map data */
const AMERICAS = [[[-86,46],[-66,46],[-66,44.5],[-67.5,44.4],[-69,44],[-70.2,43.6],[-70.8,42.9],[-70.6,42.6],[-71,42.3],[-70,41.8],[-70,41.5],[-71.2,41.4],[-72.5,41.25],[-73.7,40.9],[-74,40.6],[-74,40.2],[-74.4,39.4],[-75,38.9],[-75.1,38.4],[-75.9,37.4],[-76.3,37],[-75.8,36],[-75.5,35.3],[-76.5,34.7],[-77.9,33.9],[-79.2,33.2],[-80.4,32.5],[-81.2,31.6],[-81.4,30.6],[-81.3,30],[-86,30]]];
const WATER = [[[-76.3,39.4],[-76.1,38.5],[-76.3,37.3],[-76.0,37.0],[-75.9,37.5],[-75.7,38.3],[-76.1,39.3]]];
const CAPITALS = [
 ['New Hampshire','Portsmouth',43.07,-70.76,'New England'],['Massachusetts','Boston',42.36,-71.06,'New England'],['Rhode Island','Providence',41.82,-71.41,'New England'],['Connecticut','Hartford',41.76,-72.67,'New England'],
 ['New York','New York City',40.71,-74.01,'Middle'],['New Jersey','Trenton',40.22,-74.76,'Middle'],['Pennsylvania','Philadelphia',39.95,-75.17,'Middle'],['Delaware','New Castle',39.66,-75.57,'Middle'],
 ['Maryland','Annapolis',38.98,-76.49,'Southern'],['Virginia','Williamsburg',37.27,-76.71,'Southern'],['North Carolina','New Bern',35.11,-77.04,'Southern'],['South Carolina','Charleston',32.78,-79.93,'Southern'],['Georgia','Savannah',32.08,-81.09,'Southern']];
/* projection helper: returns {x,y} functions for a box */
function proj(W, H, lon0 = -85, lon1 = -66, lat0 = 30, lat1 = 46, pad = 10) {
  const s = Math.min((W - 2 * pad) / (lon1 - lon0), (H - 2 * pad) / (lat1 - lat0));
  const ox = (W - (lon1 - lon0) * s) / 2, oy = (H - (lat1 - lat0) * s) / 2;
  return { x: lon => ox + (lon - lon0) * s, y: lat => oy + (lat1 - lat) * s, s, inv: (X, Y) => [lon0 + (X - ox) / s, lat1 - (Y - oy) / s] };
}
function landSVG(P, fill = 'var(--soft)', stroke = 'var(--acc)') {
  return AMERICAS.map(poly => `<polygon points="${poly.map(([a, b]) => P.x(a).toFixed(1) + ',' + P.y(b).toFixed(1)).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>`).join('') + WATER.map(poly => `<polygon points="${poly.map(([a, b]) => P.x(a).toFixed(1) + ',' + P.y(b).toFixed(1)).join(' ')}" style="fill:var(--water)" stroke="${stroke}" stroke-width="1.5"/>`).join('');
}
function haversineMi(a, b) { const R = 3958.8, r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r; const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function bearing8(a, b) { const r = Math.PI / 180, y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r), x = Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r); const d = (Math.atan2(y, x) / r + 360) % 360; return ['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(d / 45) % 8]; }

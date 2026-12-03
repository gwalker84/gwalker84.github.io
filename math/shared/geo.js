/* Shared map data for Mr. Walker's Geography Lab (simplified outlines for teaching, not survey-accurate) */
const AMERICAS = [
  [[-168,66],[-162,70],[-156,71.3],[-141,69.6],[-128,70],[-115,68.5],[-95,72],[-82,73],[-78,68],[-62,60],[-56,52],[-60,47],[-66,44.5],[-70,42],[-74,40.5],[-76,37],[-75.5,35.2],[-81,31.5],[-80,26.5],[-81.5,25],[-82.8,28],[-84,30],[-89,30.2],[-94,29.5],[-97.4,27.5],[-97.5,22],[-95,18.5],[-91,18.7],[-90.4,21.2],[-87,21.5],[-88,16],[-84,15.8],[-83.2,11],[-79.5,9.5],[-77.4,8.6],
   [-75.5,10.5],[-71.5,12.4],[-66,10.6],[-61,10.6],[-57,6],[-52,5],[-50,1.7],[-48,-1],[-44,-2.5],[-38.5,-3.7],[-35,-5.5],[-35,-9],[-39,-13.5],[-39,-17.5],[-41,-22],[-44,-23],[-48.5,-26],[-50,-30],[-53,-34],[-57,-34.8],[-57.5,-38],[-62,-39],[-65,-42],[-67.5,-46.5],[-66,-48],[-69,-51.5],[-68.5,-54.5],[-71,-54],[-74.5,-52],[-75.5,-46.5],[-73.5,-42.5],[-73.5,-37],[-71.5,-32],[-71.5,-25],[-70.2,-18.5],[-75,-15.5],[-77,-12],[-79.5,-7],[-81,-4.5],[-80,-1],[-80,1],[-77.5,4],[-77.5,7.5],
   [-80,7.3],[-83,8.3],[-85.7,10.5],[-87.5,13],[-91.5,14],[-94.5,16],[-96.5,15.7],[-100,17],[-105.5,20],[-105.7,22.7],[-108,25.5],[-111,28.5],[-114.8,31.5],[-113,29],[-110.5,25],[-109.4,23.2],[-112,25],[-114.5,28],[-117,32.5],[-120.6,34.5],[-122.5,37.5],[-124,40.5],[-124.5,43],[-124,46.5],[-124.7,48.4],[-123,49],[-127,50.5],[-131,54],[-135,57.5],[-140,59.8],[-146,60.5],[-152,59],[-156.5,57.5],[-162,55],[-158,58.5],[-162,59.8],[-165,62],[-165,64.5]],
  [[-73,78],[-55,82],[-30,83.5],[-20,80],[-20,72],[-24,70],[-32,68],[-40,65],[-43,60],[-48,61],[-53,66],[-54,70],[-58,75]],
  [[-84.9,21.9],[-82,23.1],[-78,22.3],[-74.2,20.2],[-77.7,19.9],[-80,21.8]],
  [[-74.4,19.8],[-68.4,19],[-68.7,18.2],[-71.5,17.6],[-74.4,18.3]],
  [[-78.3,18.4],[-76.2,18],[-77,17.7]],
  [[-84,73],[-75,73.5],[-68,70],[-62,66.5],[-66,63],[-75,62.5],[-80,64],[-90,68]]
];
const WATER = [[[-95,60],[-94,58.7],[-92.5,57],[-88,56.5],[-82.5,55],[-79.5,54.5],[-79,51.5],[-80.5,51.5],[-82,53],[-78,58],[-77,60.5],[-78,62.5],[-85,64],[-88,64],[-91,62.5],[-94,61]]];
const CAPITALS = [
  ['Canada','Ottawa',45.42,-75.70,'North America'],['United States','Washington, D.C.',38.91,-77.04,'North America'],['Mexico','Mexico City',19.43,-99.13,'North America'],
  ['Guatemala','Guatemala City',14.63,-90.51,'Central America'],['Belize','Belmopan',17.25,-88.76,'Central America'],['El Salvador','San Salvador',13.69,-89.19,'Central America'],['Honduras','Tegucigalpa',14.07,-87.19,'Central America'],['Nicaragua','Managua',12.11,-86.24,'Central America'],['Costa Rica','San José',9.93,-84.08,'Central America'],['Panama','Panama City',8.98,-79.52,'Central America'],
  ['Cuba','Havana',23.11,-82.37,'Caribbean'],['Jamaica','Kingston',17.97,-76.79,'Caribbean'],['Haiti','Port-au-Prince',18.54,-72.34,'Caribbean'],['Dominican Republic','Santo Domingo',18.49,-69.93,'Caribbean'],
  ['Colombia','Bogotá',4.71,-74.07,'South America'],['Venezuela','Caracas',10.49,-66.88,'South America'],['Guyana','Georgetown',6.80,-58.16,'South America'],['Suriname','Paramaribo',5.85,-55.20,'South America'],['Ecuador','Quito',-0.18,-78.47,'South America'],['Peru','Lima',-12.05,-77.04,'South America'],['Bolivia','La Paz',-16.50,-68.15,'South America'],['Brazil','Brasília',-15.79,-47.88,'South America'],['Paraguay','Asunción',-25.26,-57.58,'South America'],['Chile','Santiago',-33.45,-70.67,'South America'],['Argentina','Buenos Aires',-34.60,-58.38,'South America'],['Uruguay','Montevideo',-34.90,-56.16,'South America']];
/* projection helper: returns {x,y} functions for a box */
function proj(W, H, lon0 = -170, lon1 = -25, lat0 = -58, lat1 = 76, pad = 10) {
  const s = Math.min((W - 2 * pad) / (lon1 - lon0), (H - 2 * pad) / (lat1 - lat0));
  const ox = (W - (lon1 - lon0) * s) / 2, oy = (H - (lat1 - lat0) * s) / 2;
  return { x: lon => ox + (lon - lon0) * s, y: lat => oy + (lat1 - lat) * s, s, inv: (X, Y) => [lon0 + (X - ox) / s, lat1 - (Y - oy) / s] };
}
function landSVG(P, fill = 'var(--soft)', stroke = 'var(--acc)') {
  return AMERICAS.map(poly => `<polygon points="${poly.map(([a, b]) => P.x(a).toFixed(1) + ',' + P.y(b).toFixed(1)).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>`).join('') + WATER.map(poly => `<polygon points="${poly.map(([a, b]) => P.x(a).toFixed(1) + ',' + P.y(b).toFixed(1)).join(' ')}" style="fill:var(--water)" stroke="${stroke}" stroke-width="1.5"/>`).join('');
}
function haversineMi(a, b) { const R = 3958.8, r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r; const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function bearing8(a, b) { const r = Math.PI / 180, y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r), x = Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r); const d = (Math.atan2(y, x) / r + 360) % 360; return ['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(d / 45) % 8]; }

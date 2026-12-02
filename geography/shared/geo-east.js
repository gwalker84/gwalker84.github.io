/* Eastern Hemisphere map data (simplified outlines for teaching) */
const AMERICAS = [
 [[-17,21],[-16,28],[-10,30],[-6,35.8],[10,37],[11,33],[20,31],[32,31.5],[34,28],[43,12],[51,12],[51,10],[44,0],[40,-10],[40,-15],[35,-24],[32,-29],[27,-34],[20,-35],[18,-32],[14,-23],[12,-17],[13,-8],[9,-1],[9,4],[4,6],[-8,4.5],[-13,8],[-17,14]],
 [[-9,39],[-9,43],[-2,43.5],[-1,46],[-5,48],[2,51],[5,53],[8,55],[10,57.5],[5,62],[14,68],[25,71],[40,68],[60,70],[70,73],[80,73],[100,78],[115,74],[140,73],[160,70],[180,68],[180,65],[170,60],[162,56],[156,51],[150,59],[140,54],[135,43],[129,35],[127,38],[121,40],[122,31],[117,24],[108,21],[106,11],[101,13],[103,1.5],[98,8],[98,16],[94,17],[89,22],[80,15],[77,8],[73,20],[67,25],[57,25.5],[56,22],[59,22.5],[52,16],[43,13],[39,21],[35,28],[34,31.5],[36,36],[30,36.5],[26,40],[23,37],[20,40],[15,45],[19,42],[16,38],[12,44],[8,44],[3,43],[-1,37],[-6,36],[-9,37]],
 [[-5,50],[1.5,51],[0,53],[-3,58.5],[-6,56],[-5,54],[-3,53.5]],
 [[-10,52],[-6,52.2],[-6,55],[-10,54]],
 [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[151,-34],[147,-38],[140,-38],[131,-31.5],[116,-35],[115,-30]],
 [[130,31],[135,34],[140,35.5],[142,40],[141,45.5],[139,40],[136,36],[131,34]],
 [[95,5],[106,-6],[102,-4]],[[109,1],[117,7],[119,1],[116,-4],[110,-3]],[[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
 [[172.7,-34.5],[178.5,-37.7],[175,-41.6],[174,-41.3]],[[172,-40.5],[174,-41.5],[171,-44.5],[167,-46.2],[166.5,-45.5],[170.5,-43]]];
const WATER = [];
const CAPITALS = [
 ['United Kingdom','London',51.51,-0.13,'Europe'],['France','Paris',48.86,2.35,'Europe'],['Germany','Berlin',52.52,13.40,'Europe'],['Spain','Madrid',40.42,-3.70,'Europe'],['Italy','Rome',41.90,12.50,'Europe'],['Greece','Athens',37.98,23.73,'Europe'],['Poland','Warsaw',52.23,21.01,'Europe'],['Ukraine','Kyiv',50.45,30.52,'Europe'],['Sweden','Stockholm',59.33,18.07,'Europe'],['Russia','Moscow',55.76,37.62,'Europe'],
 ['Egypt','Cairo',30.04,31.24,'Africa'],['Morocco','Rabat',34.02,-6.84,'Africa'],['Nigeria','Abuja',9.08,7.40,'Africa'],['Ghana','Accra',5.60,-0.19,'Africa'],['Ethiopia','Addis Ababa',9.03,38.74,'Africa'],['Kenya','Nairobi',-1.29,36.82,'Africa'],['Democratic Republic of the Congo','Kinshasa',-4.44,15.27,'Africa'],['South Africa','Pretoria',-25.75,28.19,'Africa'],
 ['Saudi Arabia','Riyadh',24.71,46.68,'Asia'],['Iraq','Baghdad',33.31,44.37,'Asia'],['Iran','Tehran',35.69,51.39,'Asia'],['Pakistan','Islamabad',33.68,73.05,'Asia'],['India','New Delhi',28.61,77.21,'Asia'],['China','Beijing',39.90,116.41,'Asia'],['South Korea','Seoul',37.57,126.98,'Asia'],['Japan','Tokyo',35.68,139.69,'Asia'],['Thailand','Bangkok',13.76,100.50,'Asia'],['Vietnam','Hanoi',21.03,105.85,'Asia'],['Philippines','Manila',14.60,120.98,'Asia'],
 ['Australia','Canberra',-35.28,149.13,'Oceania'],['New Zealand','Wellington',-41.29,174.78,'Oceania']];
/* projection helper: returns {x,y} functions for a box */
function proj(W, H, lon0 = -20, lon1 = 180, lat0 = -48, lat1 = 75, pad = 10) {
  const s = Math.min((W - 2 * pad) / (lon1 - lon0), (H - 2 * pad) / (lat1 - lat0));
  const ox = (W - (lon1 - lon0) * s) / 2, oy = (H - (lat1 - lat0) * s) / 2;
  return { x: lon => ox + (lon - lon0) * s, y: lat => oy + (lat1 - lat) * s, s, inv: (X, Y) => [lon0 + (X - ox) / s, lat1 - (Y - oy) / s] };
}
function landSVG(P, fill = 'var(--soft)', stroke = 'var(--acc)') {
  return AMERICAS.map(poly => `<polygon points="${poly.map(([a, b]) => P.x(a).toFixed(1) + ',' + P.y(b).toFixed(1)).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>`).join('') + WATER.map(poly => `<polygon points="${poly.map(([a, b]) => P.x(a).toFixed(1) + ',' + P.y(b).toFixed(1)).join(' ')}" style="fill:var(--water)" stroke="${stroke}" stroke-width="1.5"/>`).join('');
}
function haversineMi(a, b) { const R = 3958.8, r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r; const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function bearing8(a, b) { const r = Math.PI / 180, y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r), x = Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r); const d = (Math.atan2(y, x) / r + 360) % 360; return ['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(d / 45) % 8]; }

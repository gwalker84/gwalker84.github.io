/* Explorer's Voyage: Captain's Challenge (free sailing) data and the wind and current model.
   Winds and currents are simplified versions of the real Atlantic and Pacific patterns:
   trade winds (blow toward the west near the tropics), westerlies (blow toward the east in the middle latitudes),
   the calm doldrums near the equator, the horse latitudes near 30°, and the main ocean currents. */
window.EV_NAV = (function () {
  var PORTS = {
    seville: { n: 'Seville, Spain', s: 'Seville', lon: -6.4, lat: 36.75, home: 'Spain' },
    cadiz: { n: 'Cádiz, Spain', s: 'Cádiz', lon: -6.35, lat: 36.45, home: 'Spain' },
    lisbon: { n: 'Lisbon, Portugal', s: 'Lisbon', lon: -9.3, lat: 38.65, home: 'Portugal' },
    plymouth: { n: 'Plymouth, England', s: 'Plymouth', lon: -4.15, lat: 50.3, home: 'England' },
    canary: { n: 'Las Palmas, Canary Islands', s: 'Canary Is.', lon: -15.35, lat: 28.05, stop: true, price: 1.2 },
    madeira: { n: 'Funchal, Madeira', s: 'Madeira', lon: -16.9, lat: 32.6, stop: true, price: 1.3 },
    azores: { n: 'Angra, Azores', s: 'Azores', lon: -27.2, lat: 38.6, stop: true, price: 1.3 },
    capeverde: { n: 'Praia, Cape Verde Islands', s: 'Cape Verde', lon: -23.5, lat: 14.85, stop: true, price: 1.4 },
    sanjuan: { n: 'San Juan, Puerto Rico', s: 'San Juan', lon: -66.1, lat: 18.55, stop: true, price: 1.3 },
    santodomingo: { n: 'Santo Domingo, Hispaniola', s: 'Santo Domingo', lon: -69.9, lat: 18.35, stop: true, price: 1.3 },
    havana: { n: 'Havana, Cuba', s: 'Havana', lon: -82.35, lat: 23.2, stop: true, price: 1.2 },
    veracruz: { n: 'Veracruz, New Spain (Mexico)', s: 'Veracruz', lon: -96.05, lat: 19.25, stop: true, price: 1.3 },
    cartagena: { n: 'Cartagena, New Granada (Colombia)', s: 'Cartagena', lon: -75.6, lat: 10.5, stop: true, price: 1.3 },
    jamestown: { n: 'Jamestown, Virginia', s: 'Jamestown', lon: -76.0, lat: 37.0, stop: false },
    salvador: { n: 'Salvador (Bahia), Brazil', s: 'Salvador', lon: -38.4, lat: -13.1, stop: true, price: 1.3 }
  };
  var MISSIONS = [
    { id: 'first', icon: '⚓', name: 'First Command', from: 'havana', to: 'veracruz', year: 1560, month: 2, par: 9,
      sum: 'A short trip across the Gulf of Mexico. Learn to read the wind.',
      tip: 'The trade winds here blow toward the west, the way you want to go. Steer west and a little south.' },
    { id: 'trades', icon: '🌬️', name: 'Ride the Trade Winds', from: 'cadiz', to: 'santodomingo', year: 1520, month: 11, par: 45,
      sum: 'Cross the Atlantic from Spain to the Caribbean, the way Spanish fleets did every year.',
      tip: 'Do not steer straight at Santo Domingo. Sail south to the Canary Islands (about 28°N) first, then turn west and let the trade winds carry you.' },
    { id: 'westerlies', icon: '🏠', name: 'Home by the Westerlies', from: 'havana', to: 'seville', year: 1565, month: 6, par: 60,
      sum: 'Bring a ship home from Cuba to Spain like the Spanish treasure fleets.',
      tip: 'The trade winds blow against you near Cuba. Ride the Gulf Stream north through the Florida Strait, sail north to about 35°N to 40°N, then turn east with the westerlies. The Azores are a good place to stop.' },
    { id: 'equator', icon: '🌎', name: 'Cross the Equator', from: 'lisbon', to: 'salvador', year: 1550, month: 3, par: 60,
      sum: 'Sail from Portugal to Brazil across the equator and the calm doldrums.',
      tip: 'Sail southwest past the Canary and Cape Verde Islands. Cross the doldrums near the equator as fast as you can and catch rainwater there. South of the equator the trade winds blow from the southeast, so steer south-southwest.' },
    { id: 'jamestown', icon: '🏕️', name: 'Supply Jamestown', from: 'plymouth', to: 'jamestown', year: 1608, month: 10, par: 75,
      sum: 'Bring food to the English colony at Jamestown, Virginia.',
      tip: 'The straight path west fights the westerlies the whole way. Many English ships went the long way: south to the Canary Islands, west with the trade winds to the Caribbean, then north along the coast with the Gulf Stream.' }
  ];
  var SHIPS = {
    caravel: { n: 'Caravel', i: '⛵', crew: 24, hold: 140, money: 330, speed: 1.06, up: 0.78, tough: 1.15, d: 'Small and quick. Its triangle sails let it sail closer to the wind. Small hold.' },
    nao: { n: 'Nao', i: '🚢', crew: 40, hold: 270, money: 560, speed: 0.92, up: 0.6, tough: 0.75, d: 'Big and sturdy, with a large hold. Slower, and poor at sailing toward the wind.' }
  };
  /* wind: the direction the air blows TOWARD, as [east, north] plus a strength (1 = a good steady wind) */
  function norm(v) { var l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }
  var BELTS = [ /* [from |lat|, to |lat|, name, toward north hemi, toward south hemi, strength] */
    [0, 4, 'Doldrums', [-1, 0.1], [-1, -0.1], 0.28],
    [4, 28, 'Trade winds', [-0.9, -0.42], [-0.9, 0.42], 1.0],
    [28, 34, 'Horse latitudes', [0.2, -0.6], [0.2, 0.6], 0.38],
    [34, 62, 'Westerlies', [0.92, 0.38], [0.95, -0.3], 1.05],
    [62, 90, 'Polar easterlies', [-0.9, -0.4], [-0.9, 0.4], 0.7]
  ];
  function belt(lat) { var a = Math.abs(lat); for (var i = 0; i < BELTS.length; i++) if (a < BELTS[i][1]) return BELTS[i]; return BELTS[4]; }
  /* smooth blend across belt edges (3 degrees wide) */
  var ITCZ = 2.5; /* the calm belt sits a little north of the equator, so the wind belts are shifted north by this much */
  function wind(lon, lat0) {
    var lat = lat0 - ITCZ * Math.max(0, 1 - Math.abs(lat0) / 40), a = Math.abs(lat), b = belt(lat), i = BELTS.indexOf(b), s = lat >= 0 ? 3 : 4;
    var v = b[s].slice(), st = b[5];
    var lo = b[0], hi = b[1], w = 0, o = null;
    if (a - lo < 1.5 && i > 0) { o = BELTS[i - 1]; w = 0.5 - (a - lo) / 3; }
    else if (hi - a < 1.5 && i < BELTS.length - 1) { o = BELTS[i + 1]; w = 0.5 - (hi - a) / 3; }
    if (o) { v = [v[0] * (1 - w) + o[s][0] * w, v[1] * (1 - w) + o[s][1] * w]; st = st * (1 - w) + o[5] * w; }
    if (lat < -38 && lat > -60) st *= 1.2; /* the roaring forties */
    /* off Portugal and Morocco the wind usually blows from the north, down toward the Canary Islands (the northern edge of the trade winds) */
    if (lon > -22 && lon < -4 && lat0 > 26 && lat0 < 43) { var k = lat0 > 39 ? (43 - lat0) / 4 : 1; v = norm([v[0] * (1 - k) - 0.3 * k, v[1] * (1 - k) - 0.95 * k]); st = st * (1 - k) + 0.9 * k; return { v: v, s: st, belt: k > 0.5 ? 'Trade winds' : b[2] }; }
    return { v: norm(v), s: st, belt: b[2] };
  }
  /* currents: [west lon, east lon, south lat, north lat, toward, speed in degrees a day, name] */
  var CUR = [
    [-82, -78.5, 22.5, 30, [0, 1], 0.75, 'Gulf Stream'],
    [-80.5, -72.5, 30, 36, [0.5, 0.86], 0.6, 'Gulf Stream'],
    [-72, -50, 36, 42, [0.92, 0.38], 0.42, 'Gulf Stream'],
    [-50, -15, 42, 52, [0.95, 0.2], 0.22, 'North Atlantic Drift'],
    [-22, -9, 14, 35, [-0.42, -0.9], 0.24, 'Canary Current'],
    [-60, -22, 8, 22, [-1, 0], 0.28, 'North Equatorial Current'],
    [-85, -60, 11, 18, [-1, 0.12], 0.32, 'Caribbean Current'],
    [-32, 8, -6, 4, [-1, 0.05], 0.24, 'South Equatorial Current'],
    [-45, -33.5, -30, -6, [-0.3, -0.95], 0.28, 'Brazil Current'],
    [-64, -50, 43, 60, [0.15, -0.99], 0.28, 'Labrador Current'],
    [-86, -71, -45, -5, [0, 1], 0.3, 'Humboldt Current'],
    [-97, -86, 19, 28, [0.6, 0.6], 0.25, 'Loop Current']
  ];
  function current(lon, lat) {
    for (var i = 0; i < CUR.length; i++) { var c = CUR[i]; if (lon >= c[0] && lon <= c[1] && lat >= c[2] && lat <= c[3]) return { v: c[4], s: c[5], n: c[6] }; }
    return null;
  }
  return { PORTS: PORTS, MISSIONS: MISSIONS, SHIPS: SHIPS, BELTS: BELTS, CUR: CUR, wind: wind, current: current, belt: function (lat0) { return belt(lat0 - ITCZ * Math.max(0, 1 - Math.abs(lat0) / 40)); } };
})();

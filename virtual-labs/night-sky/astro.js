/* Night Sky Planetarium: sky math for Marble City, Oklahoma.
   Sun and Moon: low-precision formulas (about a degree or better).
   Planets: JPL approximate Keplerian elements, 1800-2050 (Standish), good to a fraction of a degree. */
(function () {
  var R = Math.PI / 180, D = 180 / Math.PI;
  function sn(x) { return Math.sin(x * R); } function cs(x) { return Math.cos(x * R); }
  function nrm(x) { x %= 360; return x < 0 ? x + 360 : x; }
  var A = {};
  A.LAT = 35.58; A.LON = -94.82; /* Marble City, OK */
  A.jd = function (ms) { return ms / 86400000 + 2440587.5; };
  A.lst = function (jd) { return nrm(280.46061837 + 360.98564736629 * (jd - 2451545) + A.LON); };
  A.altAz = function (ra, dec, lst) {
    var H = (lst - ra) * R, d = dec * R, p = A.LAT * R;
    var sa = Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(H);
    var alt = Math.asin(Math.max(-1, Math.min(1, sa)));
    var az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(H));
    return [alt * D, nrm(az * D)];
  };
  var EPS = 23.43928;
  function ecl2eq(lon, lat) {
    var ra = Math.atan2(sn(lon) * cs(EPS) - Math.tan(lat * R) * sn(EPS), cs(lon));
    var dec = Math.asin(sn(lat) * cs(EPS) + cs(lat) * sn(EPS) * sn(lon));
    return [nrm(ra * D), dec * D];
  }
  A.ecl2eq = ecl2eq;
  A.sun = function (jd) {
    var n = jd - 2451545, L = 280.460 + 0.9856474 * n, g = 357.528 + 0.9856003 * n;
    var lam = nrm(L + 1.915 * sn(g) + 0.020 * sn(2 * g));
    var q = ecl2eq(lam, 0); return { ra: q[0], dec: q[1], lon: lam, dist: 1.00014 - 0.01671 * cs(g) - 0.00014 * cs(2 * g) };
  };
  A.moon = function (jd) {
    var d = jd - 2451545;
    var L = 218.316 + 13.176396 * d, M = 134.963 + 13.064993 * d, F = 93.272 + 13.229350 * d, Dm = 297.850 + 12.190749 * d, Ms = 357.529 + 0.98560028 * d;
    var lon = L + 6.289 * sn(M) - 1.274 * sn(M - 2 * Dm) + 0.658 * sn(2 * Dm) - 0.186 * sn(Ms) - 0.059 * sn(2 * M - 2 * Dm) - 0.057 * sn(M - 2 * Dm + Ms) + 0.053 * sn(M + 2 * Dm) + 0.046 * sn(2 * Dm - Ms) + 0.041 * sn(M - Ms) - 0.035 * sn(Dm) - 0.031 * sn(M + Ms) + 0.214 * sn(2 * M);
    var lat = 5.128 * sn(F) + 0.281 * sn(M + F) + 0.278 * sn(M - F) + 0.173 * sn(2 * Dm - F);
    lon = nrm(lon); var q = ecl2eq(lon, lat), s = A.sun(jd);
    var el = nrm(lon - s.lon); /* 0 new, 180 full */
    return { ra: q[0], dec: q[1], lon: lon, phaseAngle: el, lit: (1 - cs(el)) / 2, waxing: el < 180 };
  };
  /* a, e, I, L, long.peri, long.node and their rates per century */
  var EL = {
    Mercury: [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    Venus: [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
    Earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
    Mars: [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    Jupiter: [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    Saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]
  };
  function helio(name, jd) {
    var e0 = EL[name], T = (jd - 2451545) / 36525, k = [];
    for (var i = 0; i < 6; i++) k[i] = e0[i] + e0[i + 6] * T;
    var a = k[0], e = k[1], I = k[2], Lm = k[3], wb = k[4], O = k[5], w = wb - O;
    var M = nrm(Lm - wb); if (M > 180) M -= 360;
    var E = M + (e * D) * sn(M);
    for (var j = 0; j < 8; j++) { var dE = (M - (E - (e * D) * sn(E))) / (1 - e * cs(E)); E += dE; if (Math.abs(dE) < 1e-7) break; }
    var xp = a * (cs(E) - e), yp = a * Math.sqrt(1 - e * e) * sn(E);
    var x = (cs(w) * cs(O) - sn(w) * sn(O) * cs(I)) * xp + (-sn(w) * cs(O) - cs(w) * sn(O) * cs(I)) * yp;
    var y = (cs(w) * sn(O) + sn(w) * cs(O) * cs(I)) * xp + (-sn(w) * sn(O) + cs(w) * cs(O) * cs(I)) * yp;
    var z = (sn(w) * sn(I)) * xp + (cs(w) * sn(I)) * yp;
    return [x, y, z];
  }
  A.helio = helio;
  var MAG = {
    Mercury: function (i) { return -0.42 + 0.038 * i - 0.000273 * i * i + 0.000002 * i * i * i; },
    Venus: function (i) { return -4.40 + 0.0009 * i + 0.000239 * i * i - 0.00000065 * i * i * i; },
    Mars: function (i) { return -1.52 + 0.016 * i; },
    Jupiter: function (i) { return -9.40 + 0.005 * i; },
    Saturn: function (i) { return -8.88 + 0.044 * i; }
  };
  A.PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
  A.planet = function (name, jd) {
    var p = helio(name, jd), E = helio('Earth', jd);
    var x = p[0] - E[0], y = p[1] - E[1], z = p[2] - E[2];
    var dist = Math.sqrt(x * x + y * y + z * z), r = Math.sqrt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2]), RE = Math.sqrt(E[0] * E[0] + E[1] * E[1] + E[2] * E[2]);
    var lon = nrm(Math.atan2(y, x) * D), lat = Math.asin(z / dist) * D;
    var q = ecl2eq(lon, lat);
    var ci = (r * r + dist * dist - RE * RE) / (2 * r * dist), i = Math.acos(Math.max(-1, Math.min(1, ci))) * D;
    var s = A.sun(jd), elong = Math.acos(Math.max(-1, Math.min(1, sn(s.dec) * sn(q[1]) + cs(s.dec) * cs(q[1]) * cs(s.ra - q[0])))) * D;
    return { ra: q[0], dec: q[1], lon: lon, dist: dist, r: r, mag: MAG[name](i) + 5 * Math.log10(r * dist), elong: elong };
  };
  /* Oklahoma clock time (Central, with daylight saving) to and from UTC milliseconds */
  function nthSunday(y, m, n) { var d = new Date(Date.UTC(y, m, 1)); var first = (7 - d.getUTCDay()) % 7 + 1; return first + 7 * (n - 1); }
  A.isDST = function (y, m, d, h) { /* local wall-clock date */
    var s = nthSunday(y, 2, 2), e = nthSunday(y, 10, 1);
    var v = m * 100000 + d * 100 + h, a = 2 * 100000 + s * 100 + 2, b = 10 * 100000 + e * 100 + 2;
    return v >= a && v < b;
  };
  A.localToUTC = function (y, m, d, minutes) { /* minutes after local midnight of y-m-d; may run past 24 hours */
    var w = new Date(Date.UTC(y, m, d) + minutes * 60000);
    var off = A.isDST(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), w.getUTCHours()) ? 5 : 6;
    return w.getTime() + off * 3600000;
  };
  A.offsetAt = function (ms) { /* hours behind UTC for an instant */
    var t = new Date(ms - 6 * 3600000);
    return A.isDST(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), t.getUTCHours()) ? 5 : 6;
  };
  A.localParts = function (ms) {
    var off = A.offsetAt(ms), t = new Date(ms - off * 3600000);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes(), dst: off === 5 };
  };
  window.ASTRO = A;
})();

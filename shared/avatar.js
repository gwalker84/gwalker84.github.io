/* Walker Labs avatars: each student builds one character and it follows them around Walker Labs
   (nameplates, leaderboards, the Live Class Quiz, Draw It, Science Dash, Typing Quest, game save boxes).
   All parts are simple drawings made for Walker Labs (no photos, no typing, no uploads), so there is nothing to check.

   The avatar is a short code like "a0517120304" (one letter or digit per part). It is saved:
   - on the device (localStorage wlAv, one per student), and
   - in Mr. Walker's results sheet ("Avatars" tab) once server file version 39 is in, so it follows the student
     to other computers and classmates and the teacher screens can see it.

   MW_AV.svg(code, size)      an <svg> string     MW_AV.mine()          this student's code ('' if none yet)
   MW_AV.image(code)          an <img> for canvas  MW_AV.open(opts)      the avatar maker (opts.done(code))
   MW_AV.find(name)           the code for a name on a nameplate or list (the student's own, or from the class list)
   MW_AV.loadClass()          fetches the class list (students: their hour; teacher pages: everyone) and paints nameplates
   Nameplates made by /shared/nameplates.js carry data-avn="name"; this file adds the avatar to them by itself.
   Events: "wlavatar" (this student's avatar changed), "wlavatars" (the class list arrived). */
(function () {
  if (window.MW_AV) return;
  var D = document, W = window;

  /* ---------------- parts ---------------- */
  var SKIN = ['#fde3cf', '#f6cfae', '#eab58c', '#d49a6a', '#b87a4b', '#945d35', '#6e4325', '#4a2c17'];
  var HAIRC = ['#1b1512', '#3b2516', '#6b4226', '#a0662f', '#d9a957', '#f1d38a', '#b5432a', '#8d8d8d', '#ece8df', '#3d6fd8', '#8a4fd6', '#2fae66', '#e0529c'];
  var TOPC = ['#2f6fde', '#e8701a', '#0b8a8f', '#6b4bd6', '#c92a2a', '#2e8b57', '#f2b632', '#ec6fa5', '#22304f', '#8a8f99', '#f4f6f8', '#18181b'];
  var BG = ['#cfe0ff', '#ffe3b8', '#c8f1e4', '#e3d8ff', '#ffd3d3', '#d7f5c2', '#fff3a6', '#ffd6ec', '#2a3a66', '#e9edf3'];
  var PARTS = [ /* key, label, count, option names */
    ['skin', 'Skin', SKIN.length],
    ['hair', 'Hair', 13, ['No hair', 'Short', 'Side part', 'Spiky', 'Curly', 'Puff', 'Long', 'Ponytail', 'Bun', 'Braids', 'Buzz cut', 'Bob', 'Head wrap']],
    ['hairc', 'Hair color', HAIRC.length],
    ['eyes', 'Eyes', 6, ['Dots', 'Round', 'Happy', 'Wink', 'Sleepy', 'Sparkle']],
    ['mouth', 'Mouth', 7, ['Smile', 'Grin', 'Laugh', 'Smirk', 'Surprised', 'Silly', 'Calm']],
    ['face', 'Face', 4, ['Plain', 'Freckles', 'Rosy cheeks', 'Freckles and rosy cheeks']],
    ['glasses', 'Glasses', 6, ['No glasses', 'Round glasses', 'Square glasses', 'Safety goggles', 'Sunglasses', 'Star glasses']],
    ['hat', 'Hat', 9, ['No hat', 'Beanie', 'Ball cap', 'Headphones', 'Hard hat', 'Bow', 'Flower', 'Graduation cap', 'Crown']],
    ['top', 'Top', 6, ['T-shirt', 'Hoodie', 'Lab coat', 'Jersey', 'Sweater', 'Collared shirt']],
    ['topc', 'Top color', TOPC.length],
    ['bg', 'Background', BG.length]
  ];
  var CNAMES = { skin: ['Light', 'Light beige', 'Tan', 'Golden', 'Medium brown', 'Brown', 'Dark brown', 'Deep brown'],
    hairc: ['Black', 'Dark brown', 'Brown', 'Auburn', 'Dark blond', 'Blond', 'Red', 'Gray', 'White', 'Blue', 'Purple', 'Green', 'Pink'],
    topc: ['Blue', 'Orange', 'Teal', 'Purple', 'Red', 'Green', 'Gold', 'Pink', 'Navy', 'Gray', 'White', 'Black'],
    bg: ['Sky', 'Peach', 'Mint', 'Lavender', 'Rose', 'Lime', 'Lemon', 'Bubblegum', 'Night', 'Cloud'] };
  var VER = 'a', LEN = PARTS.length;
  var DEF = { skin: 2, hair: 1, hairc: 1, eyes: 1, mouth: 0, face: 0, glasses: 0, hat: 0, top: 0, topc: 0, bg: 0 };

  function decode(code) {
    var o = {}, s = String(code || '');
    var ok = s.charAt(0) === VER && s.length === LEN + 1;
    PARTS.forEach(function (p, i) { var n = ok ? parseInt(s.charAt(i + 1), 36) : NaN; o[p[0]] = isFinite(n) && n >= 0 && n < p[2] ? n : DEF[p[0]]; });
    return o;
  }
  function encode(o) { return VER + PARTS.map(function (p) { var n = o[p[0]] | 0; if (n < 0 || n >= p[2]) n = DEF[p[0]]; return n.toString(36); }).join(''); }
  function valid(code) { return typeof code === 'string' && code.charAt(0) === VER && code.length === LEN + 1 && /^[0-9a-z]+$/.test(code) && encode(decode(code)) === code; }
  function random() {
    var o = {}; PARTS.forEach(function (p) { o[p[0]] = Math.floor(Math.random() * p[2]); });
    if (Math.random() < .55) o.glasses = 0; if (Math.random() < .5) o.hat = 0; if (o.hair === 0 && Math.random() < .6) o.hair = 1 + Math.floor(Math.random() * 11);
    return encode(o);
  }

  /* ---------------- drawing (viewBox 0 0 120 120) ---------------- */
  function shade(hex, f) { /* f < 0 darker, f > 0 lighter */
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function c(v) { v = f < 0 ? v * (1 + f) : v + (255 - v) * f; return Math.max(0, Math.min(255, Math.round(v))); }
    return '#' + ((1 << 24) + (c(r) << 16) + (c(g) << 8) + c(b)).toString(16).slice(1);
  }
  function light(hex) { var n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; }
  var INK = '#1d1a24', uid = 0;
  function P(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function S(d, col, w, extra) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2.4) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>'; }
  function C(x, y, r, fill, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function E(x, y, rx, ry, fill, extra) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra || '') + '/>'; }

  function hairBack(o, h) {
    switch (o.hair) {
      case 5: return C(60, 44, 37, h) + C(60, 44, 37, shade(h, -.15), ' fill-opacity=".25"');
      case 6: return P('M31 52C29 29 44 20 60 20C76 20 91 29 89 52L93 106L27 106Z', h);
      case 7: return P('M80 36C96 38 100 58 94 76C92 84 86 90 82 88C88 74 88 56 78 44Z', h) + E(80, 38, 5, 4, shade(h, -.3));
      case 8: return C(60, 21, 11, h) + S('M51 24Q60 29 69 24', shade(h, -.3), 1.6);
      case 9: var s = ''; [[36, 66], [35, 75], [34, 84], [33, 93], [84, 66], [85, 75], [86, 84], [87, 93]].forEach(function (q) { s += E(q[0], q[1], 5, 5.5, h) + S('M' + (q[0] - 4) + ' ' + (q[1] + 2) + 'Q' + q[0] + ' ' + (q[1] - 1) + ' ' + (q[0] + 4) + ' ' + (q[1] + 2), shade(h, -.3), 1.1); });
        return s + C(33, 99, 3, shade(h, -.25)) + C(87, 99, 3, shade(h, -.25));
      case 11: return P('M31 60C28 32 44 22 60 22C76 22 92 32 89 60C90 72 87 81 82 84L38 84C33 81 30 72 31 60Z', h);
      case 12: return P('M29 60C27 29 44 19 60 19C76 19 93 29 91 60C93 82 84 97 60 99C36 97 27 82 29 60Z', h) + S('M34 80Q60 92 86 80', shade(h, -.25), 1.6);
    }
    return '';
  }
  function hairFront(o, h) {
    var dk = shade(h, -.28);
    switch (o.hair) {
      case 1: return P('M35 58C33 34 46 24 61 24C77 24 88 35 85 58C83 48 80 42 74 39C66 44 52 44 44 40C39 44 36 50 35 58Z', h) + S('M48 33Q56 30 64 33', dk, 1.2, ' opacity=".6"');
      case 2: return P('M35 60C31 36 44 23 60 23C78 23 90 36 85 58C82 44 76 37 66 35C56 40 44 44 35 60Z', h) + S('M62 26Q66 30 66 35', dk, 1.4);
      case 3: return P('M35 56L33 38L41 40L42 26L50 33L55 20L61 31L68 20L71 33L79 26L79 39L87 38L85 56L80 44Q60 38 40 44Z', h);
      case 4: var s = ''; [[38, 44, 7], [42, 35, 8], [50, 29, 8.5], [60, 27, 9], [70, 29, 8.5], [78, 35, 8], [82, 44, 7], [36, 52, 5.5], [84, 52, 5.5]].forEach(function (q) { s += C(q[0], q[1], q[2], h); });
        return s + S('M46 33a4 4 0 0 1 6 0M58 29a4 4 0 0 1 6 0M70 33a4 4 0 0 1 6 0', dk, 1.2);
      case 5: return P('M35 56C36 40 46 34 60 34C74 34 84 40 85 56C80 46 72 42 60 42C48 42 40 46 35 56Z', h);
      case 6: return P('M35 56C34 34 46 25 60 25C74 25 86 34 85 56C78 44 70 38 60 37C54 42 44 46 35 56Z', h) + P('M35 56L31 100L40 100L40 64Z', h) + P('M85 56L89 100L80 100L80 64Z', h);
      case 7: case 8: return P('M35 56C34 35 46 26 60 26C74 26 86 35 85 56C80 44 72 38 60 38C48 38 40 44 35 56Z', h) + S('M44 33Q60 28 76 33', dk, 1.2, ' opacity=".6"');
      case 9: return P('M35 58C34 34 46 25 59 25L59 38C50 38 40 44 35 58Z', h) + P('M85 58C86 34 74 25 61 25L61 38C70 38 80 44 85 58Z', h);
      case 10: return P('M35 56C34 35 46 27 60 27C74 27 86 35 85 56C80 46 72 41 60 41C48 41 40 46 35 56Z', h, ' fill-opacity=".55"');
      case 11: return P('M34 53C34 32 46 24 60 24C74 24 86 32 86 53C78 46 42 46 34 53Z', h);
      case 12: return P('M35 52C35 34 46 27 60 27C74 27 85 34 85 52C78 42 70 38 60 38C50 38 42 42 35 52Z', h) + S('M40 40Q60 30 80 40', shade(h, .25), 1.4, ' opacity=".7"');
    }
    return '';
  }
  function top(o, t) {
    var dk = shade(t, -.22), lt = light(t), body = 'M12 122C14 100 30 91 48 89L72 89C90 91 106 100 108 122Z', s = '';
    switch (o.top) {
      case 0: s = P(body, t) + S('M50 89C52 96 68 96 70 89', dk, 2.2); break;
      case 1: s = P(body, t) + P('M38 92C40 80 80 80 82 92C74 100 46 100 38 92Z', dk) + S('M54 98L53 110M66 98L67 110', lt ? '#555' : '#fff', 1.8); break;
      case 2: s = P(body, '#f3f6f9') + P('M49 89L60 110L71 89Z', t) + S('M49 89L56 122M71 89L64 122', '#c6ced8', 2) + P('M80 104h12v8h-12z', 'none', ' stroke="#c6ced8" stroke-width="1.6"') + C(84, 103, 1.6, '#2f6fde'); break;
      case 3: s = P(body, t) + P('M50 89L60 100L70 89Z', lt ? '#22304f' : '#ffffff') + S('M26 100L34 96M94 100L86 96', lt ? '#22304f' : '#ffffff', 3) + S('M52 112h16', lt ? '#22304f' : '#ffffff', 3, ' opacity=".8"'); break;
      case 4: s = P(body, t) + E(60, 90, 13, 5, dk) + S('M24 108L32 103L40 108L48 103L56 108L64 103L72 108L80 103L88 108L96 103', lt ? '#ffffff' : shade(t, .35), 2); break;
      case 5: s = P(body, t) + P('M47 88L58 98L54 84Z', lt ? '#ffffff' : shade(t, .5)) + P('M73 88L62 98L66 84Z', lt ? '#ffffff' : shade(t, .5)) + C(60, 104, 1.6, dk) + C(60, 113, 1.6, dk); break;
    }
    return s;
  }
  function eyes(o) {
    var s = '';
    function dot(x) { return C(x, 57, 3.3, INK) + C(x + 1.1, 55.9, 1, '#fff'); }
    function round(x) { return E(x, 57, 5.2, 5.8, '#fff') + C(x + .4, 57.6, 3.2, INK) + C(x + 1.5, 56.2, 1.1, '#fff'); }
    function happy(x) { return S('M' + (x - 5) + ' 59Q' + x + ' 52 ' + (x + 5) + ' 59', INK, 2.6); }
    switch (o.eyes) {
      case 0: s = dot(50) + dot(70); break;
      case 1: s = round(50) + round(70); break;
      case 2: s = happy(50) + happy(70); break;
      case 3: s = round(50) + happy(70); break;
      case 4: s = E(50, 58, 5, 4, '#fff') + E(70, 58, 5, 4, '#fff') + C(50, 59, 2.6, INK) + C(70, 59, 2.6, INK) + S('M44.5 56.5h11M64.5 56.5h11', INK, 2.2); break;
      case 5: s = E(50, 57, 5.6, 6.4, '#fff') + E(70, 57, 5.6, 6.4, '#fff') + C(50.4, 58, 4.3, INK) + C(70.4, 58, 4.3, INK) + C(52, 55.6, 1.5, '#fff') + C(72, 55.6, 1.5, '#fff') + C(48.8, 60.3, .8, '#fff') + C(68.8, 60.3, .8, '#fff'); break;
    }
    return s;
  }
  function brows(o, h, sk) {
    var c = o.hair === 0 || o.hair === 12 ? shade(sk, -.45) : shade(h, -.15);
    if (o.eyes === 4) return S('M44 48.5h11M65 48.5h11', c, 2.2);
    return S('M44 48.5Q50 45 56 47.5M64 47.5Q70 45 76 48.5', c, 2.2);
  }
  function mouth(o) {
    var lip = '#a8324a';
    switch (o.mouth) {
      case 0: return S('M52 70Q60 77 68 70', INK, 2.4);
      case 1: return P('M50 69Q60 81 70 69Z', lip) + P('M51.5 69.5L68.5 69.5Q67.6 72.5 66 73.5L54 73.5Q52.4 72.5 51.5 69.5Z', '#fff');
      case 2: return P('M50 68Q60 86 70 68Z', '#5a1424') + P('M54 76Q60 72 66 76Q60 82 54 76Z', '#e86a86');
      case 3: return S('M53 72Q62 75 69 68', INK, 2.4);
      case 4: return E(60, 72, 3.6, 4.4, '#5a1424');
      case 5: return S('M51 70Q60 77 69 70', INK, 2.4) + P('M56 73Q60 82 64 73Z', '#e86a86');
      case 6: return S('M54 72h12', INK, 2.4);
    }
    return '';
  }
  function face(o, sk) {
    var s = '';
    if (o.face === 2 || o.face === 3) s += E(43, 66, 5, 3, '#ff7f96', ' opacity=".45"') + E(77, 66, 5, 3, '#ff7f96', ' opacity=".45"');
    if (o.face === 1 || o.face === 3) { var f = shade(sk, -.35); [[42, 63], [46, 65], [45, 61], [78, 63], [74, 65], [75, 61]].forEach(function (q) { s += C(q[0], q[1], .95, f); }); }
    return s;
  }
  function glasses(o, t) {
    var k = '#25222c';
    switch (o.glasses) {
      case 1: return C(50, 57, 7.5, 'none', ' stroke="' + k + '" stroke-width="2"') + C(70, 57, 7.5, 'none', ' stroke="' + k + '" stroke-width="2"') + S('M57.5 57h5M42.5 56L36 54M77.5 56L84 54', k, 2);
      case 2: return '<rect x="41" y="51" width="17" height="12" rx="3" fill="none" stroke="' + k + '" stroke-width="2.2"/><rect x="62" y="51" width="17" height="12" rx="3" fill="none" stroke="' + k + '" stroke-width="2.2"/>' + S('M58 56h4M41 55L36 54M79 55L84 54', k, 2.2);
      case 3: return S('M34 55h52', shade(t, -.15), 4) + '<rect x="39" y="48" width="42" height="17" rx="8" fill="#bfe9ff" fill-opacity=".55" stroke="#5a6b7a" stroke-width="2.2"/>' + S('M60 49v15', '#5a6b7a', 1.5) + S('M44 52l4-2', '#fff', 1.6, ' opacity=".9"');
      case 4: return P('M41 52h17v6q0 6-8 6t-9-6z', '#1b1b22') + P('M62 52h17v6q0 6-9 6t-8-6z', '#1b1b22') + S('M58 54h4M41 53L36 52M79 53L84 52', '#1b1b22', 2.2) + S('M44 55l4-2M65 55l4-2', '#fff', 1.2, ' opacity=".55"');
      case 5: var st = function (x) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.4 : 9.4; p.push((x + r * Math.cos(a)).toFixed(1) + ' ' + (57.5 + r * Math.sin(a)).toFixed(1)); } return 'M' + p.join('L') + 'Z'; };
        return P(st(50), '#ffd54a', ' fill-opacity=".35" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"') + P(st(70), '#ffd54a', ' fill-opacity=".35" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"') + S('M58 57h4', '#e0a800', 2);
    }
    return '';
  }
  function hat(o, t, h) {
    var dk = shade(t, -.25);
    switch (o.hat) {
      case 1: return P('M33 48C32 26 46 16 60 16C74 16 88 26 87 48Z', t) + '<rect x="31" y="42" width="58" height="10" rx="5" fill="' + dk + '"/>' + C(60, 15, 5.5, shade(t, .45)) + S('M40 34v6M48 28v12M56 25v15M64 25v15M72 28v12M80 34v6', dk, 1.2, ' opacity=".5"');
      case 2: return P('M34 46C34 25 46 18 60 18C74 18 86 25 86 46Z', t) + P('M32 45Q60 37 88 45Q93 51 86 52Q60 46 34 52Q27 51 32 45Z', dk) + C(60, 19, 2.6, dk) + S('M60 20v24', dk, 1.2, ' opacity=".5"');
      case 3: return S('M35 56C33 26 87 26 85 56', '#2b2b33', 4.5) + '<rect x="28" y="49" width="10" height="17" rx="4" fill="' + t + '" stroke="#2b2b33" stroke-width="2"/><rect x="82" y="49" width="10" height="17" rx="4" fill="' + t + '" stroke="#2b2b33" stroke-width="2"/>';
      case 4: return P('M34 44C34 24 46 17 60 17C74 17 86 24 86 44Z', '#f2b632') + '<rect x="27" y="41" width="66" height="8" rx="4" fill="#d69a10"/>' + S('M60 18v24', '#d69a10', 3) + S('M46 24q-6 8-6 18M74 24q6 8 6 18', '#ffd766', 1.6, ' opacity=".8"');
      case 5: return P('M70 30L58 22L58 36Z', '#ff4f8b') + P('M70 30L82 22L82 36Z', '#ff4f8b') + C(70, 29, 4, '#d63370');
      case 6: var f = ''; for (var i = 0; i < 5; i++) { var a = i * Math.PI * 2 / 5 - Math.PI / 2; f += C((78 + 5 * Math.cos(a)).toFixed(1), (33 + 5 * Math.sin(a)).toFixed(1), 4, '#ff8fb8'); } return f + C(78, 33, 3.2, '#ffd54a');
      case 7: return P('M38 36C38 30 82 30 82 36L82 42C82 46 38 46 38 42Z', '#22242c') + P('M60 18L100 28L60 38L20 28Z', '#2b2e38') + S('M60 28L88 32L88 46', '#f2b632', 2) + C(88, 47, 2.6, '#f2b632');
      case 8: return P('M38 40L40 20L50 30L60 14L70 30L80 20L82 40Z', '#f2b632', ' stroke="#c98c00" stroke-width="1.6" stroke-linejoin="round"') + C(60, 33, 3, '#e0475c') + C(48, 35, 2.2, '#3d8bfd') + C(72, 35, 2.2, '#2fae66');
    }
    return '';
  }
  function svg(code, size, label) {
    var o = decode(code), sk = SKIN[o.skin], h = HAIRC[o.hairc], t = TOPC[o.topc], b = BG[o.bg], id = 'wlav' + (++uid), z = size || 64;
    var x = '<svg class="wlav" viewBox="0 0 120 120" width="' + z + '" height="' + z + '" role="img" aria-label="' + (label || 'Avatar') + '" xmlns="http://www.w3.org/2000/svg" style="display:block">' +
      '<defs><clipPath id="' + id + '"><circle cx="60" cy="60" r="60"/></clipPath></defs><g clip-path="url(#' + id + ')">' +
      '<rect width="120" height="120" fill="' + b + '"/>' + (o.bg === 8 ? C(22, 22, 1.2, '#fff') + C(96, 30, 1.5, '#fff') + C(104, 80, 1, '#fff') + C(14, 70, 1, '#fff') : '') +
      hairBack(o, h) +
      '<rect x="51" y="74" width="18" height="18" rx="4" fill="' + shade(sk, -.12) + '"/>' + top(o, t) +
      (o.hair === 12 ? '' : C(35, 59, 6, sk) + C(85, 59, 6, sk) + C(35, 59, 3, shade(sk, -.15)) + C(85, 59, 3, shade(sk, -.15))) +
      E(60, 56, 25, 28, sk) + face(o, sk) + brows(o, h, sk) + eyes(o) + S('M58 64Q60 66 62 64', shade(sk, -.3), 1.8) + mouth(o) +
      hairFront(o, h) + glasses(o, t) + hat(o, t, h) + '</g></svg>';
    return x;
  }
  function url(code) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(code, 240).replace(/ role="img" aria-label="[^"]*"/, '')); }
  var IMG = {};
  function image(code) { if (!valid(code)) return null; if (!IMG[code]) { var i = new Image(); i.decoding = 'async'; i.src = url(code); IMG[code] = i; } return IMG[code]; }

  /* ---------------- who, and where it is saved ---------------- */
  var K = 'wlAv', CK = 'wlAvClass';
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function nm(v) { return String(v || '').toLowerCase().replace(/\(no pin\)/, '').replace(/[^a-z' -]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function short(n) { var p = String(n || '').trim().split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[p.length - 1].charAt(0).toUpperCase() + '.' : p[0]; }
  function stu() { try { var s = W.mwStudent && W.mwStudent.get ? W.mwStudent.get() : ls('mwStudent'); return s && s.name ? s : null; } catch (e) { return null; } }
  function skey(s) { return s ? nm(s.name) + '|' + (s.hour || '') : ''; }
  var TEACHER = /^\/(teacher|tests\/teacher|careers\/teacher|ela\/teacher|math\/teacher|geography\/teacher|virtual-labs\/teacher|parent|sub)\//.test(location.pathname);
  function store() { var v = ls(K); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function mine() { var s = stu(), all = store(), r = all[skey(s)]; if (!r && s && all['']) r = all['']; return r && valid(r.c) ? r.c : ''; }
  function setMine(code, pend) {
    var s = stu(), all = store(), k = skey(s); all[k] = { c: code, t: Date.now(), p: pend ? 1 : 0 };
    ls(K, all); try { W.dispatchEvent(new CustomEvent('wlavatar', { detail: { code: code } })); } catch (e) {}
    paint(true);
  }
  function surl() { return W.RESULTS_URL || ''; }
  function post(d) {
    var s = stu(); if (s && s.stok && !d.token) d.stok = s.stok;
    return fetch(surl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(function (r) { return r.json(); });
  }
  function needUrl(cb) { /* pages that don't load the results address get it from config.js */
    if (surl()) return cb(true);
    if (W.MW_PREVIEW === undefined && !D.querySelector('script[src*="/tests/shared/config.js"]')) { var sc = D.createElement('script'); sc.src = '/tests/shared/config.js'; D.head.appendChild(sc); }
    var n = 0; (function wait() { if (surl()) return cb(true); if (n++ > 24) return cb(false); setTimeout(wait, 250); })();
  }
  function teacherToken() { try { return sessionStorage.getItem('mwTeacherToken') || localStorage.getItem('mwTeacherToken') || ''; } catch (e) { return ''; } }
  var SRV = null; /* true: server file 39 answered; false: older server */
  function push(code) {
    var s = stu(); if (!s) return Promise.resolve(false);
    return new Promise(function (ok) {
      needUrl(function (has) {
        if (!has) return ok(false);
        post({ action: 'avSet', name: s.name, hour: s.hour || '', grade: s.grade || '', av: code }).then(function (j) {
          if (j && j.ok && j.v39) { SRV = true; var all = store(), r = all[skey(s)]; if (r && r.c === code) { r.p = 0; ls(K, all); } return ok(true); }
          if (j && j.preview) return ok(true);
          SRV = false; ok(false);
        }, function () { ok(false); });
      });
    });
  }
  var synced = false;
  function sync() { /* once a page: bring the avatar from the sheet, or send one saved while the sheet couldn't take it */
    var s = stu(); if (!s || synced || TEACHER) return; synced = true;
    var all = store(), k = skey(s), r = all[k];
    if (!r && all['']) { r = all[k] = { c: all[''].c, t: Date.now(), p: 1 }; delete all['']; ls(K, all); }
    if (r && r.p) { push(r.c); return; }
    try { var seen = JSON.parse(sessionStorage.getItem('wlAvSync') || 'null'); if (seen && seen.k === k && Date.now() - seen.at < 600000) return; } catch (e) {}
    needUrl(function (has) {
      if (!has) return;
      post({ action: 'avMine', name: s.name, hour: s.hour || '' }).then(function (j) {
        try { sessionStorage.setItem('wlAvSync', JSON.stringify({ k: k, at: Date.now() })); } catch (e) {}
        if (!j || !j.ok || !j.v39) { SRV = false; return; }
        SRV = true; var now = store(), cur = now[k];
        if (valid(j.av) && (!cur || (!cur.p && cur.c !== j.av))) { now[k] = { c: j.av, t: Date.now(), p: 0 }; ls(K, now); try { W.dispatchEvent(new CustomEvent('wlavatar', { detail: { code: j.av } })); } catch (e) {} paint(true); }
      }, function () {});
    });
  }

  /* ---------------- the class list: names → avatars ---------------- */
  var MAP = { full: {}, short: {}, first: {} }, classP = null;
  function setMap(list) {
    MAP = { full: {}, short: {}, first: {} };
    (list || []).forEach(function (x) {
      if (!x || !valid(x.av)) return;
      var f = nm(x.n), sh = nm(x.s || short(x.n)), fi = nm(String(x.n || '').split(' ')[0]);
      if (f && f !== sh) MAP.full[f] = x.av;
      MAP.short[sh] = MAP.short[sh] && MAP.short[sh] !== x.av ? '!' : x.av;
      MAP.first[fi] = MAP.first[fi] && MAP.first[fi] !== x.av ? '!' : x.av;
    });
  }
  function loadClass(force) {
    if (classP && !force) return classP;
    classP = new Promise(function (done) {
      var tok = TEACHER ? teacherToken() : '', s = stu();
      if (!tok && !s) { classP = null; return done(false); }
      var who = tok ? 't' : skey(s);
      try { var c = JSON.parse(sessionStorage.getItem(CK) || 'null'); if (!force && c && c.who === who && Date.now() - c.at < 300000) { setMap(c.list); paint(); try { W.dispatchEvent(new Event('wlavatars')); } catch (e) {} return done(true); } } catch (e) {}
      needUrl(function (has) {
        if (!has) { classP = null; return done(false); }
        post(tok ? { action: 'avClass', token: tok } : { action: 'avClass', name: s.name, hour: s.hour || '' }).then(function (j) {
          if (!j || !j.ok || !j.v39) { SRV = SRV || false; return done(false); }
          SRV = true; setMap(j.list);
          try { sessionStorage.setItem(CK, JSON.stringify({ who: who, at: Date.now(), list: j.list })); } catch (e) {}
          paint(); try { W.dispatchEvent(new Event('wlavatars')); } catch (e) {} done(true);
        }, function () { setTimeout(function () { classP = null; }, 20000); done(false); });
      });
    });
    return classP;
  }
  function find(name) {
    var n = nm(name); if (!n) return '';
    if (!TEACHER) {
      var s = stu(), m = mine();
      if (m && (n === 'you' || (s && (n === nm(s.name) || n === nm(short(s.name)) || n === nm(String(s.name).split(' ')[0]))))) return m;
    }
    var v = MAP.full[n] || MAP.short[n] || MAP.short[nm(short(name))] || (n.indexOf(' ') < 0 ? MAP.first[n] : '');
    return v && v !== '!' ? v : '';
  }

  /* ---------------- avatars on nameplates (/shared/nameplates.js) ---------------- */
  var css = '.np .np-av{display:inline-block;width:1.75em;height:1.75em;border-radius:50%;overflow:hidden;flex:none;box-shadow:0 0 0 2px #ffffffb0}.np .np-av svg{width:100%;height:100%}' +
    '.np[data-avd] .np-a{font-size:.78em;width:1.35em;height:1.35em;margin-left:-1.05em;align-self:flex-end;position:relative;background:#ffffffd0;box-shadow:0 1px 3px #0003}' +
    '.wlav-ov{position:fixed;inset:0;z-index:2147482500;background:rgba(8,14,30,.55);display:grid;place-items:center;padding:12px;font:16px/1.45 Lexend,system-ui,sans-serif;color-scheme:light dark}' +
    '.wlav-box{background:light-dark(#fff,#15213a);color:light-dark(#14203a,#e8eefc);border-radius:20px;width:min(760px,100%);max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);display:grid;grid-template-columns:230px minmax(0,1fr);overflow:hidden;box-shadow:0 20px 60px #0007}' +
    '.wlav-box *{box-sizing:border-box}.wlav-side{padding:20px 16px;background:light-dark(#f1f5fc,#101a30);display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}' +
    '.wlav-big svg{width:100%;height:100%}.wlav-side h2{margin:0;font:600 23px Fredoka,Lexend,sans-serif}.wlav-side p{margin:0;font-size:13.5px;color:light-dark(#526078,#a6b3cf)}.wlav-big{width:176px;height:176px;border-radius:50%;box-shadow:0 6px 18px #0003}' +
    '.wlav-main{display:flex;flex-direction:column;min-height:0;min-width:0}.wlav-tabs{display:flex;gap:6px;padding:12px 12px 8px;overflow-x:auto;flex:none;border-bottom:1px solid light-dark(#dbe2ee,#2b3a5c);scrollbar-width:thin}' +
    '.wlav-tabs button{flex:none;min-height:40px;padding:6px 13px;border-radius:999px;border:2px solid light-dark(#dbe2ee,#2b3a5c);background:transparent;color:inherit;font:600 14px Lexend,system-ui,sans-serif;cursor:pointer}' +
    '.wlav-tabs button[aria-selected=true]{background:#2f6fde;border-color:#2f6fde;color:#fff}' +
    '.wlav-grid{padding:12px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:10px;align-content:start;flex:1;min-height:0}' +
    '.wlav-grid button{border:3px solid transparent;background:light-dark(#f3f5fa,#0e1930);border-radius:16px;padding:6px;cursor:pointer;display:grid;place-items:center;gap:2px;color:inherit;font:600 11.5px Lexend,system-ui,sans-serif;min-height:76px}' +
    '.wlav-grid button svg{width:60px;height:60px}.wlav-grid button[aria-pressed=true]{border-color:#f2b632;background:light-dark(#fff6dc,#2c2610)}' +
    '.wlav-sw{width:54px;height:54px;border-radius:50%;box-shadow:inset 0 0 0 2px #0002}' +
    '.wlav-act{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;padding:10px 12px 12px;border-top:1px solid light-dark(#dbe2ee,#2b3a5c);flex:none;align-items:center}' +
    '.wlav-act .msg{margin-right:auto;font-size:13.5px;color:light-dark(#526078,#a6b3cf)}' +
    '.wlav-b{min-height:44px;padding:8px 16px;border-radius:12px;border:2px solid light-dark(#cfd8e6,#2b3a5c);background:transparent;color:inherit;font:600 15px Lexend,system-ui,sans-serif;cursor:pointer}' +
    '.wlav-b.pri{background:#f2b632;border-color:#f2b632;color:#231a00}' +
    '.wlav-ov :focus-visible{outline:3px solid #f2b632;outline-offset:2px}' +
    '@media (max-width:640px){.wlav-box{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}.wlav-side{flex-direction:row;padding:12px;text-align:left;gap:12px}.wlav-big{width:92px;height:92px;flex:none}.wlav-side h2{font-size:20px}.wlav-side .wlav-b{display:none}.wlav-grid{grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:8px}.wlav-grid button svg{width:50px;height:50px}.wlav-grid button{min-height:66px}}' +
    '@media print{.wlav-ov{display:none}}';
  function addCss() { if (D.getElementById('wlav-css')) return; var s = D.createElement('style'); s.id = 'wlav-css'; s.textContent = css; (D.head || D.documentElement).appendChild(s); }
  function paint(redo) {
    if (!D.body) return; addCss();
    var list = D.querySelectorAll(redo ? '.np[data-avn]' : '.np[data-avn]:not([data-avd])');
    for (var i = 0; i < list.length; i++) {
      var el = list[i], code = find(el.getAttribute('data-avn'));
      if (!code) { if (redo && el.hasAttribute('data-avd')) { el.removeAttribute('data-avd'); var o = el.querySelector('.np-av'); if (o) o.remove(); } continue; }
      if (el.getAttribute('data-avd') === code) continue;
      var old = el.querySelector('.np-av'); if (old) old.remove();
      var sp = D.createElement('span'); sp.className = 'np-av'; sp.setAttribute('aria-hidden', 'true'); sp.innerHTML = svg(code, 32);
      el.insertBefore(sp, el.firstChild); el.setAttribute('data-avd', code);
    }
  }
  var pt = null;
  function watch() {
    paint();
    try { new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { clearTimeout(pt); pt = setTimeout(function () { paint(); if (D.querySelector('.np[data-avn]')) loadClass(); }, 60); return; }
    }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
    if (D.querySelector('.np[data-avn]')) loadClass();
  }

  /* ---------------- the avatar maker ---------------- */
  var ov = null;
  function open(opts) {
    opts = opts || {}; addCss();
    if (ov) ov.remove();
    var cur = decode(opts.code || mine() || random()), tab = 'skin', was = D.activeElement, s = stu();
    ov = D.createElement('div'); ov.className = 'wlav-ov';
    ov.innerHTML = '<div class="wlav-box" role="dialog" aria-modal="true" aria-labelledby="wlavT">' +
      '<div class="wlav-side"><div class="wlav-big" data-big></div><div><h2 id="wlavT">' + (mine() ? 'Change your avatar' : 'Make your avatar') + '</h2>' +
      '<p>It shows on your nameplate, leaderboards, the Live Quiz and games.</p></div><button type="button" class="wlav-b" data-rand>🎲 Surprise me</button></div>' +
      '<div class="wlav-main"><div class="wlav-tabs" role="tablist" aria-label="Avatar parts">' + PARTS.map(function (p) { return '<button type="button" role="tab" data-tab="' + p[0] + '" aria-selected="false" aria-controls="wlavG">' + p[1] + '</button>'; }).join('') + '</div>' +
      '<div class="wlav-grid" id="wlavG" role="tabpanel" aria-label="Choices"></div>' +
      '<div class="wlav-act"><span class="msg" role="status" aria-live="polite">' + (s ? '' : 'Sign in so your avatar follows you to other computers.') + '</span>' +
      '<button type="button" class="wlav-b" data-rand2 title="Surprise me">🎲</button><button type="button" class="wlav-b" data-x>Cancel</button><button type="button" class="wlav-b pri" data-save>Save avatar</button></div></div></div>';
    D.body.appendChild(ov);
    var big = ov.querySelector('[data-big]'), grid = ov.querySelector('.wlav-grid'), msg = ov.querySelector('.msg');
    function draw() { big.innerHTML = svg(encode(cur), 176, 'Your avatar'); }
    function showTab() {
      [].forEach.call(ov.querySelectorAll('[data-tab]'), function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === tab)); });
      var p = PARTS.filter(function (x) { return x[0] === tab; })[0], h = '';
      for (var i = 0; i < p[2]; i++) {
        var o = {}; for (var k in cur) o[k] = cur[k]; o[tab] = i;
        var name = p[3] ? p[3][i] : (CNAMES[tab] || [])[i] || (p[1] + ' ' + (i + 1));
        var face = tab === 'bg' || tab === 'topc' || tab === 'hairc' || tab === 'skin'
          ? '<span class="wlav-sw" style="background:' + (tab === 'bg' ? BG : tab === 'topc' ? TOPC : tab === 'hairc' ? HAIRC : SKIN)[i] + '"></span>'
          : svg(encode(o), 60, '');
        h += '<button type="button" data-pick="' + i + '" aria-pressed="' + (cur[tab] === i) + '" aria-label="' + name + '" title="' + name + '">' + face + '</button>';
      }
      grid.innerHTML = h;
    }
    function close() { if (!ov) return; ov.remove(); ov = null; D.documentElement.style.overflow = ''; try { if (was && was.focus) was.focus(); } catch (e) {} }
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.closest('[data-x]')) { close(); if (opts.cancel) opts.cancel(); return; }
      var t = e.target.closest('[data-tab]'); if (t) { tab = t.getAttribute('data-tab'); showTab(); return; }
      var pk = e.target.closest('[data-pick]'); if (pk) { cur[tab] = +pk.getAttribute('data-pick'); draw(); [].forEach.call(grid.querySelectorAll('[data-pick]'), function (b) { b.setAttribute('aria-pressed', String(b === pk)); }); msg.textContent = ''; return; }
      if (e.target.closest('[data-rand],[data-rand2]')) { cur = decode(random()); draw(); showTab(); msg.textContent = '🎲 How about this one?'; return; }
      if (e.target.closest('[data-save]')) {
        var code = encode(cur), sv = e.target.closest('[data-save]'); sv.disabled = true;
        setMine(code, true);
        if (!stu()) { msg.textContent = '✅ Saved on this computer.'; setTimeout(function () { close(); if (opts.done) opts.done(code); }, 700); return; }
        msg.textContent = 'Saving…';
        push(code).then(function (ok) {
          msg.textContent = ok ? '✅ Saved! It follows you everywhere on Walker Labs.' : '✅ Saved on this computer. It will go to your other computers once Mr. Walker updates the Walker Labs sheet.';
          setTimeout(function () { close(); if (opts.done) opts.done(code); }, ok ? 900 : 2200);
        });
      }
    });
    ov.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.closest('[data-tab]')) {
        var ts = [].slice.call(ov.querySelectorAll('[data-tab]')), i = ts.indexOf(e.target.closest('[data-tab]')), n = ts[(i + (e.key === 'ArrowRight' ? 1 : ts.length - 1)) % ts.length];
        n.focus(); n.click(); e.preventDefault(); return;
      }
      if (e.key !== 'Tab') return;
      var f = [].filter.call(ov.querySelectorAll('button'), function (x) { return x.offsetParent !== null && !x.disabled; }); if (!f.length) return;
      if (e.shiftKey && D.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && D.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    D.documentElement.style.overflow = 'hidden';
    draw(); showTab();
    setTimeout(function () { var b = ov && ov.querySelector('[data-tab]'); if (b) b.focus(); }, 30);
  }

  /* a small "your avatar" button for pages: MW_AV.chip() → <button> with the avatar, or "Make your avatar" */
  function chip(size) {
    addCss(); var b = D.createElement('button'); b.type = 'button'; b.className = 'wlav-chip';
    function look() { var m = mine(); b.innerHTML = m ? svg(m, size || 40, 'Your avatar') : '<span aria-hidden="true" style="font-size:' + Math.round((size || 40) * .55) + 'px">🙂</span>'; b.title = m ? 'Change your avatar' : 'Make your avatar'; b.setAttribute('aria-label', b.title); }
    b.style.cssText = 'border:0;padding:0;background:transparent;cursor:pointer;border-radius:50%;display:inline-grid;place-items:center;width:' + (size || 40) + 'px;height:' + (size || 40) + 'px;flex:none';
    b.onclick = function () { open(); }; look(); addEventListener('wlavatar', look); addEventListener('mwstudent', look);
    return b;
  }

  W.MW_AV = { svg: svg, url: url, image: image, decode: decode, encode: encode, valid: valid, random: random, parts: PARTS,
    mine: mine, open: open, find: find, loadClass: loadClass, paint: paint, chip: chip, sync: sync, server: function () { return SRV; } };
  addEventListener('mwstudent', function () { synced = false; classP = null; paint(true); sync(); });
  addEventListener('storage', function (e) { if (e.key === K) paint(true); });
  function go() { watch(); sync(); }
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
})();

/* Prints the NP_PRICES line for the Apps Script from /shared/nameplates.js. Run: node tests/teacher/np-prices.js */
global.window = {}; global.document = { getElementById: () => 1 };
require("../../shared/nameplates.js");
const N = window.MW_NP, o = {};
const w = {};
N.animals.concat(N.bgs, N.borders, N.limited, N.badgeItems).forEach(i => { o[i.id] = i.price; if (i.season) { const x = N.season(i.season); w[i.id] = [x.start, x.end]; } });
console.log("const NP_PRICES = " + JSON.stringify(o) + ";");
console.log("const NP_WINDOWS = " + JSON.stringify(w) + "; /* limited-time items: [start MM-DD, end MM-DD] */");

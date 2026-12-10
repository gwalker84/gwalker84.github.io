/* Prints the NP_PRICES line for the Apps Script from /shared/nameplates.js. Run: node tests/teacher/np-prices.js */
global.window = {}; global.document = { getElementById: () => 1 };
require("../../shared/nameplates.js");
const N = window.MW_NP, o = {};
N.animals.concat(N.bgs, N.borders).forEach(i => { o[i.id] = i.price; });
console.log("const NP_PRICES = " + JSON.stringify(o) + ";");

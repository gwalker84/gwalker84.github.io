/* Thistlereach: companions stay close. Pets, pack animals, hirelings and summoned helpers each keep their own
   spot close behind you, keep up when you run or ride, don't chase fights far away from you, and hop back to
   you when they get stuck or left behind. Pets told to stay or guard still do that. */
(function () {
'use strict';
var TR = window.TR, G = TR.G;
var CP = TR.comp = {};
var LEASH = 7, HOP = 8, STUCK = 1.6;
TR.followWant = 0.45;
// spots behind you, mirrored by which way you face
var SLOTS = [[-1.1, 0.45], [-1.1, -0.6], [-1.9, 0], [-0.35, 1.05], [-0.35, -1.05], [-2.0, 0.95], [-2.0, -0.95], [-2.7, 0]];
function following(e) { var md = e.mode; return !md || md === 'follow'; }
function slotOf(e, p, m) {
  var list = TR.pets ? TR.pets().filter(function (q) { return following(q) && !q.ko; }) : [e], k = Math.max(0, list.indexOf(e)), s = SLOTS[k % SLOTS.length], dir = p.dir < 0 ? -1 : 1;
  var x = p.x + s[0] * dir, y = p.y + s[1];
  if (TR.solidAt(m, Math.floor(x), Math.floor(y)) || !TR.lineClear(m, p, { x: x, y: y })) { x = p.x; y = p.y; }
  return { x: x, y: y };
}
CP.slotOf = slotOf;
function playerSpeed(m, p) {
  var t = TR.TILE[TR.tileAt(m, Math.floor(p.x), Math.floor(p.y))] || {};
  return 4.3 * (t.fast || 1) * (t.slow || 1) * (TR.adv ? TR.adv.speedMult() : 1);
}
function hop(e, m, p) {
  var dir = p.dir < 0 ? -1 : 1, c = TR.clearSpot ? TR.clearSpot(m, p.x - dir, p.y + 0.5, 3) : null;
  if (c && Math.hypot(c.x - p.x, c.y - p.y) < 3.5) { e.x = c.x; e.y = c.y; } else { e.x = p.x; e.y = p.y; }
  e.path = null; e.stuckT = 0; e.lastD = 0;
  if (TR.dustAt) TR.dustAt(e.x, e.y);
}
var baseUP = TR.updatePet;
TR.updatePet = function (e, dt, m, p, moveBody) {
  if (!p || p.dead || e.ko || !following(e) || p.sailing) return baseUP.apply(this, arguments);
  var d = Math.hypot(e.x - p.x, e.y - p.y), fighting = G.now - (p.lastHit || -99) < 4 || (p.engage && p.engage.hp > 0);
  // don't chase a fight far away from you
  if (e.petTarget && (e.petTarget.hp <= 0 || Math.hypot(e.petTarget.x - p.x, e.petTarget.y - p.y) > LEASH)) { e.petTarget = null; e.path = null; }
  // left far behind, or stuck behind something: hop back to you
  if (d > HOP && !e.petTarget) { hop(e, m, p); return; }
  e.chkT = (e.chkT || 0) + dt;
  if (e.chkT >= 0.6) {
    if (!e.petTarget && d > 3 && e.lastD && e.lastD - d < 0.3) e.stuckT = (e.stuckT || 0) + e.chkT; else e.stuckT = 0;
    e.chkT = 0; e.lastD = d;
    if (e.stuckT >= STUCK) { hop(e, m, p); return; }
  }
  // walk to its own spot behind you, fast enough to keep up
  var s = slotOf(e, p, m), proxy = { x: s.x, y: s.y, dir: p.dir, dead: p.dead, engage: p.engage, lastHit: p.lastHit, sailing: p.sailing };
  var ps = playerSpeed(m, p), base = Math.max(e.M.spd || 0, 3.6), want = d > 2.5 ? Math.max(base, ps * 1.15) * (d > 6 ? 1.25 : 1) : base, f = want / (base * (d > 4 ? 1.25 : 1));
  var mb = f > 1.01 ? function (mm, ee, dx, dy, r, isMob) { return moveBody(mm, ee, dx * f, dy * f, r, isMob); } : moveBody;
  return baseUP.call(this, e, dt, m, proxy, mb);
};
CP.LEASH = LEASH; CP.HOP = HOP;
})();

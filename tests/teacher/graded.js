/* Graded or not graded, one place for every page.
   MW_GRADED.TYPES are the kinds of work that count as a grade unless Mr. Walker moves them.
   He can move any one assignment either way in the Gradebook. Those choices are saved with docSave
   as "unit:gb-graded" = { v:1, sci:{ "<assignment key>":1|0 }, ss:{...} } (1 = graded, 0 = not graded).
   Only assignment keys are saved, never names, because docGet is public (the parent page reads it).
   Moving an assignment changes nothing in the score rows: every score and every teacher change stays. */
(function () {
  var TYPES = ["Test", "Vocab test", "9 Weeks test", "Worksheet", "Vocab sheet", "Live quiz", "Grade", "Lesson sheet", "Question of the Day", "QOTD quiz", "Exit ticket", "Choice board", "Science fair"];
  var TESTS = ["Test", "Vocab test", "9 Weeks test", "Live quiz"];
  var KEY = "unit:gb-graded", DOC = { v: 1 }, LOADED = false;
  function apiOf(api) { return api || (window.TT && TT.api); }
  function clean(d) { var o = { v: 1 }; if (d && typeof d === "object") Object.keys(d).forEach(function (a) { if (a !== "v" && d[a] && typeof d[a] === "object") { o[a] = {}; Object.keys(d[a]).forEach(function (k) { var v = d[a][k]; if (v === 1 || v === 0 || v === true || v === false) o[a][k] = v ? 1 : 0; }); } }); return o; }
  async function load(api) {
    var f = apiOf(api); if (!f) return DOC;
    try { var j = await f({ action: "docGet", key: KEY }); if (j && j.ok) { DOC = clean(j.doc); LOADED = true; } } catch (e) { if (e && e.message === "signin") throw e; }
    return DOC;
  }
  function byType(type) { return TYPES.indexOf(type) >= 0; }
  /* own: 1 or 0 when Mr. Walker moved it, null when it follows its type */
  function own(area, key) { var m = DOC[area || "sci"]; if (!m) return null; return Object.prototype.hasOwnProperty.call(m, key) ? m[key] : null; }
  function isGraded(key, type, area) { var o = own(area, key); return o === null ? byType(type) : o === 1; }
  /* item from MW_XP.items(): key is its id (or title when it has no id) */
  function itemGraded(it, area) { return isGraded(it.id || it.title, it.type, area || it.area || "sci"); }
  /* move assignments: changes = [{ key, type, graded }]. Reads the saved choices again first so two open tabs don't undo each other. */
  async function set(area, changes, api) {
    var f = apiOf(api); if (!Array.isArray(changes)) changes = [changes];
    var fresh = DOC; try { var j = await f({ action: "docGet", key: KEY }); if (j && j.ok) fresh = clean(j.doc); } catch (e) { if (e && e.message === "signin") throw e; }
    var m = fresh[area] = fresh[area] || {};
    changes.forEach(function (c) { if (!c || !c.key) return; if (byType(c.type) === !!c.graded) delete m[c.key]; else m[c.key] = c.graded ? 1 : 0; });
    var r = await f({ action: "docSave", key: KEY, title: "Gradebook: graded and not graded", doc: fresh });
    if (!r || !r.ok) throw new Error(r && r.error === "big" ? "Too many moved assignments to save. Move some back first." : (r && r.error) || "Could not save");
    DOC = fresh; LOADED = true; return DOC;
  }
  window.MW_GRADED = { TYPES: TYPES, TESTS: TESTS, load: load, isGraded: isGraded, itemGraded: itemGraded, own: own, byType: byType, set: set, loaded: function () { return LOADED; }, doc: function () { return DOC; } };
})();

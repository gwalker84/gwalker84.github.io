/* Science Alchemy badges for My Progress (/labs/progress/).
   The game (/virtual-labs/science-alchemy/) sends one result row per finished unit (id "pr:alchemy:<unit>")
   and one per challenge item whose quick check was passed (id "pr:alchemy:ch-<item>"). Each row is worth 20 XP and Lab Coins. */
(function () {
  var U = [["🌍", "Earth Systems Alchemist", "earth", "Earth Systems & Weather"], ["🧬", "Life Science Alchemist", "life", "Life Science"], ["🗺️", "Geography Alchemist", "geo", "Geography"],
    ["🧪", "Energy & Matter Alchemist", "matter", "Energy & Matter"], ["🪐", "Space Science Alchemist", "space", "Space Science"], ["🔊", "Waves & Sound Alchemist", "waves", "Waves, Light & Sound"],
    ["⚙️", "Forces Alchemist", "forces", "Forces & Engineering"], ["🔬", "Science Practices Alchemist", "practices", "Science Practices"]];
  function reg() {
    if (!window.MW_XP || !MW_XP.addBadges) return false;
    MW_XP.addBadges(function (ctx) {
      var ids = {}; (ctx.rows || []).forEach(function (r) { ids[String(r.id || "")] = 1; });
      var ch = Object.keys(ids).filter(function (k) { return k.indexOf("pr:alchemy:ch-") === 0; }).length;
      var list = U.map(function (u) { return { icon: u[0], name: u[1], how: "Find every item in the " + u[3] + " unit of Science Alchemy.", got: !!ids["pr:alchemy:" + u[2]], group: "Science Alchemy" }; });
      list.push({ icon: "🎯", name: "Alchemy Quick Thinker", how: "Pass 3 Science Alchemy challenge quick checks.", got: ch >= 3, group: "Science Alchemy" });
      list.push({ icon: "⚗️", name: "Master Alchemist", how: "Pass all 12 Science Alchemy challenge quick checks.", got: ch >= 12, group: "Science Alchemy" });
      return list;
    });
    try { window.dispatchEvent(new Event("mwbadges")); } catch (e) {}
    return true;
  }
  if (!reg()) document.addEventListener("DOMContentLoaded", reg);
})();

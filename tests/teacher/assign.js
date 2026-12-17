/* Assign from anywhere: TA.open({ choices: [catalog items], hours: ["2nd"], students: [{name, hour}], heading })
   A catalog item looks like {k, y, a, g, t, s, h} (from /shared/catalog.js). Needs tt.js. */
(function () {
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  var HOURS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
  var ROSTER = null;
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function schoolDaysAhead(n) { var d = new Date(); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() > 0 && d.getDay() < 6) n--; } return ymd(d); }
  function dlg() {
    var d = document.getElementById("ta-dlg"); if (d) return d;
    d = document.createElement("dialog"); d.id = "ta-dlg";
    d.style.cssText = "border:0;border-radius:18px;padding:0;max-width:min(560px,94vw);width:100%;background:var(--card,#fff);color:var(--ink,#122326);box-shadow:0 20px 60px #0006";
    document.body.appendChild(d); return d;
  }
  async function open(o) {
    o = o || {}; var choices = (o.choices || []).filter(Boolean), D = dlg();
    if (!choices.length) { alert("Nothing to assign for that yet."); return; }
    if (!ROSTER) { try { var r = await TT.api({ action: "roster" }); ROSTER = r.ok ? r.roster : []; } catch (e) { ROSTER = []; } }
    var pre = o.hours || [], studs = o.students || [];
    var cnt = function (h) { return ROSTER.filter(function (s) { return s.hour === h; }).length; };
    D.innerHTML = '<form method="dialog" style="padding:20px;display:grid;gap:12px">' +
      '<h2 style="margin:0">📋 ' + esc(o.heading || "Assign") + '</h2>' +
      (choices.length > 1 ? '<label style="display:grid;gap:4px;font-weight:600">What to assign<select id="ta-c" style="min-height:42px">' + choices.map(function (c, i) { return '<option value="' + i + '">' + esc(c.t) + '</option>'; }).join("") + '</select></label>'
        : '<p style="margin:0;font-weight:600">' + esc(choices[0].t) + '</p>') +
      (studs.length ? '<div><b>Only these students</b> <span style="opacity:.7">(' + studs.length + ')</span><div id="ta-s" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">' + studs.map(function (s, i) { return '<label style="display:inline-flex;gap:6px;align-items:center;border:1px solid #ccd;border-radius:999px;padding:3px 10px"><input type="checkbox" data-s="' + i + '" checked style="width:18px;height:18px;min-height:0;margin:0">' + esc(s.name) + ' <small style="opacity:.7">' + esc(s.hour) + '</small></label>'; }).join("") + '</div></div>'
        : '<fieldset style="border:1px solid #ccd;border-radius:12px;padding:8px 12px"><legend style="font-weight:600;padding:0 4px">Hours</legend><div style="display:flex;flex-wrap:wrap;gap:8px 14px">' + HOURS.map(function (h) { return '<label style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-h="' + h + '"' + (pre.indexOf(h) >= 0 ? " checked" : "") + ' style="width:18px;height:18px;min-height:0;margin:0">' + h + (cnt(h) ? ' <small style="opacity:.6">(' + cnt(h) + ')</small>' : '') + '</label>'; }).join("") + '</div></fieldset>') +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label style="display:grid;gap:4px;font-weight:600">Shows up on<input type="date" id="ta-st" value="' + ymd(new Date()) + '"></label><label style="display:grid;gap:4px;font-weight:600">Due<input type="date" id="ta-du" value="' + schoolDaysAhead(2) + '"></label></div>' +
      '<label style="display:grid;gap:4px;font-weight:600">Note for students (optional)<input id="ta-n" maxlength="200" value="' + esc(o.note || "") + '"></label>' +
      '<p id="ta-m" style="margin:0;font-weight:600;min-height:1.3em" aria-live="polite"></p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="pri" type="button" id="ta-go">Assign</button><button value="x">Cancel</button></div></form>';
    D.showModal();
    document.getElementById("ta-go").onclick = async function () {
      var c = choices[choices.length > 1 ? Number(document.getElementById("ta-c").value) : 0];
      var hours = [].slice.call(D.querySelectorAll("[data-h]:checked")).map(function (x) { return x.dataset.h; });
      var who = [].slice.call(D.querySelectorAll("[data-s]:checked")).map(function (x) { return studs[x.dataset.s]; });
      var m = document.getElementById("ta-m");
      if (studs.length ? !who.length : !hours.length) { m.textContent = studs.length ? "Check at least one student." : "Pick at least one hour."; return; }
      var st = document.getElementById("ta-st").value, du = document.getElementById("ta-du").value;
      if (du && st && du < st) { m.textContent = "The due date is before the day it shows up."; return; }
      m.textContent = "Assigning…"; this.disabled = true;
      var type = { "Unit test": "Unit test", "Vocab test": "Vocab test", "Worksheet": "Worksheet", "Vocab sheet": "Vocab sheet", "Escape room": "Escape room", "Lab": "Lab", "Explorer": "Explorer", "Review": "Review", "Weekly quiz": "Weekly quiz", "Vocab quiz": "Vocab quiz" }[c.y] || "Link";
      var item = { title: c.t, type: type, area: c.a || "sci", link: c.h, key: c.k || "", grade: String(c.g || ""), hours: studs.length ? who.map(function (s) { return s.hour; }).filter(function (h, i, a) { return a.indexOf(h) === i; }) : hours,
        students: studs.length ? who.map(function (s) { return s.name; }) : [], start: st, due: du, note: document.getElementById("ta-n").value.trim() };
      try { var j = await TT.api({ action: "addAssignments", items: [item] }); if (!j.ok) throw new Error(j.error);
        m.textContent = "✓ Assigned. Students see it in My Assignments" + (st > ymd(new Date()) ? " on " + new Date(st + "T12:00").toLocaleDateString(undefined, { weekday: "long" }) : "") + ".";
        setTimeout(function () { D.close(); }, 1400); if (o.done) o.done(item);
      } catch (e) { this.disabled = false; if (e.message !== "signin") m.textContent = "Could not assign: " + e.message; }
    };
  }
  /* catalog helpers */
  function cat() { return window.MW_CAT || []; }
  function byKey(k) { return cat().find(function (c) { return c.k === k; }) || null; }
  function forStandard(std, area, grade) {
    var order = { "Worksheet": 1, "Review": 2, "Escape room": 3, "Explorer": 4, "Lab": 5, "Unit test": 6 };
    return cat().filter(function (c) { return order[c.y] && (!area || (c.a || "sci") === area) && (!grade || String(c.g) === String(grade)) && String(c.s || "").split(/,\s*/).indexOf(std) >= 0; })
      .sort(function (a, b) { return order[a.y] - order[b.y] || String(a.t).localeCompare(String(b.t), undefined, { numeric: true }); });
  }
  window.TA = { open: open, byKey: byKey, forStandard: forStandard };
})();

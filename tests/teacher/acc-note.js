/* Teacher-only reminder of student accommodations (from Teacher Page → Accommodations).
   ACCN.render(el, {hours:["3rd"]}) fills el with a small card. Never put this on a screen students see. */
(function () {
  if (window.ACCN) return;
  var ICON = { read: ["🔊", "Read aloud"], choices: ["✂️", "Fewer choices"], big: ["🔠", "Larger text"], space: ["↔️", "Extra spacing"], starters: ["✍️", "Sentence starters"], short: ["📝", "Shorter writing"], time: ["⏱", "Extended time"], calc: ["🧮", "Calculator"] };
  var HOURS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"], KEY = "mwAccList";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function list() {
    try { var c = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (c && Date.now() - c.t < 10 * 60 * 1000) return Promise.resolve(c.items); } catch (e) {}
    return TT.api({ action: "accList" }).then(function (j) {
      var items = j && j.ok ? (j.items || []).filter(function (x) { return x.s && Object.keys(x.s).length; }) : [];
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), items: items })); } catch (e) {}
      return items;
    }).catch(function () { return []; });
  }
  function tags(s) { return Object.keys(ICON).filter(function (k) { return s[k]; }).map(function (k) { return '<span title="' + ICON[k][1] + '" style="white-space:nowrap">' + ICON[k][0] + " " + (k === "choices" ? s.choices + " choices" : ICON[k][1]) + "</span>"; }).join(" · "); }
  window.ACCN = {
    list: list,
    render: function (el, o) {
      if (!el || !window.TT) return; o = o || {};
      list().then(function (items) {
        var hs = o.hours && o.hours.length ? o.hours : null;
        var mine = items.filter(function (x) { return !hs || hs.indexOf(x.hour) >= 0; }).sort(function (a, b) { return HOURS.indexOf(a.hour) - HOURS.indexOf(b.hour) || a.name.localeCompare(b.name); });
        if (!mine.length) { el.innerHTML = o.quiet ? "" : '<p class="sub" style="margin:0">No students ' + (hs ? "in " + esc(hs.join(", ")) + " " : "") + 'have accommodations set. <a href="/tests/teacher/accommodations/">Set them up →</a></p>'; return; }
        el.innerHTML = '<details ' + (o.open ? "open" : "") + ' style="border:2px solid #c77b00;border-radius:14px;padding:8px 14px;background:light-dark(#fff8e6,#2a2410)"><summary style="cursor:pointer;font-weight:700">🧩 ' + mine.length + " student" + (mine.length === 1 ? " has" : "s have") + " accommodations" + (hs ? " in " + esc(hs.join(", ")) : "") + ' <span style="font-weight:400;font-size:13px">(only you see this)</span></summary>' +
          '<div style="margin-top:6px;font-size:14px;line-height:1.7">' + mine.map(function (x) { return "<div><b>" + esc(x.name) + "</b> <span style=\"opacity:.75\">" + esc(x.hour) + "</span> — " + tags(x.s) + (x.note ? ' <i style="opacity:.8">(' + esc(x.note) + ")</i>" : "") + "</div>"; }).join("") +
          '<p style="margin:6px 0 0;font-size:13px">These turn on automatically for each student on worksheets and tests. <a href="/tests/teacher/accommodations/">Edit →</a></p></div></details>';
      });
    }
  };
})();

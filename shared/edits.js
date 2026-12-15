/* Teacher edits for worksheets and tests (made on Teacher Page → ✏️ Edit Worksheets & Tests).
   MWEDIT.ws(area, id) and MWEDIT.unit(id) look up a saved edit and copy it over the original
   before the page draws. If the server is slow or offline, the original is used after 2.5 seconds. */
(function () {
  function url(cb) {
    if (window.RESULTS_URL !== undefined) return cb(window.RESULTS_URL || "");
    var s = document.createElement("script"); s.src = "/tests/shared/config.js"; s.onload = function () { cb(window.RESULTS_URL || ""); }; s.onerror = function () { cb(""); }; document.head.appendChild(s);
  }
  function get(key) {
    return new Promise(function (done) {
      var t = setTimeout(function () { done(null); }, 2500);
      url(function (u) {
        if (!u) { clearTimeout(t); return done(null); }
        fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "docGet", key: key }) })
          .then(function (r) { return r.json(); }).then(function (j) { clearTimeout(t); done(j && j.ok && j.doc ? j.doc : null); })
          .catch(function () { clearTimeout(t); done(null); });
      });
    });
  }
  function merge(o, doc) { if (!o || !doc) return; Object.keys(doc).forEach(function (k) { if (k !== "id" && k !== "g" && k !== "std" && k !== "n") o[k] = doc[k]; }); o._edited = true; }
  window.MWEDIT = {
    get: get,
    ws: function (area, id) { return get("ws:" + area + ":" + id).then(function (doc) { merge((window.WS || []).find(function (w) { return w.id === id; }), doc); }); },
    unit: function (id) { if (!id) return Promise.resolve(); return get("unit:" + id).then(function (doc) { merge((window.UNITS || []).find(function (u) { return u.id === id; }), doc); }); }
  };
})();

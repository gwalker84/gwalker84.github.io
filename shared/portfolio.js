/* Walker Labs Student Portfolios (window.MW_PF). Used by /labs/portfolio/ and /tests/teacher/portfolios/.
   A portfolio is { v:1, about, goal, proud, share, at, picks:[{k, src:"work"|"journal", title, type, area, score, date, std[], a, why, learned, tnote, h}] }.
   It is always kept on this device (localStorage "wlPortfolio", one per student). When the results server has the
   version 32 file (ver answers pf:true), it is also saved to the "Portfolios" tab, so it follows the student to any device. */
(function () {
  if (window.MW_PF) return;
  var KEY = 'wlPortfolio', MAX = 10, VER = 'wlPfVer';
  function nk(n) { var p = String(n || '').toLowerCase().replace(/[^a-z' -]/g, ' ').trim().split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[p.length - 1] : p[0] || ''; }
  function sk(s) { return s ? nk(s.name) + '|' + String(s.hour || '') : ''; }
  function all() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function blank() { return { v: 1, about: '', goal: '', proud: '', share: true, at: 0, picks: [] }; }
  function norm(d) { var b = blank(); if (!d || typeof d !== 'object') return b; Object.keys(b).forEach(function (k) { if (d[k] != null) b[k] = d[k]; }); b.picks = Array.isArray(d.picks) ? d.picks.slice(0, MAX) : []; b.share = d.share !== false; return b; }
  function local(s) { return norm(all()[sk(s)]); }
  function keep(s, doc) { var m = all(); m[sk(s)] = doc; try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }
  function url() { return window.RESULTS_URL || ''; }
  function post(d) { return fetch(url(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(function (r) { return r.json(); }); }
  /* does the server have version 32? cached for 10 minutes in this tab */
  function server() {
    if (!url() || window.MW_PREVIEW) return Promise.resolve(false);
    try { var c = JSON.parse(sessionStorage.getItem(VER) || 'null'); if (c && Date.now() - c.at < 600000) return Promise.resolve(c.pf); } catch (e) {}
    return post({ action: 'ver' }).then(function (j) { var pf = !!(j && j.ok && j.pf); try { sessionStorage.setItem(VER, JSON.stringify({ pf: pf, at: Date.now() })); } catch (e) {} return pf; }).catch(function () { return false; });
  }
  /* load: the newer of the device copy and the server copy. Answers {doc, on (server saving on), note, noteAt} */
  function load(s) {
    var mine = local(s);
    return server().then(function (on) {
      if (!on) return { doc: mine, on: false, note: '' };
      return post({ action: 'pfGet', name: s.name, hour: s.hour }).then(function (j) {
        if (!j || !j.ok) return { doc: mine, on: false, note: '', error: j && j.error };
        var srv = j.doc ? norm(j.doc) : null, doc = srv && (srv.at || 0) > (mine.at || 0) ? srv : mine;
        if (doc === srv) keep(s, srv);
        return { doc: doc, on: true, note: j.note || '', noteAt: j.noteAt || '', behind: !srv || (mine.at || 0) > (srv.at || 0) };
      }).catch(function () { return { doc: mine, on: false, note: '', offline: true }; });
    });
  }
  /* save on this device right away; then to the server when it has version 32. Answers {device:true, server:true|false|null} */
  function save(s, doc) {
    doc = norm(doc); doc.at = Date.now(); keep(s, doc);
    return server().then(function (on) {
      if (!on) return { device: true, server: null };
      return post({ action: 'pfSave', name: s.name, hour: s.hour, grade: s.grade || '', doc: doc })
        .then(function (j) { return { device: true, server: !!(j && j.ok), error: j && !j.ok ? j.error : '' }; })
        .catch(function () { return { device: true, server: false, error: 'offline' }; });
    });
  }
  /* a pick made from a result item (MW_XP.items) or a journal entry */
  function fromItem(it) { return { k: 'w:' + it.id, src: 'work', title: it.title || 'Untitled', type: it.type || '', area: it.area || 'sci', score: it.best == null ? '' : Math.round(it.best), date: it.last || '', std: (it.std || []).slice(0, 6), a: '', why: '', learned: '', tnote: it.note || '', h: '' }; }
  function fromJournal(k, v) { var kind = v.k || (k.indexOf('note:') === 0 ? 'note' : k.indexOf('enc:') === 0 ? 'word' : 'lab');
    return { k: 'j:' + k, src: 'journal', title: v.t || 'Untitled', type: kind === 'note' ? 'My discovery' : kind === 'word' ? 'Saved word' : 'Lab explanation', area: 'sci', score: '', date: v.at ? new Date(v.at).toISOString() : '', std: (v.s || []).slice(0, 6), a: String(v.a || '').slice(0, 1200), why: '', learned: '', tnote: '', h: kind === 'lab' ? k : v.h || '' }; }
  var AREA = { sci: 'Science', ss: 'Social Studies', ela: 'ELA', math: 'Math', car: 'Careers' };
  var ICON = { 'Test': '✅', 'Unit test': '✅', 'Vocab test': '📖', '9 Weeks test': '🏆', 'Worksheet': '📄', 'Vocab sheet': '📝', 'Lab': '🔬', 'Explorer': '🔭', 'Escape room': '🔐', 'Live quiz': '🎯', 'Lesson sheet': '📘', 'Exit ticket': '🎟️', 'Choice board': '🧩', 'Question of the Day': '❓', 'QOTD quiz': '❓', 'Game': '🎮', 'Lab explanation': '🔬', 'My discovery': '✏️', 'Saved word': '📚' };
  function icon(t) { return ICON[t] || '⭐'; }
  window.MW_PF = { MAX: MAX, nk: nk, key: sk, local: local, keep: keep, load: load, save: save, server: server, norm: norm, blank: blank, fromItem: fromItem, fromJournal: fromJournal, AREA: AREA, icon: icon };
})();

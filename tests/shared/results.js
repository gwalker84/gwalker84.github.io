/* Sends graded test results to the teacher's Google Sheet. When the Wi-Fi is down, the outbox in config.js keeps the score on this device
   and sends it when the connection is back (the answer then says queued). Scores the server turns down are kept here and retried on the next page load. */
{
const Q = "sciTestQueue";
/* work signals for the teacher's AI Use Signals page: time, pastes and typing counts, never the text itself */
if (!window.MW_SIG && !document.querySelector('script[src="/shared/work-signals.js"]')) { const s = document.createElement("script"); s.src = "/shared/work-signals.js"; (document.head || document.documentElement).appendChild(s); }
const url = () => window.RESULTS_URL || "";
const readQ = () => { try { return JSON.parse(localStorage.getItem(Q) || "[]"); } catch (e) { return []; } };
/* if the device is out of room, drop the writing replays first, then the counts, so the score itself is never lost */
const writeQ = q => { q = q.slice(-50); for (const strip of [[], ["rp"], ["rp", "sig"]]) { try { strip.forEach(k => q.forEach(d => { delete d[k]; })); localStorage.setItem(Q, JSON.stringify(q)); return; } catch (e) {} } };
async function post(d) {
  const r = await fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || "not saved");
  return j;
}
/* a perfect worksheet earns a bonus fish for the student's aquarium */
function fishToast(f) {
  try { localStorage.setItem("mwNewFish", f.id); } catch (e) {}
  const show = () => {
    const F = window.MW_FISH, fi = F && F.info(f.fish), el = document.createElement("div");
    el.setAttribute("role", "status");
    el.style.cssText = "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:99;background:#0d2a44;color:#fff;border-radius:16px;padding:12px 16px;box-shadow:0 8px 30px #0006;display:flex;gap:12px;align-items:center;max-width:92vw;font:600 16px Lexend,system-ui,sans-serif";
    el.innerHTML = (fi ? F.svg(fi, 56) : "🐟") + '<div>Perfect score! Bonus fish: <b style="color:' + (fi ? fi.qc : "#fff") + '">' + (fi ? fi.name + " (" + fi.qn + ")" : "a new fish") + '</b><br><a href="/labs/progress/?tab=aq" style="color:#9fd8ff">See it in your aquarium →</a></div><button aria-label="Close" style="all:unset;cursor:pointer;font-size:22px;padding:0 6px">×</button>';
    el.querySelector("button").onclick = () => el.remove(); document.body.appendChild(el); setTimeout(() => el.remove(), 15000);
  };
  if (window.MW_FISH) show(); else { const s = document.createElement("script"); s.src = "/shared/fish.js"; s.onload = show; s.onerror = show; document.head.appendChild(s); }
}
window.sendResult = async function (d) {
  if (!url()) return "off";
  d.area = d.area || (/ELA/.test(String(d.grade || "")) ? "ela" : / Math/.test(String(d.grade || "")) ? "math" : /Geography|U\.S\. History|SS Vocab/.test(String(d.grade || "")) ? "ss" : "sci");
  d.sid = d.sid || Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  /* Test Lock Mode: how many times the student left the test goes on the results as a note */
  if (window.MW_TESTLOCK && window.MW_TESTLOCK.on() && !/^sheet:/.test(String(d.id || ""))) { try { const n = window.MW_TESTLOCK.note(); if (n) { let m = String(d.missed || ""); if (m.length + n.length + 3 > 200) m = m.slice(0, Math.max(0, 196 - n.length)) + "…"; d.missed = m + (m ? " · " : "") + n; } window.MW_TESTLOCK.clear(); } catch (e) {} }
  if (window.MW_SIG && !d.sig && !/^lab-/.test(d.sid)) { try { d.sig = window.MW_SIG.take(); const rp = window.MW_SIG.replay(); if (rp) d.rp = rp; window.MW_SIG.reset(); } catch (e) {} }
  try { const j = await post(d); if (j && j.queued) return "queued"; window.MW_LAST_RESULT = j; if (j && j.fish) fishToast(j.fish); return "saved"; }
  catch (e) { const q = readQ(); q.push(d); writeQ(q); return "queued"; }
};
async function flush() {
  if (!url()) return;
  const q = readQ(); if (!q.length) return;
  const left = [];
  for (const d of q) { try { await post(d); } catch (e) { left.push(d); } }
  writeQ(left);
}
window.addEventListener("load", () => setTimeout(flush, 1500));
window.addEventListener("online", () => setTimeout(flush, 2000));
window.resultStatusText = s => ({
  saved: "✓ Your score was saved for Mr. Walker.",
  queued: "📶 No Wi-Fi right now. Your score is saved on this device and will send to Mr. Walker by itself when the Wi-Fi is back.",
  off: ""
}[s] || "");
}

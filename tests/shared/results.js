/* Sends graded test results to the teacher's Google Sheet. Scores that fail to send are kept and retried on the next test page load. */
{
const Q = "sciTestQueue";
const url = () => window.RESULTS_URL || "";
const readQ = () => { try { return JSON.parse(localStorage.getItem(Q) || "[]"); } catch (e) { return []; } };
const writeQ = q => { try { localStorage.setItem(Q, JSON.stringify(q.slice(-50))); } catch (e) {} };
async function post(d) {
  const r = await fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || "not saved");
}
window.sendResult = async function (d) {
  if (!url()) return "off";
  d.area = d.area || (/ELA/.test(String(d.grade || "")) ? "ela" : / Math/.test(String(d.grade || "")) ? "math" : /Geography|U\.S\. History|SS Vocab/.test(String(d.grade || "")) ? "ss" : "sci");
  d.sid = d.sid || Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  try { await post(d); return "saved"; }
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
window.resultStatusText = s => ({
  saved: "✓ Your score was saved for Mr. Walker.",
  queued: "Your score could not be sent right now. It will try again the next time you open a test. Copy your results to be safe.",
  off: ""
}[s] || "");
}

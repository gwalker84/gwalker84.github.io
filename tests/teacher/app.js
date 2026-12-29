/* Teacher page app, shared by the Science and Social Studies teacher pages. Set window.TP before loading. */
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const TP=window.TP||{area:"sci",tests:"../",other:"../../geography/teacher/",otherName:"Social Studies"};
const AREA=TP.area,TK="mwTeacherToken",SK="mwKeys_"+AREA;
let PW="",ROWS=[],ME=null;
let K=null,tab="all";
async function unlock(pw){
  const E=window.ENC;
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:b64(E.salt),iterations:E.it,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64(E.iv)},key,b64(E.ct));
  return new TextDecoder().decode(pt);
}
const qList=(items,start=1)=>`<ol start="${start}">${items.map(([q,a])=>`<li><span>${esc(q)}</span><br><b>${esc(a)}</b></li>`).join("")}</ol>`;
function unitHtml(u){
  const link=`${TP.tests}take/?u=${encodeURIComponent(u.id)}&m=test`;
  return `<section class="card k"><h2>${esc(u.t)}</h2><p class="std">${u.g}th Grade ${({geo:"Geography",ush:"U.S. History",vocab:"Science Vocabulary",ssvocab:"Social Studies Vocabulary",ela:"ELA",elavocab:"ELA Vocabulary",math:"Math",mathvocab:"Math Vocabulary"})[u.subj]||"Science"} · ${esc(u.s)} · <a class="links" href="${link}">Open test</a></p>
  <h3>Multiple choice (6 pts each)</h3>${qList(u.mc)}
  <h3>Fill in the blank (8 pts each)</h3>${qList(u.fib,11)}
  <h3>Bonus (+10)</h3>${qList([u.bonus])}</section>`;
}
function cellHtml(c){
  return `<section class="card k"><h2>${esc(c.t)}</h2><p class="std">6th Grade · ${esc(c.s)} · <a class="links" href="${TP.tests}cell-labeling/">Open test</a></p>
  <div class="lab"><div><h3>Plant cell labels (2 pts each)</h3><ol>${c.plant.map(x=>`<li><b>${esc(x)}</b></li>`).join("")}</ol></div>
  <div><h3>Animal cell labels (2 pts each)</h3><ol>${c.animal.map(x=>`<li><b>${esc(x)}</b></li>`).join("")}</ol></div></div>
  <h3>Multiple choice (4 pts each)</h3>${qList(c.mc)}
  <h3>Fill in the blank (4 pts each)</h3>${qList(c.fib,11)}
  <h3>Bonus (+10)</h3>${qList([c.bonus])}</section>`;
}
function render(){
  const T=AREA==="ela"||AREA==="math"?[["all","All"],["5","5th"],["6","6th"],["7","7th"],["8","8th"]].concat(AREA==="ela"?[["vocab","Vocab"]]:[]):AREA==="ss"?[["all","All"],["us5","5th U.S. History"],["geo6","6th Geography"],["geo7","7th Geography"],["us8","8th U.S. History"],["ssvocab","Vocab"]]:[["all","All"],["5","5th"],["6","6th"],["7","7th"],["8","8th"],["vocab","Vocab"]];
  $("tabs").innerHTML=T.map(([v,n])=>`<button data-t="${v}" class="${tab===v?"on":""}">${n}${/^[5-8]$/.test(v)?" Grade":""}${v==="all"?"s":""}</button>`).join("");
  const SF={geo6:u=>u.subj==="geo"&&u.g==="6",geo7:u=>u.subj==="geo"&&u.g==="7",us5:u=>u.subj==="ush"&&u.g==="5",us8:u=>u.subj==="ush"&&u.g==="8",vocab:u=>u.subj==="vocab"||u.subj===AREA+"vocab",ssvocab:u=>u.subj==="ssvocab"};
  const us=K.units.filter(u=>tab==="all"||(SF[tab]?SF[tab](u):((!u.subj||u.subj===AREA)&&u.g===tab)));
  $("list").innerHTML=(K.cell&&(tab==="all"||tab==="6")?cellHtml(K.cell):"")+us.map(unitHtml).join("");
}
function show(json){K=JSON.parse(json);$("gate").hidden=true;$("app").hidden=false;render();if(TP.start)setTimeout(()=>view(TP.start),0);else view("res")}
function view(v){["ros","asg","allv","ben","pac","att","qotd"].forEach(k=>{const b=$("v"+k[0].toUpperCase()+k.slice(1));if(b)b.classList.toggle("on",v===k);if($(k))$(k).hidden=v!==k});if(v==="ros")rosterView();if(v==="asg")asgView();if(v==="allv")allView(true);if(v==="ben")benchView();if(v==="pac")pacingView();if(v==="att")attView();if(v==="qotd")qotdView();$("vLive").classList.toggle("on",v==="live");$("live").hidden=v!=="live";if(v==="live")liveView();else liveStop();$("vRes").classList.toggle("on",v==="res");$("vKey").classList.toggle("on",v==="key");$("vAdm").classList.toggle("on",v==="adm");$("res").hidden=v!=="res";$("keys").hidden=v!=="key";$("adm").hidden=v!=="adm";if(v==="res")results();if(v==="adm")admin()}
$("vRes").addEventListener("click",()=>view("res"));$("vLive").addEventListener("click",()=>view("live"));$("vKey").addEventListener("click",()=>view("key"));$("vAdm").addEventListener("click",()=>view("adm"));$("vRos").addEventListener("click",()=>view("ros"));$("vAsg").addEventListener("click",()=>view("asg"));if($("vAllv"))$("vAllv").addEventListener("click",()=>view("allv"));$("vBen").addEventListener("click",()=>view("ben"));$("vAtt").addEventListener("click",()=>view("att"));if($("vQotd"))$("vQotd").addEventListener("click",()=>view("qotd"));$("vPac").addEventListener("click",()=>view("pac"));
const URL_=window.RESULTS_URL||"";
const setupHtml=()=>`<section class="card"><h2>Score saving is not connected</h2><p>Ask Claude to connect this page to your Google Sheet.</p></section>`;
function wireSetup(){}
const dayKey=iso=>{const d=new Date(iso);return isNaN(d)?"":d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const dayLabel=k=>{const [y,m,d]=k.split("-").map(Number);const o={weekday:"short",month:"short",day:"numeric"};if(y!==new Date().getFullYear())o.year="numeric";return new Date(y,m-1,d).toLocaleDateString(undefined,o)};
const fmt=iso=>{const d=new Date(iso);return isNaN(d)?esc(iso):d.toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})};
async function results(){
  const R=$("res");
  if(!PW){R.innerHTML=`<section class="card"><h2>Sign in again</h2><p>Click <b>Sign out</b>, then sign in again to see results.</p></section>`;return}
  if(!URL_){R.innerHTML=setupHtml();wireSetup();return}
  R.innerHTML=`<p class="sub">Loading results…</p>`;
  try{const j=await api({action:"results",area:AREA});
    if(!j.ok){if(j.error==="signin"){signOut("Your sign-in expired. Please sign in again.");return}R.innerHTML=`<section class="card"><h2>Could not open results</h2><p>${j.error==="access"?"Your account does not have access to these results.":esc(j.error)}</p></section>`;return}
    ROWS=j.rows.slice().reverse();table();loadRoster().then(()=>{if(VIEW==="miss"&&$("tw"))fill()}).catch(()=>{});}
  catch(e){R.innerHTML=`<section class="card"><h2>Could not reach your Google Sheet</h2><p>Check your internet connection, then try again.</p><button class="pri" id="retry">Try again</button></section>`;$("retry").addEventListener("click",results)}
}
function opts(vals,all){return `<option value="">${all}</option>`+[...new Set(vals)].filter(Boolean).sort().map(v=>`<option>${esc(v)}</option>`).join("")}
const typeOf=x=>{const i=String(x.id||"");return i.startsWith("lab:")?"Lab":i.startsWith("esc:")?"Escape room":i.startsWith("sheet:")?"Vocab sheet":i.startsWith("ws:")?"Worksheet":"Test"};
const num=v=>v===""||v==null||isNaN(Number(v))?null:Number(v);
let VIEW="list";
let RO={roster:[],seen:[],loaded:false},AS={items:[],loaded:false};
function table(){
  const R=$("res");
  R.innerHTML=`<div class="filters">
   <label>Date<select id="fd"><option value="">All dates</option>${[...new Set(ROWS.map(r=>dayKey(r.at)).filter(Boolean))].sort().reverse().map(k=>`<option value="${k}">${esc(dayLabel(k))}</option>`).join("")}</select></label>
   <label>Type<select id="fy"><option value="">All work</option><option>Test</option><option>Lab</option><option>Escape room</option><option>Vocab sheet</option><option>Worksheet</option></select></label>
   <label>Grade<select id="fg">${opts(ROWS.map(r=>String(r.grade)),"All grades")}</select></label>
   <label>Activity<select id="ft">${opts(ROWS.map(r=>r.test),"All activities")}</select></label>
   <label>Hour<select id="fh">${opts(ROWS.map(r=>r.hour),"All hours")}</select></label>
   <label>Student<input id="fs" type="search" placeholder="Name"></label>
   <label>Sort<select id="fo"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="name">Student A–Z</option><option value="hi">Score high–low</option><option value="lo">Score low–high</option></select></label></div>
   <div class="row" style="justify-content:space-between;margin-bottom:6px"><div class="row"><div class="views" style="border:0;margin:0" role="tablist"><button id="vl" class="${VIEW==="list"?"on":""}">Every result</button><button id="vs" class="${VIEW==="stu"?"on":""}">By student</button><button id="vm" class="${VIEW==="miss"?"on":""}">Turned in?</button></div><div class="sum" id="sum" style="margin:0"></div></div><div class="row"><button id="rf">Refresh</button><button id="csv">Download CSV</button></div></div>
   <div class="tbl" id="tw"></div>
   <details style="margin-top:20px"><summary>Score saving setup help</summary>${setupHtml()}</details>`;
  ["fd","fy","fg","ft","fh","fs","fo"].forEach(i=>$(i).addEventListener("input",fill));
  const setV=v=>{VIEW=v;["vl","vs","vm"].forEach(i=>$(i).classList.toggle("on",i===({list:"vl",stu:"vs",miss:"vm"})[v]));fill()};
  $("vl").onclick=()=>setV("list");$("vs").onclick=()=>setV("stu");$("vm").onclick=()=>setV("miss");
  $("rf").addEventListener("click",results);$("csv").addEventListener("click",csv);wireSetup();fill();
}
function cur(){
  const dd=$("fd").value,y=$("fy").value,g=$("fg").value,t=$("ft").value,h=$("fh").value,q=$("fs").value.trim().toLowerCase(),o=$("fo").value;
  let r=ROWS.filter(x=>(!dd||dayKey(x.at)===dd)&&(!y||typeOf(x)===y)&&(!g||String(x.grade)===g)&&(!t||x.test===t)&&(!h||x.hour===h)&&(!q||String(x.name).toLowerCase().includes(q)));
  const ts=x=>new Date(x.at).getTime()||0,sc=x=>num(x.score)??-1;
  if(o==="new")r=r.slice().sort((a,b)=>ts(b)-ts(a));if(o==="old")r=r.slice().sort((a,b)=>ts(a)-ts(b));
  if(o==="name")r=r.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name)));
  if(o==="hi")r=r.slice().sort((a,b)=>sc(b)-sc(a));if(o==="lo")r=r.slice().sort((a,b)=>sc(a)-sc(b));
  return r;
}
function scoreCell(x){const t=typeOf(x),s=num(x.score);return t==="Test"?`${esc(x.score)}/100`:t==="Lab"||t==="Vocab sheet"||t==="Worksheet"?(s==null?"—":`${s}%`):"—"}
function detail(x){const t=typeOf(x);if(t==="Worksheet")return esc(x.missed)+(x.written?`<details><summary>Written answers</summary><div style="white-space:pre-wrap;max-width:420px">${esc(x.written)}</div></details>`:"");return t==="Test"?(x.missed&&x.missed!=="none"?"Missed "+esc(x.missed):"Missed none"):esc(x.missed)}
function fill(){
  const r=cur();
  const tests=r.filter(x=>typeOf(x)==="Test"),labs=r.filter(x=>typeOf(x)==="Lab"),escs=r.filter(x=>typeOf(x)==="Escape room"),shts=r.filter(x=>typeOf(x)==="Vocab sheet"),wss=r.filter(x=>typeOf(x)==="Worksheet");
  const tAvg=tests.length?Math.round(tests.reduce((a,x)=>a+(num(x.score)||0),0)/tests.length):null;
  const chk=labs.reduce((a,x)=>[a[0]+(num(x.mc)||0),a[1]+(num(x.fib)||0)],[0,0]);
  $("sum").innerHTML=`<span><b>${r.length}</b> result${r.length===1?"":"s"}</span>${tests.length?`<span>Test average <b>${tAvg}</b>/100</span>`:""}${chk[1]?`<span>Lab checks <b>${Math.round(100*chk[0]/chk[1])}%</b> correct</span>`:""}${escs.length?`<span><b>${escs.length}</b> escape${escs.length===1?"":"s"}</span>`:""}${shts.length?`<span><b>${shts.length}</b> vocab sheet${shts.length===1?"":"s"}</span>`:""}${wss.length?`<span>Worksheet average <b>${Math.round(wss.reduce((a,x)=>a+(num(x.score)||0),0)/wss.length)}%</b> (${wss.length})</span>`:""}`;
  if(VIEW==="miss"){missView();return;}
  if(VIEW==="stu"){
    const G=new Map();r.forEach(x=>{const k=String(x.name).trim().toLowerCase()+"|"+x.hour;if(!G.has(k))G.set(k,{name:x.name,hour:x.hour,grade:x.grade,t:[],l:[],e:[],s:[],w:[],last:0});const g=G.get(k);g[typeOf(x)==="Test"?"t":typeOf(x)==="Lab"?"l":typeOf(x)==="Vocab sheet"?"s":typeOf(x)==="Worksheet"?"w":"e"].push(x);g.last=Math.max(g.last,new Date(x.at).getTime()||0);});
    const L=[...G.values()].sort((a,b)=>String(a.name).localeCompare(String(b.name)));
    $("tw").innerHTML=`<table><thead><tr><th>Student</th><th>Hour</th><th class="n">Tests</th><th class="n">Test avg</th><th class="n">Labs</th><th class="n">Lab checks</th><th class="n">Lab minutes</th><th class="n">Escapes</th><th class="n">Vocab sheets</th><th class="n">Worksheets</th><th>Last active</th></tr></thead><tbody>${L.length?L.map((g,i)=>{const ta=g.t.length?Math.round(g.t.reduce((a,x)=>a+(num(x.score)||0),0)/g.t.length):null;const c=g.l.reduce((a,x)=>[a[0]+(num(x.mc)||0),a[1]+(num(x.fib)||0)],[0,0]);const mins=g.l.reduce((a,x)=>{const m=String(x.missed).match(/(\d+) min/);return a+(m?+m[1]:0)},0);
      return `<tr><td><button class="lnk" data-n="${esc(g.name)}" style="min-height:0;padding:0;border:0;background:none;color:var(--acc);text-decoration:underline;font:inherit">${esc(g.name)}</button></td><td>${esc(g.hour)}</td><td class="n">${g.t.length}</td><td class="n">${ta==null?"—":`<b>${ta}</b>`}</td><td class="n">${g.l.length}</td><td class="n">${c[1]?Math.round(100*c[0]/c[1])+"%":"—"}</td><td class="n">${mins}</td><td class="n">${g.e.length}</td><td class="n">${g.s.length}</td><td class="n">${g.w.length?g.w.length+" ("+Math.round(g.w.reduce((a,x)=>a+(num(x.score)||0),0)/g.w.length)+"%)":0}</td><td>${g.last?fmt(new Date(g.last).toISOString()):""}</td></tr>`}).join(""):`<tr><td colspan="11">No students match these filters.</td></tr>`}</tbody></table>`;
    $("tw").querySelectorAll(".lnk").forEach(b=>b.onclick=()=>{$("fs").value=b.dataset.n;VIEW="list";$("vl").classList.add("on");$("vs").classList.remove("on");$("vm").classList.remove("on");fill();});
    return;}
  $("tw").innerHTML=`<table><thead><tr><th>Submitted</th><th>Student</th><th>Hour</th><th>Type</th><th>Activity</th><th>Score</th><th>Bonus</th><th>Total</th><th>Details</th></tr></thead><tbody>${r.length?r.map(x=>{const t=typeOf(x);return `<tr><td>${fmt(x.at)}</td><td>${esc(x.name)}</td><td>${esc(x.hour)}</td><td>${t}</td><td>${esc(x.test)}${t!=="Test"&&x.standards?`<br><small style="color:var(--mut)">${esc(x.standards)}</small>`:""}</td><td class="n">${scoreCell(x)}</td><td class="n">${t==="Test"?esc(x.bonus):"—"}</td><td class="n"><b>${t==="Test"?esc(x.total):"—"}</b></td><td class="miss">${detail(x)}</td></tr>`}).join(""):`<tr><td colspan="9">${ROWS.length?"No results match these filters.":"No results yet. Work shows up here after students submit a test, turn in a vocab sheet or worksheet, finish an escape room, or check answers in a lab."}</td></tr>`}</tbody></table>`;
}
/* ---- Turned in? : class rosters (saved on this computer) vs. who submitted an activity ---- */
const HOURS=["1st","2nd","3rd","4th","5th","6th","7th","8th"],RK="mwRosters";
const getLocalR=()=>{try{return JSON.parse(localStorage.getItem(RK)||"{}")||{}}catch(e){return{}}};
const getR=()=>{if(RO.roster.length){const o={};RO.roster.forEach(x=>(o[x.hour]=o[x.hour]||[]).push(x.name));return o}return getLocalR()};
const nmz=v=>String(v||"").toLowerCase().replace(/[^a-z' -]/g," ").replace(/\s+/g," ").trim();
function sameName(a,b){a=nmz(a);b=nmz(b);if(!a||!b)return false;if(a===b)return true;
  const A=a.split(" "),B=b.split(" ");if(A.length<2||B.length<2)return false;
  return A[0]===B[0]&&A[A.length-1]===B[B.length-1];}
function missView(){
  const R=getR(),t=$("ft").value,h=$("fh").value,hasR=HOURS.some(x=>(R[x]||[]).length);
  const editor=RO.roster.length?`<p class="mini" style="padding:10px 12px;margin:0">Using your class rosters from the <b>Roster</b> tab (${RO.roster.length} students). <button id="goRos" style="min-height:32px;padding:2px 10px">Open Roster</button></p>`:`<details class="ros"${hasR?"":" open"}><summary><b>Class rosters</b> ${hasR?`<span class="mini">(${HOURS.filter(x=>(R[x]||[]).length).map(x=>x+": "+R[x].length).join(" · ")})</span>`:"— add your students to see who is missing"}</summary>
    <p class="mini">Type or paste one student per line, first and last name, the same way students type their names. Rosters are saved in this browser on this computer.</p>
    <div class="rgrid">${HOURS.map(x=>`<label>${x} hour<textarea data-h="${x}" rows="6" placeholder="First Last">${esc((R[x]||[]).join("\n"))}</textarea></label>`).join("")}</div>
    <div class="row"><button class="pri" id="rsave">Save rosters</button><button id="rexp">Download roster file</button><label class="btnlike">Load roster file<input type="file" id="rimp" accept=".json,application/json" hidden></label><span class="mini" id="rmsg"></span></div></details>`;
  let body;
  if(!hasR)body=`<p class="sub" style="padding:14px">Add your class rosters above, then pick an <b>Activity</b> in the filters to see who has turned it in.</p>`;
  else if(!t)body=`<p class="sub" style="padding:14px">Pick an <b>Activity</b> in the filters above (for example a vocab sheet or a test). Pick an <b>Hour</b> to see one class.</p>`;
  else{
    const sub=ROWS.filter(x=>x.test===t&&(!h||x.hour===h));
    const hrs=h?[h]:HOURS.filter(x=>(R[x]||[]).length);
    let got=0,tot=0;const rows=[];
    hrs.forEach(hr=>(R[hr]||[]).forEach(n=>{tot++;const m=sub.filter(x=>x.hour===hr&&sameName(x.name,n)).sort((a,b)=>new Date(b.at)-new Date(a.at));if(m.length)got++;
      rows.push(`<tr><td>${esc(n)}</td><td>${esc(hr)}</td><td>${m.length?`<span class="yes">✓ Turned in</span>`:`<span class="no">✗ Not yet</span>`}</td><td>${m.length?fmt(m[0].at)+(m.length>1?` <span class="mini">(${m.length} times)</span>`:""):""}</td><td class="n">${m.length?scoreCell(m[0]):""}</td></tr>`)}));
    const extra=sub.filter(x=>!(R[x.hour]||[]).some(n=>sameName(x.name,n)));
    body=`<div class="sum" style="padding:10px 12px 0"><span><b>${got}</b> of ${tot} turned in</span><span><b>${tot-got}</b> missing</span></div>
      <table><thead><tr><th>Student</th><th>Hour</th><th>Status</th><th>Turned in</th><th class="n">Score</th></tr></thead><tbody>${rows.sort((a,b)=>a.includes("✗")===b.includes("✗")?0:a.includes("✗")?-1:1).join("")||`<tr><td colspan="5">No students on the roster for this hour.</td></tr>`}</tbody></table>
      ${extra.length?`<p class="mini" style="padding:10px 12px">Turned in but not on a roster (check spelling or hour): ${extra.map(x=>esc(x.name)+" ("+esc(x.hour||"no hour")+")").join(", ")}</p>`:""}`;
  }
  $("tw").innerHTML=editor+body;
  if($("goRos")){$("goRos").onclick=()=>view("ros");return;}
  $("rsave").onclick=()=>{const o={};$("tw").querySelectorAll("textarea[data-h]").forEach(a=>{const l=a.value.split(/\n/).map(v=>v.trim()).filter(Boolean);if(l.length)o[a.dataset.h]=l});
    try{localStorage.setItem(RK,JSON.stringify(o));missView();$("rmsg").textContent="✓ Saved."}catch(e){$("rmsg").textContent="Could not save in this browser."}};
  $("rexp").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(getR(),null,1)],{type:"application/json"}));a.download="class-rosters.json";document.body.appendChild(a);a.click();a.remove();};
  $("rimp").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());const c={};HOURS.forEach(x=>{if(Array.isArray(o[x]))c[x]=o[x].map(String).filter(Boolean)});localStorage.setItem(RK,JSON.stringify(c));missView();$("rmsg").textContent="✓ Roster file loaded."}catch(x){$("rmsg").textContent="That file is not a roster file."}};
}
function csv(){
  const r=cur(),q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';
  const lines=[["Submitted","Student","Hour","Grade","Type","Activity","Lab or subject","Score","Bonus","Total","Details"].map(q).join(",")]
    .concat(r.map(x=>{const t=typeOf(x);return [new Date(x.at).toLocaleString(),x.name,x.hour,x.grade,t,x.test,x.standards,t==="Escape room"?"":x.score,t==="Test"?x.bonus:"",t==="Test"?x.total:"",t==="Test"?"Missed: "+x.missed:x.missed].map(q).join(",")}));
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/csv"}));a.download="student-work.csv";document.body.appendChild(a);a.click();a.remove();
}
$("tabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;tab=b.dataset.t;render()});
async function api(d){const t=ME&&ME.token||sessionStorage.getItem(TK)||"";const r=await fetch(URL_,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({token:t},d))});return r.json()}
const AN={sci:"Science",ss:"Social Studies",ela:"ELA",math:"Math",both:"All subjects"};
async function openArea(){
  if(TP.plainKeys){const k=await api({action:"keys",area:AREA});if(!k.ok&&k.error==="access"){$("gate").hidden=false;$("app").hidden=true;$("err").innerHTML=`Your account has access to ${AN[ME.access]} only.`;return false}
    const j=JSON.stringify({units:(window.UNITS||[]).filter(u=>u.subj===AREA||u.subj===AREA+"vocab")});PW="ok";try{sessionStorage.setItem(SK,j)}catch(x){}show(j);who();return true}
  const k=await api({action:"keys",area:AREA});
  if(!k.ok){if(k.error==="access"){$("gate").hidden=false;$("app").hidden=true;$("err").innerHTML=`Your account has access to ${AN[ME.access]} only. <a href="${TP.other}">Open the ${esc(TP.otherName)} teacher page</a>.`;return false}throw new Error(k.error)}
  const j=await unlock(k.pass);PW="ok";try{sessionStorage.setItem(SK,j)}catch(x){}
  show(j);who();return true;
}
const TPAGES={sci:["/tests/teacher/","Science"],ss:["/geography/teacher/","Social Studies"],ela:["/ela/teacher/","ELA"],math:["/math/teacher/","Math"]};
function who(){$("who").innerHTML=`Signed in as <b>${esc(ME.name)}</b> · ${AN[ME.access]}${ME.access==="both"||ME.admin?" · Teacher pages: "+Object.keys(TPAGES).filter(k=>k!==AREA).map(k=>`<a href="${TPAGES[k][0]}">${TPAGES[k][1]}</a>`).join(" · "):""}`;$("vAdm").hidden=!ME.admin}
$("f").addEventListener("submit",async e=>{
  e.preventDefault();$("err").textContent="";$("go").disabled=true;$("go").textContent="Signing in…";
  try{if(!URL_)throw new Error("nourl");
    const j=await (await fetch(URL_,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"login",user:$("user").value,pw:$("pw").value})})).json();
    if(!j.ok){$("err").textContent=j.error==="locked"?"Too many tries. Wait 15 minutes and try again.":j.error==="login"?"That username or password is not correct.":"Sign-in is not ready yet. ("+j.error+")";$("pw").select()}
    else{ME={token:j.token,name:j.name,access:j.access,admin:j.admin};try{sessionStorage.setItem(TK,j.token);sessionStorage.setItem(TK+"_me",JSON.stringify(ME))}catch(x){}$("pw").value="";await openArea()}}
  catch(x){$("err").textContent=x.message==="nourl"?"Score saving is not connected yet.":"Could not reach the sign-in server. Check your internet and try again."}
  $("go").disabled=false;$("go").textContent="Sign in";
});
$("print").addEventListener("click",()=>window.print());
function signOut(msg){try{if(window.MWREM)MWREM.forget();sessionStorage.removeItem(TK);sessionStorage.removeItem(TK+"_me");sessionStorage.removeItem("mwKeys_sci");sessionStorage.removeItem("mwKeys_ss");sessionStorage.removeItem("mwKeys_ela");sessionStorage.removeItem("mwKeys_math")}catch(x){}K=null;PW="";ME=null;ROWS=[];RO={roster:[],seen:[],loaded:false};AS={items:[],loaded:false};BN={items:[],loaded:false};PG={list:[],loaded:false,cur:null,dirty:false};$("list").innerHTML="";$("ros").innerHTML="";$("asg").innerHTML="";$("ben").innerHTML="";$("pac").innerHTML="";$("res").innerHTML="";$("adm").innerHTML="";$("app").hidden=true;$("gate").hidden=false;$("err").textContent=msg||"";$("user").focus()}
$("lock").addEventListener("click",()=>signOut());
/* ---- Teachers (master account only) ---- */
async function admin(){
  const A=$("adm");A.innerHTML=`<p class="sub">Loading teachers…</p>`;
  const [j,vr]=await Promise.all([api({action:"teachers"}),api({action:"ver"}).catch(()=>({}))]);if(!j.ok){A.innerHTML=`<section class="card"><p>${j.error==="signin"?"Your sign-in expired. Sign out and sign in again.":esc(j.error)}</p></section>`;return}
  const G=!!vr.v33,gcode=g=>String(g||"").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,20),site=location.origin;
  const gnote=G?`<p class="mini"><b>Students:</b> “Share mine” means that teacher sees your classes (same as before). A school or class name gives them their own classes: their students and yours never see each other on leaderboards, tank visits, live games or any list. Teachers with the same name typed share those classes. Their students pick that teacher when they sign in, or use the link shown. Switch to look at their students from Teacher Home → “Whose students”.</p>`:`<p class="mini">To give a teacher their own separate classes, add server version 33 on the <a href="update/">Server update</a> page.</p>`;
  const opt=v=>["sci","ss","both"].map(a=>`<option value="${a}"${a===v?" selected":""}>${AN[a]}</option>`).join("");
  A.innerHTML=`<section class="card"><h2>Add a teacher</h2><p class="sub">Give another teacher their own sign-in for this page. Choose what they can see. They can see student results and answer keys for that subject, but they can't add teachers.</p>
  <form id="addT" class="tf"><label>Name<input id="tn" required placeholder="Ms. Smith"></label><label>Username<input id="tu" required pattern="[A-Za-z0-9._-]{3,30}" placeholder="msmith"></label><label>Password (6+ characters)<input id="tp" required minlength="6"></label><label>Can see<select id="ta">${opt("ss")}</select></label>${G?`<label>Students<select id="tg"><option value="">Share mine (sees my classes)</option><option value="own">Their own school or class</option></select></label><label id="tgL" hidden>School or class name<input id="tgn" maxlength="60" placeholder="Hilltop School"></label>`:""}<button class="pri">Add teacher</button><p class="msg" id="tm" aria-live="polite"></p></form></section>
  <section class="card"><h2>Teachers (${j.teachers.length})</h2>${j.teachers.length?`<table><thead><tr><th>Name</th><th>Username</th><th>Can see</th>${G?"<th>Students</th>":""}<th>Status</th><th></th></tr></thead><tbody>${j.teachers.map(t=>`<tr data-u="${esc(t.user)}"><td>${esc(t.name)}</td><td>${esc(t.user)}</td><td><select class="ta" style="min-width:8.5em">${opt(t.access)}</select></td>${G?`<td><input class="tg" maxlength="60" value="${esc(t.group||"")}" placeholder="Share mine" aria-label="Students for ${esc(t.name)}" style="min-width:130px;max-width:220px">${t.group&&gcode(t.group).length>=2?`<div class="mini">Student link: <code>${esc(site)}/labs/?school=${esc(gcode(t.group))}</code></div>`:""}</td>`:""}<td>${t.active?"Active":"Turned off"}</td><td class="row"><button class="tsave">Save</button><button class="tpw">New password</button><button class="toff">${t.active?"Turn off":"Turn on"}</button><button class="tdel">Remove</button></td></tr>`).join("")}</tbody></table>`:`<p class="sub">No other teachers yet.</p>`}${gnote}<p class="mini">You sign in with your master account. Teachers' passwords are stored scrambled (hashed) in the Teachers tab of your Google Sheet.</p></section>`;
  $("addT").onsubmit=async e=>{e.preventDefault();$("tm").textContent="Saving…";const nt={action:"saveTeacher",name:$("tn").value,user:$("tu").value,pw:$("tp").value,access:$("ta").value};if(G){if($("tg").value==="own"&&gcode($("tgn").value).length<2){$("tm").textContent="Type the school or class name for their students.";return}nt.group=$("tg").value==="own"?$("tgn").value.trim():""}
    const r=await api(nt);
    if(r.ok){admin();}else $("tm").textContent=r.error==="username"?"Usernames are 3–30 letters, numbers, dots, dashes, or underscores.":r.error==="password"?"Passwords need at least 6 characters.":r.error==="group"?"School or class names need at least 2 letters or numbers.":"Could not save: "+r.error};
  if(G)$("tg").onchange=()=>{$("tgL").hidden=$("tg").value!=="own";if(!$("tgL").hidden)$("tgn").focus()};
  A.querySelectorAll("tr[data-u]").forEach(tr=>{const u=tr.dataset.u,t=j.teachers.find(x=>x.user===u),acc=()=>tr.querySelector(".ta").value;
    tr.querySelector(".tsave").onclick=async()=>{const q={action:"saveTeacher",user:u,name:t.name,access:acc(),active:t.active};if(G)q.group=tr.querySelector(".tg").value.trim();const r=await api(q);if(!r.ok)alert(r.error==="group"?"School or class names need at least 2 letters or numbers. Leave it blank to share your classes.":"Could not save: "+r.error);admin()};
    tr.querySelector(".tpw").onclick=async()=>{const p=prompt("New password for "+t.name+" (6+ characters):");if(p){const r=await api({action:"saveTeacher",user:u,name:t.name,access:acc(),active:t.active,pw:p});if(!r.ok)alert("Could not save: "+r.error);else admin()}};
    tr.querySelector(".toff").onclick=async()=>{await api({action:"saveTeacher",user:u,name:t.name,access:acc(),active:!t.active});admin()};
    tr.querySelector(".tdel").onclick=async()=>{if(confirm("Remove "+t.name+"? They will no longer be able to sign in.")){await api({action:"removeTeacher",user:u});admin()}};});
}
(async()=>{try{const t=sessionStorage.getItem(TK),me=sessionStorage.getItem(TK+"_me");if(t&&me){ME=JSON.parse(me);ME.token=t;const j=sessionStorage.getItem(SK);if(j){PW="ok";show(j);who()}else await openArea()}}catch(x){}})();

/* ---------- live class monitor ---------- */
let LV={timer:null,rows:[],now:0,got:0,away:new Set(),first:true};
function liveStop(){clearInterval(LV.timer);LV.timer=null;document.title=document.title.replace(/^\(\d+ away\) /,"")}
function ago(ms){const s=Math.max(0,Math.round(ms/1000));return s<60?s+"s ago":Math.round(s/60)+" min ago"}
function dur(s){s=+s||0;return s<60?s+"s":Math.floor(s/60)+"m "+(s%60)+"s"}
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.25)}catch(e){}}
function liveView(){const L=$("live");
  if(!$("lvTable")){L.innerHTML=`<section class="card"><h2>Live monitor</h2><p class="sub">See what each signed-in student is working on right now: tests, labs, escape rooms, and explorers. A yellow row at the top means a student pressed 🙋 I'm stuck; they're listed in the order they asked. A red row means the student has left the page: they switched tabs, opened another window, or minimized it. This view updates itself every 10 seconds.</p>
  <div class="lv-ctl"><label>Hour <select id="lvHour"><option value="">All hours</option>${["1st","2nd","3rd","4th","5th","6th","7th","8th"].map(h=>`<option>${h}</option>`).join("")}</select></label>
  <label>Show <select id="lvWin"><option value="0.25">Last 15 minutes</option><option value="1">Last hour</option><option value="4">Today (4 hours)</option><option value="12">Last 12 hours</option></select></label>
  <label><input type="checkbox" id="lvTests"> Tests only</label><label><input type="checkbox" id="lvAll"> Every page (not just each student's latest)</label><label><input type="checkbox" id="lvBeep" checked> Beep when someone leaves</label>
  <button id="lvRef">Refresh now</button><span class="sub" id="lvStat"></span></div>
  <div class="lv-sum" id="lvSum"></div><div style="overflow-x:auto"><table class="lv-t" id="lvTable"></table></div>
  <p class="sub" style="font-size:13px">Students show up here once they have typed their name (the sign-in bar on lab pages, or the name box on a test). Leaving is counted when the page is hidden or the browser window loses focus. Students on phones or tablets switching apps are counted too. “No signal” means the page was closed, the device went to sleep, or it lost internet.</p></section>`;
   ["lvHour","lvWin","lvTests","lvAll"].forEach(i=>$(i).addEventListener("input",()=>{if(i==="lvWin")liveLoad();else liveDraw()}));$("lvRef").onclick=liveLoad;}
  liveLoad();clearInterval(LV.timer);LV.timer=setInterval(()=>{if(!document.hidden)liveLoad();else liveDraw()},10000);}
async function liveLoad(){try{const r=await api({action:"live",area:AREA,hours:+$("lvWin").value});if(!r.ok){$("lvStat").textContent=r.error==="access"?"No access.":"Could not load ("+r.error+").";return}
  LV.rows=r.rows;LV.now=r.now;LV.got=Date.now();liveDraw()}catch(e){$("lvStat").textContent="Can't reach the Google Sheet right now. Trying again in 10 seconds."}}
function liveDraw(){if(!$("lvTable"))return;const now=LV.now+(Date.now()-LV.got),hr=$("lvHour").value,onlyT=$("lvTests").checked;
  let R=LV.rows.filter(x=>(!hr||x.hour===hr)&&(!onlyT||/^TEST:/.test(x.page)));
  if(!$("lvAll").checked){const m={};R.forEach(x=>{const k=nmz(x.name)+"|"+x.hour;if(!m[k]||m[k].at<x.at)m[k]=x});R=Object.values(m)}
  const hAt=x=>{const m=/^help@(\d+)/.exec(x.status||"");return m?+m[1]:0};
  const st=x=>x.status==="done"?"done":now-x.at>90000?"gone":hAt(x)?"help":x.status==="away"?"away":"on";
  const rank={help:-1,away:0,on:1,done:2,gone:3};R.sort((a,b)=>rank[st(a)]-rank[st(b)]||(st(a)==="help"?hAt(a)-hAt(b):0)||(+b.leaves||0)-(+a.leaves||0)||String(a.name).localeCompare(b.name));
  const c={help:0,on:0,away:0,done:0,gone:0};R.forEach(x=>c[st(x)]++);const lv=R.filter(x=>+x.leaves>0).length;
  $("lvSum").innerHTML=`<div>🙋 Need help<b>${c.help}</b></div><div>🟢 On the page<b>${c.on}</b></div><div>🔴 Off the page now<b>${c.away}</b></div><div>⚠️ Left at least once<b>${lv}</b></div><div>✅ Submitted<b>${c.done}</b></div><div>⚪ No signal<b>${c.gone}</b></div>`;
  const awayNow=new Set(R.filter(x=>st(x)==="away").map(x=>x.sid));let fresh=0;awayNow.forEach(s=>{if(!LV.away.has(s))fresh++});
  const helpNow=new Set(R.filter(x=>st(x)==="help").map(x=>x.sid+"@"+hAt(x)));LV.help=LV.help||new Set();let freshH=0;helpNow.forEach(k=>{if(!LV.help.has(k))freshH++});if(freshH&&!LV.first)beep();LV.help=helpNow;
  if(fresh&&!LV.first&&$("lvBeep").checked)beep();LV.away=awayNow;LV.first=false;
  document.title=document.title.replace(/^\(\d+ away\) /,"");if(c.away)document.title=`(${c.away} away) `+document.title;
  let qn=0;const S={help:"🙋 Needs help",on:"🟢 On the page",away:"🔴 Off the page",done:"✅ Submitted",gone:"⚪ No signal"};
  $("lvTable").innerHTML=R.length?`<thead><tr><th>Student</th><th>Hour</th><th>Working on</th><th>Progress</th><th>Status</th><th>Left the page</th><th>Time away</th><th>Last update</th><th>Recent activity</th></tr></thead><tbody>${R.map(x=>{const s=st(x);return `<tr class="${s}"><td><b>${esc(x.name)}</b></td><td>${esc(x.hour)}</td><td><a href="${esc(x.path)}" target="_blank" rel="noopener">${esc(x.page)}</a></td><td>${esc(x.prog)}</td><td>${s==="help"?`<b>🙋 #${++qn} in line</b><br><span class="sub">waiting ${ago(now-hAt(x)).replace(" ago","")}</span>`:S[s]}</td><td class="${+x.leaves?"lv-bad":""}">${+x.leaves||0}×</td><td>${dur(x.away)}</td><td>${ago(now-x.at)}</td><td class="lv-ev">${esc(x.events)}</td></tr>`}).join("")}</tbody>`
   :`<tbody><tr><td>No signed-in students in this time window yet.</td></tr></tbody>`;
  $("lvStat").textContent="Updated "+ago(Date.now()-LV.got);}
/* ---------- class rosters (shared, saved in the Google Sheet) ---------- */
const HRS=["1st","2nd","3rd","4th","5th","6th","7th","8th"];
let RF={hour:"",q:"",edit:-1};
async function loadRoster(){const j=await api({action:"roster"});if(!j.ok)throw new Error(j.error);RO={roster:j.roster,seen:j.seen,loaded:true};return RO}
const onRoster=x=>RO.roster.some(r=>r.hour===x.hour&&sameName(r.name,x.name));
const fmtDay=iso=>{if(!iso)return"—";const d=new Date(iso);return isNaN(d)?"—":d.toLocaleDateString(undefined,{month:"short",day:"numeric"})};
const hourSel=(v,id,cls)=>`<select${id?` id="${id}"`:""}${cls?` class="${cls}"`:""}><option value="">Hour…</option>${HRS.map(h=>`<option${h===v?" selected":""}>${h}</option>`).join("")}</select>`;
const gradeSel=(v,id,cls)=>`<select${id?` id="${id}"`:""}${cls?` class="${cls}"`:""}><option value="">Grade…</option>${["5","6","7","8"].map(g=>`<option value="${g}"${g===String(v)?" selected":""}>${g}th</option>`).join("")}</select>`;
function lastSeen(name,hour){let t="";RO.seen.forEach(x=>{if(x.hour===hour&&sameName(x.name,name)&&x.last>t)t=x.last});return t}
async function rosterView(force){
  const R=$("ros");
  if(!RO.loaded||force){R.innerHTML=`<p class="sub">Loading rosters…</p>`;
    try{await loadRoster()}catch(e){R.innerHTML=`<section class="card"><h2>Could not load rosters</h2><p>${e.message==="signin"?"Your sign-in expired. Sign out and sign in again.":"Check your internet, then try again. ("+esc(e.message)+")"}</p><button class="pri" id="rRetry">Try again</button></section>`;$("rRetry").onclick=()=>rosterView(true);return}}
  if(!AS.loaded)loadAsg().then(()=>{if(!$("ros").hidden)drawRoster()}).catch(()=>{});
  drawRoster();
}
function drawRoster(){
  const R=$("ros"),cnt=h=>RO.roster.filter(x=>x.hour===h).length;
  const notOn=RO.seen.filter(x=>!onRoster(x));
  const local=getLocalR(),localN=HRS.reduce((a,h)=>a+((local[h]||[]).length),0);
  let list=RO.roster.filter(x=>(!RF.hour||x.hour===RF.hour)&&(!RF.q||nmz(x.name).includes(nmz(RF.q))));
  list.sort((a,b)=>HRS.indexOf(a.hour)-HRS.indexOf(b.hour)||String(a.name).localeCompare(String(b.name)));
  const asgFor=st=>AS.items.filter(a=>a.open&&!(a.start>isoD(new Date()))&&a.area===AREA&&(a.students.length?a.students.some(n=>sameName(n,st.name)):a.hours.includes(st.hour))&&a.key);
  const doneFor=(st,L)=>L.filter(a=>ROWS.some(x=>x.id===a.key&&sameName(x.name,st.name))).length;
  R.innerHTML=`<section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Class rosters</h2><button id="rRef">Refresh</button></div>
  <p class="sub">Your class lists, saved in your Google Sheet so they work on any computer. Students on a roster are the ones who get assignments for their hour.</p>
  <div class="views" style="margin:10px 0" role="tablist"><button data-h="" class="${RF.hour?"":"on"}">All (${RO.roster.length})</button>${HRS.map(h=>`<button data-h="${h}" class="${RF.hour===h?"on":""}">${h} (${cnt(h)})</button>`).join("")}</div>
  <div class="row" style="margin-bottom:8px"><input id="rQ" type="search" placeholder="Find a student" value="${esc(RF.q)}" style="max-width:260px"><span class="mini">${list.length} student${list.length===1?"":"s"} shown</span></div>
  <div class="tbl"><table><thead><tr><th>Student</th><th>Grade</th><th>Hour</th><th>Last active</th><th class="n">Assignments done</th><th></th></tr></thead><tbody>${list.length?list.map(x=>{const i=RO.roster.indexOf(x);
    if(RF.edit===i)return `<tr data-i="${i}"><td><input class="eN" value="${esc(x.name)}"></td><td>${gradeSel(x.grade,"","eG")}</td><td>${hourSel(x.hour,"","eH")}</td><td colspan="2"></td><td class="row"><button class="pri eS">Save</button><button class="eC">Cancel</button></td></tr>`;
    const L=asgFor(x),d=doneFor(x,L);
    return `<tr data-i="${i}"><td>${esc(x.name)}</td><td>${x.grade?esc(x.grade)+"th":"—"}</td><td>${esc(x.hour)}</td><td>${fmtDay(lastSeen(x.name,x.hour))}</td><td class="n">${L.length?`<span class="${d===L.length?"yes":d?"":"no"}">${d} of ${L.length}</span>`:"—"}</td><td class="row"><button class="rE">Edit</button><button class="rD">Remove</button></td></tr>`}).join(""):`<tr><td colspan="6">${RO.roster.length?"No students match.":"No students on your rosters yet. Add them below, or add the students who have already signed in."}</td></tr>`}</tbody></table></div></section>

  <section class="card"><h2>Signed in, not on a roster yet (${notOn.length})</h2>
  <p class="sub">Every student who has typed their name on a lab, test, worksheet, or explorer so far. Check the ones to add. Fix a misspelled name or wrong hour before adding.</p>
  ${notOn.length?`<div class="row" style="margin-bottom:8px"><button id="sAll">Check all</button><button class="pri" id="sAdd">Add checked to roster</button><span class="mini" id="sMsg" aria-live="polite"></span></div>
  <div class="tbl"><table><thead><tr><th></th><th>Name they typed</th><th>Grade</th><th>Hour</th><th>Last seen</th><th class="n">Times</th></tr></thead><tbody>${notOn.map((x,i)=>`<tr data-s="${i}"><td><input type="checkbox" class="sC" aria-label="Add ${esc(x.name)}" style="width:22px;height:22px;min-height:0"></td><td><input class="sN" value="${esc(x.name)}"></td><td>${gradeSel(x.grade,"","sG")}</td><td>${hourSel(x.hour,"","sH")}</td><td>${fmtDay(x.last)}</td><td class="n">${x.count}</td></tr>`).join("")}</tbody></table></div>`:`<p class="mini">${RO.seen.length?"Everyone who has signed in is on a roster. ✓":"No students have signed in yet."}</p>`}</section>

  <section class="card"><h2>Add students</h2><p class="sub">Type or paste one student per line (first and last name). Students should sign in with the same name.</p>
  <form id="aF" class="tf" style="grid-template-columns:2fr 1fr 1fr auto"><label>Names<textarea id="aN" rows="5" placeholder="Jordan Smith&#10;Avery Jones" style="display:block;margin:0;width:100%;font:15px Lexend,sans-serif;padding:8px;border-radius:10px;border:2px solid var(--line);background:var(--card);color:var(--ink)"></textarea></label><label>Grade${gradeSel("6","aG")}</label><label>Hour${hourSel(RF.hour,"aH")}</label><button class="pri">Add to roster</button></form><p class="mini" id="aMsg" aria-live="polite"></p>
  ${localN&&!RO.roster.length?`<p class="mini">You have ${localN} student${localN===1?"":"s"} in the old rosters saved in this browser (Turned in? view). <button id="aImp">Copy them to the shared roster</button></p>`:""}</section>`;
  R.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{RF.hour=b.dataset.h;RF.edit=-1;drawRoster()});
  $("rQ").oninput=e=>{RF.q=e.target.value;const p=e.target.selectionStart;drawRoster();const q=$("rQ");q.focus();q.setSelectionRange(p,p)};
  $("rRef").onclick=()=>rosterView(true);
  R.querySelectorAll("tr[data-i]").forEach(tr=>{const x=RO.roster[+tr.dataset.i];const q=c=>tr.querySelector(c);
    if(q(".rE"))q(".rE").onclick=()=>{RF.edit=+tr.dataset.i;drawRoster();const n=$("ros").querySelector(".eN");n&&n.focus()};
    if(q(".rD"))q(".rD").onclick=async()=>{if(!confirm("Remove "+x.name+" ("+x.hour+" hour) from the roster? Their past work stays in your results."))return;q(".rD").disabled=true;const r=await api({action:"removeStudent",row:x.row,old:x.name,oldHour:x.hour});if(!r.ok)alert("Could not remove: "+r.error);rosterView(true)};
    if(q(".eC"))q(".eC").onclick=()=>{RF.edit=-1;drawRoster()};
    if(q(".eS"))q(".eS").onclick=async()=>{const n=q(".eN").value.trim();if(n.length<2||!q(".eH").value){alert("Type a name and choose an hour.");return}q(".eS").disabled=true;
      const r=await api({action:"editStudent",row:x.row,old:x.name,oldHour:x.hour,name:n,grade:q(".eG").value,hour:q(".eH").value});if(!r.ok)alert("Could not save: "+r.error);RF.edit=-1;rosterView(true)};});
  if($("sAll"))$("sAll").onclick=()=>{const c=[...R.querySelectorAll(".sC")],all=c.every(x=>x.checked);c.forEach(x=>x.checked=!all)};
  if($("sAdd"))$("sAdd").onclick=async()=>{const st=[];let bad=0;R.querySelectorAll("tr[data-s]").forEach(tr=>{if(!tr.querySelector(".sC").checked)return;const n=tr.querySelector(".sN").value.trim(),h=tr.querySelector(".sH").value;if(n.length<2||!h){bad++;return}st.push({name:n,grade:tr.querySelector(".sG").value,hour:h})});
    if(bad){$("sMsg").textContent=bad+" checked student"+(bad===1?" needs":"s need")+" a name and an hour.";return}if(!st.length){$("sMsg").textContent="Check at least one student.";return}
    $("sAdd").disabled=true;$("sMsg").textContent="Adding…";const r=await api({action:"addStudents",students:st});if(!r.ok){$("sMsg").textContent="Could not add: "+r.error;$("sAdd").disabled=false;return}rosterView(true)};
  $("aF").onsubmit=async e=>{e.preventDefault();const names=$("aN").value.split(/\n|,/).map(v=>v.trim()).filter(v=>v.length>1),h=$("aH").value;
    if(!names.length||!h){$("aMsg").textContent="Type at least one name and choose an hour.";return}
    $("aMsg").textContent="Adding…";const r=await api({action:"addStudents",students:names.map(n=>({name:n,grade:$("aG").value,hour:h}))});
    if(!r.ok){$("aMsg").textContent="Could not add: "+r.error;return}const skip=names.length-r.added;RF.hour=h;await rosterView(true);$("aMsg").textContent=`✓ Added ${r.added} student${r.added===1?"":"s"} to ${h} hour.${skip?" "+skip+" already on the roster.":""}`};
  if($("aImp"))$("aImp").onclick=async()=>{const st=[];HRS.forEach(h=>(local[h]||[]).forEach(n=>st.push({name:n,grade:"",hour:h})));$("aImp").disabled=true;const r=await api({action:"addStudents",students:st});if(!r.ok){alert("Could not copy: "+r.error);return}rosterView(true)};
}

/* ---------- assignments ---------- */
const CAT=(window.MW_CAT||[]).filter(x=>x.a===AREA);
const TYPES=[...new Set(CAT.map(x=>x.y))];
let AF={g:TP.focus==="cr"?"cr":"",y:"",q:"",sel:new Set(),hours:new Set(),who:"hours",stu:new Set(),show:"open",open:null};
async function loadAsg(){const j=await api({action:"assignments"});if(!j.ok)throw new Error(j.error);AS={items:j.items.filter(a=>a.area===AREA),loaded:true};return AS}
/* Everything assigned: one list of all assignments, by week */
let AV={f:{sub:"this",st:"cur",hr:"",ty:"",q:""},items:null,rows:{},open:""};
async function allView(force){const E=$("allv");
  if(!AV.items||force){E.innerHTML=`<p class="sub">Loading everything assigned…</p>`;
    try{const [j]=await Promise.all([api({action:"assignments"}),RO.loaded&&!force?0:loadRoster()]);if(!j.ok)throw new Error(j.error);AV.items=j.items;
      const areas=[...new Set(j.items.map(a=>a.area))];AV.rows={};
      await Promise.all(areas.map(a=>a===AREA&&ROWS.length&&!force?(AV.rows[a]=ROWS):api({action:"results",area:a}).then(r=>{AV.rows[a]=r.ok?r.rows:[]}).catch(()=>{AV.rows[a]=[]})))}
    catch(e){E.innerHTML=`<section class="card"><h2>Could not load</h2><p>${e.message==="signin"?"Your sign-in expired. Sign out and sign in again.":"Check your internet, then try again. ("+esc(e.message)+")"}</p><button class="pri" id="avRetry">Try again</button></section>`;$("avRetry").onclick=()=>allView(true);return}}
  drawAll()}
function drawAll(){const E=$("allv"),F=AV.f,today=isoD(new Date()),SUB={sci:"Science",ss:"Social Studies",ela:"ELA",math:"Math"};
  const st=a=>!a.open?"closed":a.start&&a.start>today?"sched":"open";
  const done=(a,t)=>a.key?(AV.rows[a.area]||[]).some(x=>x.id===a.key&&sameName(x.name,t.name)):false;
  let L=AV.items.filter(a=>(F.sub==="both"||a.area===AREA)&&(F.st==="all"||(F.st==="cur"?st(a)!=="closed":st(a)===F.st))&&(!F.hr||a.hours.includes(F.hr)||(a.students.length&&targets(a).some(t=>t.hour===F.hr)))&&(!F.ty||a.type===F.ty)&&(!F.q||(a.title+" "+a.note).toLowerCase().includes(F.q.toLowerCase())));
  const when=a=>a.start||(a.created||"").slice(0,10)||today,mon=d=>{const x=parseD(d),k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return isoD(x)};
  L.sort((a,b)=>when(a)<when(b)?-1:when(a)>when(b)?1:a.title.localeCompare(b.title));
  const weeks=[...new Set(L.map(a=>mon(when(a))))],thisMon=mon(today);
  const types=[...new Set(AV.items.map(a=>a.type))].sort(),hours=[...new Set(AV.items.flatMap(a=>a.hours).concat(RO.roster.map(r=>r.hour)))].filter(Boolean).sort();
  const nOpen=AV.items.filter(a=>(F.sub==="both"||a.area===AREA)&&st(a)==="open").length,nSch=AV.items.filter(a=>(F.sub==="both"||a.area===AREA)&&st(a)==="sched").length;
  const dueWk=AV.items.filter(a=>(F.sub==="both"||a.area===AREA)&&a.open&&a.due&&mon(a.due)===thisMon).length;
  const dl=d=>parseD(d).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
  E.innerHTML=`<section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">📋 Everything assigned</h2><button id="avRef">↻ Refresh</button></div>
  <p class="mini" style="margin:6px 0 10px"><b>${nOpen}</b> open now · <b>${nSch}</b> scheduled to start later · <b>${dueWk}</b> due this week. To add, edit, or close an assignment, use the Assignments tab.</p>
  <div class="row" style="gap:8px;flex-wrap:wrap">
   <select id="avSub" aria-label="Subject"><option value="this"${F.sub==="this"?" selected":""}>${SUB[AREA]} only</option><option value="both"${F.sub==="both"?" selected":""}>All subjects</option></select>
   <select id="avSt" aria-label="Status"><option value="cur"${F.st==="cur"?" selected":""}>Open + scheduled</option><option value="open"${F.st==="open"?" selected":""}>Open now</option><option value="sched"${F.st==="sched"?" selected":""}>Scheduled (not started)</option><option value="closed"${F.st==="closed"?" selected":""}>Closed</option><option value="all"${F.st==="all"?" selected":""}>All</option></select>
   <select id="avHr" aria-label="Hour"><option value="">All hours</option>${hours.map(h=>`<option${F.hr===h?" selected":""}>${esc(h)}</option>`).join("")}</select>
   <select id="avTy" aria-label="Type"><option value="">All types</option>${types.map(t=>`<option${F.ty===t?" selected":""}>${esc(t)}</option>`).join("")}</select>
   <input id="avQ" type="search" placeholder="Search titles…" value="${esc(F.q)}" style="flex:1 1 180px"></div>
  ${L.length?weeks.map(w=>{const W=L.filter(a=>mon(when(a))===w);return `<h3 style="margin:18px 0 4px">${w===thisMon?"This week · ":""}Week of ${dl(w)} <span class="mini">(${W.length})</span></h3>
   <div class="tbl"><table><thead><tr><th>Starts</th><th>Assignment</th><th>For</th><th>Due</th><th>Done</th><th></th></tr></thead><tbody>${W.map(a=>{const T=targets(a),D=T.filter(t=>done(a,t)),s=st(a),pct=T.length?Math.round(100*D.length/T.length):0;
    return `<tr${s==="closed"?' style="opacity:.6"':""}><td style="white-space:nowrap">${a.start?dl(a.start):"<span class='mini'>Now</span>"}${s==="sched"?"<br><span class='mini'>scheduled</span>":s==="closed"?"<br><span class='mini'>closed</span>":""}</td>
     <td>${ICON[a.type]||"🔗"} <a href="${esc(a.link)}" target="_blank" rel="noopener"><b>${esc(a.title)}</b></a><br><span class="mini">${esc(a.type)}${F.sub==="both"?" · "+SUB[a.area]:""}${a.guide?" · pacing guide":""}${a.note?" · "+esc(a.note):""}</span></td>
     <td class="mini">${a.students.length?a.students.length+" student"+(a.students.length===1?"":"s"):esc(a.hours.join(", ")||"—")}</td><td class="mini" style="white-space:nowrap"><input type="date" class="avDue" data-id="${esc(a.id)}" value="${esc(a.due||"")}" aria-label="Due date for ${esc(a.title)}" style="min-height:30px;padding:0 4px;font-size:13px">${a.due?"<br>"+dueTxt(a.due):""}</td>
     <td style="min-width:110px">${a.key?`<b>${D.length}</b>/${T.length}<div class="meter" aria-hidden="true" style="margin-top:4px"><i style="width:${pct}%"></i></div>`:`<span class="mini">not tracked</span>`}</td>
     <td>${a.key&&T.length?`<button class="avW" data-id="${esc(a.id)}" style="min-height:32px">${AV.open===a.id?"Hide":"Who?"}</button>`:""}</td></tr>
     ${AV.open===a.id?`<tr><td colspan="6"><div class="row" style="gap:16px;flex-wrap:wrap"><div><b>✓ Done (${D.length})</b><br><span class="mini">${D.map(t=>esc(t.name)).join(", ")||"No one yet"}</span></div><div><b>✗ Not yet (${T.length-D.length})</b><br><span class="mini">${T.filter(t=>!done(a,t)).map(t=>esc(t.name)+" ("+esc(t.hour)+")").join(", ")||"Everyone is done"}</span></div></div></td></tr>`:""}`}).join("")}</tbody></table></div>`}).join(""):`<p style="margin-top:14px">Nothing matches these filters.</p>`}</section>`;
  const re=()=>{const y=scrollY;drawAll();scrollTo(0,y)};
  $("avSub").onchange=e=>{F.sub=e.target.value;re()};$("avSt").onchange=e=>{F.st=e.target.value;re()};$("avHr").onchange=e=>{F.hr=e.target.value;re()};$("avTy").onchange=e=>{F.ty=e.target.value;re()};
  $("avQ").oninput=e=>{F.q=e.target.value;const p=e.target.selectionStart;re();const n=$("avQ");n.focus();try{n.setSelectionRange(p,p)}catch(x){}};
  $("avRef").onclick=()=>allView(true);
  E.querySelectorAll(".avW").forEach(b=>b.onclick=()=>{AV.open=AV.open===b.dataset.id?"":b.dataset.id;re()});
  E.querySelectorAll(".avDue").forEach(inp=>inp.onchange=async()=>{const a=AV.items.find(x=>x.id===inp.dataset.id);if(!a)return;inp.disabled=true;
    const r=await api({action:"updateAssignment",id:a.id,changes:{due:inp.value}});if(!r.ok){alert("Could not change the due date: "+r.error);inp.disabled=false;return}
    a.due=inp.value;const b=(AS.items||[]).find(x=>x.id===a.id);if(b)b.due=inp.value;re()});
}
async function asgView(force){
  const A=$("asg");
  if(!AS.loaded||!RO.loaded||force){A.innerHTML=`<p class="sub">Loading assignments…</p>`;
    try{await Promise.all([loadAsg(),BN.loaded&&!force?0:loadBench().catch(()=>{}),RO.loaded&&!force?0:loadRoster(),ROWS.length&&!force?0:api({action:"results",area:AREA}).then(j=>{if(j.ok)ROWS=j.rows.slice().reverse()})])}
    catch(e){A.innerHTML=`<section class="card"><h2>Could not load assignments</h2><p>${e.message==="signin"?"Your sign-in expired. Sign out and sign in again.":"Check your internet, then try again. ("+esc(e.message)+")"}</p><button class="pri" id="aRetry">Try again</button></section>`;$("aRetry").onclick=()=>asgView(true);return}}
  drawAsg();
}
const gName=g=>g?g+"th":"";
function targets(a){if(a.students.length)return a.students.map(n=>{const r=RO.roster.find(x=>sameName(x.name,n));return{name:r?r.name:n,hour:r?r.hour:"—"}});
  return RO.roster.filter(x=>a.hours.includes(x.hour)).map(x=>({name:x.name,hour:x.hour}))}
function doneRow(a,st){if(!a.key)return null;return ROWS.filter(x=>x.id===a.key&&sameName(x.name,st.name)).sort((p,q)=>new Date(q.at)-new Date(p.at))[0]||null}
function dueTxt(d){if(!d)return"";const [y,m,dd]=d.split("-").map(Number),t=new Date(y,m-1,dd),now=new Date();now.setHours(0,0,0,0);const lbl=t.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});return t<now?`<span class="no">Due ${lbl}</span>`:`Due ${lbl}`}
/* Google Classroom: load the share tool the first time it's needed (tests/teacher/classroom.js) */
function gcOpen(items){if(window.WLGC)return WLGC.open(items);const s=document.createElement("script");s.src="/tests/teacher/classroom.js?v=1";s.onload=()=>WLGC.open(items);s.onerror=()=>alert("Could not load the Google Classroom tool. Check your internet and try again.");document.head.appendChild(s)}
function drawAsg(){
  const BENCAT=(BN.items||[]).filter(b=>b.open).map(b=>({k:"bench:"+b.id,y:"9 Weeks / Semester",a:AREA,g:+b.grade,t:b.kind+": "+b.title,s:b.standards.join(", "),h:BENCH_PAGE+"?b="+encodeURIComponent(b.id)+"&m=test"})),ALLC=CAT.concat(BENCAT);
  const A=$("asg"),q=AF.q.toLowerCase().replace(/\s+/g," ").trim();
  const pool=AF.y==="Custom link"?[]:ALLC.filter(x=>(!AF.g||(AF.g==="cr"?isCR(x):(x.g==AF.g||(x.gs||[]).includes(+AF.g))))&&(!AF.y||x.y===AF.y)&&(!q||(x.t+" "+x.s+" "+x.y).toLowerCase().includes(q)));
  const shown=pool.slice(0,80),selItems=ALLC.filter(x=>AF.sel.has(x.h));
  const hrCount=h=>RO.roster.filter(x=>x.hour===h).length;
  const rosterBy=HRS.map(h=>[h,RO.roster.filter(x=>x.hour===h).sort((a,b)=>a.name.localeCompare(b.name))]).filter(([,l])=>l.length);
  let L=AS.items.slice().sort((a,b)=>(a.due||"9")<(b.due||"9")?-1:(a.due||"9")>(b.due||"9")?1:String(b.created).localeCompare(String(a.created)));
  const TODAY=isoD(new Date());L=L.filter(a=>AF.show==="all"||(AF.show==="open"?a.open&&!(a.start>TODAY):AF.show==="sched"?a.open&&a.start>TODAY:!a.open));
  A.innerHTML=`<section class="card"><h2>Assign work</h2>
  <p class="sub">1. Pick what to assign. You can check several. &nbsp; 2. Pick the class hours (or certain students). &nbsp; 3. Add a due date if you want. Students see it on their <a href="/assignments/" target="_blank" rel="noopener">My Assignments</a> page and it checks off when they turn it in.</p>
  <div class="filters" style="grid-template-columns:1fr 1.3fr 2fr"><label>Grade<select id="cG"><option value="">All grades</option>${["5","6","7","8"].map(g=>`<option value="${g}"${AF.g===g?" selected":""}>${g}th grade</option>`).join("")}${AREA==="sci"?`<option value="cr"${AF.g==="cr"?" selected":""}>Careers</option>`:""}</select></label>
  <label>Type<select id="cY"><option value="">All types</option>${TYPES.concat(BENCAT.length?["9 Weeks / Semester"]:[]).map(t=>`<option${AF.y===t?" selected":""}>${t}</option>`).join("")}<option${AF.y==="Custom link"?" selected":""}>Custom link</option></select></label>
  <label>Search<input id="cQ" type="search" placeholder="Title or standard, like 6.LS1.1" value="${esc(AF.q)}"></label></div>
  ${AF.y==="Custom link"?`<div class="tf" style="margin-bottom:10px"><label>Title<input id="kT" placeholder="Bill Nye: Sound video" value="${esc(AF.kt||"")}"></label><label>Link (web address)<input id="kU" type="url" placeholder="https://…" value="${esc(AF.ku||"")}"></label></div><p class="mini">Links to pages on this site are checked off automatically when the student spends a minute on the page. Other websites can't be tracked.</p>`
   :`<div class="tbl" style="max-height:320px;overflow:auto"><table><tbody>${shown.map(x=>`<tr><td style="width:36px"><input type="checkbox" class="cC" data-h="${esc(x.h)}" ${AF.sel.has(x.h)?"checked":""} aria-label="${esc(x.t)}" style="width:22px;height:22px;min-height:0"></td><td>${esc(x.t)}<br><span class="mini">${x.y}${x.g?" · "+gName(x.g):""}${x.s?" · "+esc(x.s):""}${x.k?"":" · not graded or tracked"}</span></td><td><a href="${esc(x.h)}" target="_blank" rel="noopener" class="mini">Preview</a></td></tr>`).join("")||`<tr><td>Nothing matches. Try another grade, type, or search.</td></tr>`}</tbody></table></div>
   <p class="mini">${pool.length>80?`Showing the first 80 of ${pool.length}. Narrow it with the filters. `:""}${selItems.length?`<b>${selItems.length} selected:</b> ${selItems.slice(0,6).map(x=>esc(x.t)).join("; ")}${selItems.length>6?"…":""} <button id="cClr" style="min-height:30px;padding:2px 10px">Clear</button>`:"Nothing selected yet."}</p>`}
  <h3 style="margin:14px 0 6px">Assign to</h3>
  <div class="row"><label class="row" style="gap:6px"><input type="radio" name="who" value="hours" ${AF.who==="hours"?"checked":""} style="width:20px;height:20px;min-height:0"> Whole class hours</label><label class="row" style="gap:6px"><input type="radio" name="who" value="stu" ${AF.who==="stu"?"checked":""} style="width:20px;height:20px;min-height:0"> Certain students</label></div>
  ${AF.who==="hours"?`<div class="row" style="margin:8px 0">${HRS.map(h=>`<label class="btnlike" style="gap:6px;display:inline-flex;align-items:center"><input type="checkbox" class="hC" value="${h}" ${AF.hours.has(h)?"checked":""} style="width:20px;height:20px;min-height:0"> ${h} <span class="mini">(${hrCount(h)})</span></label>`).join("")}</div>`
   :rosterBy.length?`<div style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:8px 0">${rosterBy.map(([h,l])=>`<p style="margin:6px 0 2px"><b>${h} hour</b></p>${l.map(x=>`<label class="row" style="gap:6px;margin:2px 0"><input type="checkbox" class="uC" value="${esc(x.name)}" ${AF.stu.has(x.name)?"checked":""} style="width:20px;height:20px;min-height:0"> ${esc(x.name)}</label>`).join("")}`).join("")}</div>`:`<p class="mini">Add students on the Roster tab first.</p>`}
  <div class="tf" style="grid-template-columns:200px 1fr auto"><label>Due date (optional)<input type="date" id="cD"></label><label>Note for students (optional)<input id="cN" maxlength="200" placeholder="Finish parts 1–3 in class."></label><button class="pri" id="cGo">Assign</button></div>
  <p class="mini" id="cMsg" aria-live="polite"></p>
  ${AF.who==="hours"&&RO.roster.length===0?`<p class="mini">Tip: your rosters are empty, so you'll see progress only after you add students on the Roster tab. Students in a chosen hour still see the assignment.</p>`:""}</section>

  <section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Assigned work</h2><div class="row"><select id="sh"><option value="open"${AF.show==="open"?" selected":""}>Open</option><option value="sched"${AF.show==="sched"?" selected":""}>Scheduled (not started)</option><option value="closed"${AF.show==="closed"?" selected":""}>Closed</option><option value="all"${AF.show==="all"?" selected":""}>All</option></select><button id="aRef">Refresh</button></div></div>
  ${L.length?L.map(a=>{const T=targets(a),D=T.filter(t=>doneRow(a,t)),pct=T.length?Math.round(100*D.length/T.length):0;
    return `<div class="asg" data-id="${esc(a.id)}" style="border-top:1px solid var(--line);padding:12px 0">
     <div class="row" style="justify-content:space-between;align-items:flex-start"><div><b><a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.title)}</a></b>${a.open?"":` <span class="mini">(closed)</span>`}<br>
     <span class="mini">${esc(a.type)} · ${a.students.length?a.students.length+" student"+(a.students.length===1?"":"s"):"Hours: "+esc(a.hours.join(", ")||"none")}${a.start&&a.start>isoD(new Date())?` · <b>Starts ${parseD(a.start).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</b>`:""}${a.guide?" · from pacing guide":""}${a.due?" · ":""}</span>${a.due?`<span class="mini">${dueTxt(a.due)}</span>`:""}${a.note?`<br><span class="mini">Note: ${esc(a.note)}</span>`:""}</div>
     <div class="row">${a.key?`<span><b>${D.length}</b> of ${T.length} done</span>`:`<span class="mini">Not tracked</span>`}<button class="xW">${AF.open===a.id?"Hide":"Who's done?"}</button><a class="btnlike" href="/tests/teacher/push-back/?id=${encodeURIComponent(a.id)}" title="Move it to a later day and update your lesson plan" style="text-decoration:none">⏩ Push later</a><button class="xG" title="Post to Google Classroom" aria-label="Post ${esc(a.title)} to Google Classroom">Classroom</button><button class="xO">${a.open?"Close":"Reopen"}</button><button class="xR">Delete</button></div></div>
     ${a.key&&T.length?`<div class="meter" aria-hidden="true" style="margin-top:8px"><i style="width:${pct}%"></i></div>`:""}
     ${AF.open===a.id?`<div class="tbl" style="margin-top:10px"><table><thead><tr><th>Student</th><th>Hour</th><th>Status</th><th>Turned in</th><th class="n">Score</th></tr></thead><tbody>${T.map(t=>({t,r:doneRow(a,t)})).sort((p,q)=>(p.r?1:0)-(q.r?1:0)||p.t.name.localeCompare(q.t.name)).map(({t,r})=>`<tr><td>${esc(t.name)}</td><td>${esc(t.hour)}</td><td>${a.key?r?`<span class="yes">✓ Done</span>`:`<span class="no">✗ Not yet</span>`:"—"}</td><td>${r?fmt(r.at):""}</td><td class="n">${r?scoreCell(r):""}</td></tr>`).join("")||`<tr><td colspan="5">No roster students in ${esc(a.hours.join(", ")||"these hours")} yet. Add them on the Roster tab.</td></tr>`}</tbody></table></div>`:""}</div>`}).join(""):`<p class="mini">${AS.items.length?"Nothing here. Change Open to All.":"No assignments yet."}</p>`}</section>`;
  const keep=(id)=>{const el=$(id),p=el.selectionStart;drawAsg();const n=$(id);n.focus();try{n.setSelectionRange(p,p)}catch(e){}};
  $("cG").onchange=e=>{AF.g=e.target.value;drawAsg()};$("cY").onchange=e=>{AF.y=e.target.value;drawAsg()};$("cQ").oninput=e=>{AF.q=e.target.value;keep("cQ")};
  A.querySelectorAll(".cC").forEach(c=>c.onchange=()=>{c.checked?AF.sel.add(c.dataset.h):AF.sel.delete(c.dataset.h);const p=A.querySelector(".tbl").scrollTop;drawAsg();A.querySelector(".tbl").scrollTop=p});
  if($("kT")){$("kT").oninput=e=>AF.kt=e.target.value;$("kU").oninput=e=>AF.ku=e.target.value;}
  if($("cClr"))$("cClr").onclick=()=>{AF.sel.clear();drawAsg()};
  A.querySelectorAll("input[name=who]").forEach(r=>r.onchange=()=>{AF.who=r.value;drawAsg()});
  A.querySelectorAll(".hC").forEach(c=>c.onchange=()=>{c.checked?AF.hours.add(c.value):AF.hours.delete(c.value)});
  A.querySelectorAll(".uC").forEach(c=>c.onchange=()=>{c.checked?AF.stu.add(c.value):AF.stu.delete(c.value)});
  $("sh").onchange=e=>{AF.show=e.target.value;drawAsg()};$("aRef").onclick=()=>asgView(true);
  $("cGo").onclick=async()=>{const msg=$("cMsg");let items;
    if(AF.y==="Custom link"){const t=$("kT").value.trim(),u=$("kU").value.trim();if(!t||!/^https?:\/\//.test(u)){msg.textContent="Type a title and a full web address that starts with https://";return}
      let key="",link=u;try{const x=new URL(u);if(x.hostname===location.hostname){link=x.pathname+x.search;key="lab:"+x.pathname}}catch(e){}
      items=[{title:t,type:"Link",link,key,grade:AF.g}]}
    else{items=selItems.map(x=>({title:x.t,type:x.y,link:x.h,key:x.k,grade:String(x.g||"")}));if(!items.length){msg.textContent="Check at least one thing to assign.";return}}
    const who=AF.who==="hours"?{hours:[...AF.hours]}:{students:[...AF.stu]};
    if(AF.who==="hours"&&!who.hours.length){msg.textContent="Choose at least one class hour.";return}
    if(AF.who==="stu"&&!who.students.length){msg.textContent="Check at least one student.";return}
    const due=$("cD").value,note=$("cN").value.trim();
    $("cGo").disabled=true;msg.textContent="Assigning…";
    const r=await api({action:"addAssignments",items:items.map(x=>Object.assign(x,who,{area:AREA,due,note}))});
    if(!r.ok){msg.textContent="Could not assign: "+r.error;$("cGo").disabled=false;return}
    AF.sel.clear();AF.stu.clear();AF.kt=AF.ku="";await asgView(true);const gc=items.map(x=>({title:x.title,link:x.link,note,due}));
    $("cMsg").innerHTML=`✓ Assigned ${r.added} item${r.added===1?"":"s"}. <button type="button" id="cGC" style="min-height:32px;padding:2px 12px;margin-left:6px">Also post to Google Classroom</button>`;$("cGC").onclick=()=>gcOpen(gc)};
  A.querySelectorAll(".asg").forEach(d=>{const a=AS.items.find(x=>x.id===d.dataset.id),q=c=>d.querySelector(c);
    q(".xW").onclick=()=>{AF.open=AF.open===a.id?null:a.id;drawAsg()};
    q(".xG").onclick=()=>gcOpen([{title:a.title,link:a.link,note:a.note,due:a.due}]);
    q(".xO").onclick=async()=>{q(".xO").disabled=true;const r=await api({action:"updateAssignment",id:a.id,changes:{open:!a.open}});if(!r.ok)alert("Could not save: "+r.error);asgView(true)};
    q(".xR").onclick=async()=>{if(!confirm("Delete \""+a.title+"\"? Students will no longer see it. Their turned-in work stays in your results."))return;q(".xR").disabled=true;const r=await api({action:"removeAssignment",id:a.id});if(!r.ok)alert("Could not delete: "+r.error);asgView(true)};});
}

/* ---------- 9 weeks and semester tests (teacher builder) ---------- */
let BN={items:[],loaded:false},BF={grade:"",sel:new Set(),edit:null};
const BENCH_PAGE="/tests/benchmark/";
const SUBJN={sci:{5:"Science",6:"Science",7:"Science",8:"Science",cr:"Careers"},ss:{5:"U.S. History",6:"Geography",7:"Geography",8:"U.S. History"},ela:{5:"ELA",6:"ELA",7:"ELA",8:"ELA"},math:{5:"Math",6:"Math",7:"Math",8:"Pre-Algebra"}};
const WSBASE=a=>({ss:"/geography/worksheets/data/g",ela:"/ela/worksheets/data/g",math:"/math/worksheets/data/g"})[a]||"/virtual-labs/worksheets/data/g";
const stdInfo=()=>{const M={};CAT.forEach(x=>{if(x.y==="Worksheet"){const o=M[x.s]||(M[x.s]={std:x.s,g:String(x.g),ws:0,title:""});o.ws++}if(x.y==="Explorer"){const o=M[x.s]||(M[x.s]={std:x.s,g:String(x.g),ws:0,title:""});o.title=x.t.replace(/^.*?Explorer:\s*/,"")}});const T=window.MW_STDT||{};Object.values(M).forEach(o=>{if(T[o.std])o.title=T[o.std]});return M};
const ordStd=s=>String(s).replace(/[0-9]+/g,n=>n.padStart(3,"0"));
async function loadBench(){const j=await api({action:"benchList"});if(!j.ok)throw new Error(j.error);BN={items:j.items.filter(b=>b.area===AREA),loaded:true};return BN}
async function benchView(force){
  const E=$("ben");
  if(!BN.loaded||force){E.innerHTML=`<p class="sub">Loading tests…</p>`;
    try{await Promise.all([loadBench(),ROWS.length&&!force?0:api({action:"results",area:AREA}).then(j=>{if(j.ok)ROWS=j.rows.slice().reverse()})])}
    catch(e){E.innerHTML=`<section class="card"><h2>Could not load</h2><p>${e.message==="signin"?"Your sign-in expired. Sign out and sign in again.":"Check your internet and try again. ("+esc(e.message)+")"}</p><button class="pri" id="bRetry">Try again</button></section>`;$("bRetry").onclick=()=>benchView(true);return}}
  drawBench();
}
/* Answer key: rebuild the exact test students get (same worksheets, same seed) and open it as a printable page */
async function benchQuestions(b,auto){if(b.custom&&!auto){const j=await api({action:"benchQGet",id:b.id});if(j.ok&&Array.isArray(j.qs)&&j.qs.length)return j.qs}const base=WSBASE(b.area);
  const gs=[...new Set([b.grade].concat(b.standards.map(x=>String(x)[0])).filter(g=>/^[5-8]$/.test(g)))],box={};
  for(const g of gs){const r=await fetch(base+g+".js",{cache:"no-cache"});if(!r.ok)throw new Error("worksheets for grade "+g);new Function("window",await r.text())(box)}
  return window.buildBench(b,box.WS||[],b.seed)}
async function openKey(b,student){const w=window.open("","_blank");if(!w){alert("Your browser blocked the new tab. Allow pop-ups for this site and try again.");return}
  w.document.write("<p style='font:16px system-ui;padding:20px'>Building…</p>");
  let Q;try{Q=await benchQuestions(b)}catch(e){w.document.body.innerHTML="<p style='font:16px system-ui;padding:20px'>Could not load the questions ("+esc(e.message)+").</p>";return}
  const L="ABCDEFGHIJ",subj=SUBJN[b.area][b.grade]||"",mcN=Q.filter(q=>q.k==="mc").length;
  const ans=(q,i)=>q.k==="mc"?L[q.o.indexOf(q.a)]+". "+q.a:q.a;
  const items=Q.map((q,i)=>{const n=i+1;
    if(q.k==="mc")return `<li class="q"><div><b>${n}.</b> ${esc(q.q)} <span class="t">${esc(q.std)}</span></div><ol class="o">${q.o.map((o,k)=>`<li class="${!student&&o===q.a?"ok":""}"><b>${L[k]}.</b> ${esc(o)}${!student&&o===q.a?" ✔":""}</li>`).join("")}</ol></li>`;
    const p=q.q.split("___");return `<li class="q"><div><b>${n}.</b> ${esc(p[0])}<span class="bl">${student?"":esc(q.a)}</span>${esc(p[1]||"")} <span class="t">${esc(q.std)}</span></div></li>`}).join("");
  const bank=[...new Set(Q.filter(q=>q.k==="fb").flatMap(q=>q.o))].sort((x,y)=>x.localeCompare(y));
  const quick=student?"":`<section class="quick"><h2>Quick key</h2><div class="grid">${Q.map((q,i)=>`<span><b>${i+1}.</b> ${esc(q.k==="mc"?L[q.o.indexOf(q.a)]:q.a)}</span>`).join("")}</div></section>`;
  w.document.open();w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(b.title)} ${student?"Test":"Answer Key"}</title><style>
  body{font:15px/1.45 Lexend,system-ui,sans-serif;color:#111;max-width:860px;margin:auto;padding:24px}h1{font-size:24px;margin:0}h2{font-size:18px;margin:18px 0 8px}
  .meta{color:#555;margin:4px 0 14px}.bar{display:flex;gap:8px;margin:10px 0}.bar button{font:600 14px system-ui;padding:8px 14px;border-radius:10px;border:2px solid #0b6e7a;background:#fff;cursor:pointer}.bar button.p{background:#0b6e7a;color:#fff}
  ol.qs{padding-left:0;list-style:none}li.q{margin:0 0 12px;break-inside:avoid}ol.o{list-style:none;padding-left:22px;margin:4px 0}ol.o li.ok{font-weight:700;background:#dff3e4}
  .t{font-size:11px;color:#666;border:1px solid #ccc;border-radius:6px;padding:0 5px;margin-left:4px}.bl{display:inline-block;min-width:130px;border-bottom:1.5px solid #111;margin:0 4px;font-weight:700;color:#0a6b2f;text-align:center}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:2px 12px;font-size:14px}.quick{border:2px solid #0b6e7a;border-radius:12px;padding:6px 14px 12px}
  .bank{border:1.5px solid #111;border-radius:10px;padding:8px 12px;columns:3;font-size:14px}.nm{display:flex;gap:30px;margin:10px 0}.nm span{flex:1;border-bottom:1px solid #111}
  @media print{.bar{display:none}body{padding:0}}</style></head><body>
  <div class="bar"><button class="p" onclick="print()">🖨 Print</button></div>
  <h1>${esc(b.title)} — ${student?"Test":"Answer Key"}</h1><div class="meta">${esc(b.kind)} · ${b.grade}th Grade ${esc(subj)} · Standards ${esc(b.standards.join(", "))} · ${Q.length} questions (${mcN} multiple choice, ${Q.length-mcN} fill in the blank)</div>
  ${student?`<div class="nm">Name <span></span> Hour <span style="flex:.3"></span> Date <span style="flex:.5"></span></div>`:`<div class="meta"><b>These are the same questions, in the same order, that students see when they take this test online.</b> If you choose "Pick new test questions" when editing the test, open a new key.</div>`}
  ${quick}<h2>${mcN?"Questions":""}</h2><ol class="qs">${items}</ol>
  ${student&&bank.length?`<h2>Word bank for fill-in-the-blank</h2><div class="bank">${bank.map(esc).join("<br>")}</div>`:""}
  </body></html>`);w.document.close()}
/* Pick and edit the questions on a 9 Weeks / Semester test (server version 12) */
let QE=null;
async function loadBenchWS(b){const base=WSBASE(b.area);
  const gs=[...new Set([b.grade].concat(b.standards.map(x=>String(x)[0])).filter(g=>/^[5-8]$/.test(g)))],box={};
  for(const g of gs){const r=await fetch(base+g+".js",{cache:"no-cache"});if(!r.ok)throw new Error("worksheets for grade "+g);new Function("window",await r.text())(box)}return box.WS||[]}
function benchPool(b,WS){const out=[];b.standards.forEach(std=>WS.filter(w=>w.std===std).forEach(w=>{
  (w.mc||[]).forEach((q,i)=>out.push({k:"mc",std,q:q[0],a:q[1],o:q.slice(1),src:w.id+"m"+i}));
  const bank=(w.fib||[]).map(x=>x[1]).concat(w.bk||[]);(w.fib||[]).forEach((q,i)=>out.push({k:"fb",std,q:q[0],a:q[1],o:bank.slice(),src:w.id+"f"+i}))}));return out}
async function openQEdit(b){const E=$("ben");E.innerHTML=`<section class="card"><p>Loading the questions…</p></section>`;scrollTo(0,0);
  try{const WS=await loadBenchWS(b),Q=(await benchQuestions(b)).map(q=>Object.assign({},q,{o:q.o.slice()}));QE={b,WS,Q,pool:benchPool(b,WS),ed:new Set(),dirty:false,addS:b.standards[0],addK:"mc",browse:false};drawQEdit()}
  catch(e){E.innerHTML=`<section class="card"><p>Could not load the questions (${esc(e.message)}).</p><button id="qeBack">← Back to tests</button></section>`;$("qeBack").onclick=()=>drawBench()}}
function drawQEdit(){const {b,Q}=QE,E=$("ben"),L="ABCDEFGH",used=new Set(Q.map(q=>q.src).filter(Boolean));
  const mcN=Q.filter(q=>q.k==="mc").length,avail=QE.pool.filter(p=>!used.has(p.src));
  const per=b.standards.map(s=>`${esc(stdT(s)?s+" "+stdT(s):s)}: <b>${Q.filter(q=>q.std===s).length}</b>`).join(" · ");
  const card=(q,i)=>{const ed=QE.ed.has(i);
    const head=`<div class="row" style="justify-content:space-between;gap:6px"><span><b>${i+1}.</b> <span class="pill">${esc(q.std)}</span> <span class="mini">${q.k==="mc"?"Multiple choice":"Fill in the blank"}${q.src?"":" · written by you"}</span></span>
      <span class="row" style="gap:4px"><button class="qU" title="Move up" ${i?"":"disabled"}>↑</button><button class="qD" title="Move down" ${i<Q.length-1?"":"disabled"}>↓</button><button class="qS" title="Swap for a different question on the same standard">🔄 Swap</button><button class="qE">${ed?"✓ Done":"✎ Edit"}</button><button class="qX" title="Remove this question">✕</button></span></div>`;
    if(!ed)return `<div class="qe" data-i="${i}" style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0">${head}<p style="margin:6px 0">${esc(q.q)}</p>
      ${q.k==="mc"?`<ol style="list-style:none;padding-left:10px;margin:0">${q.o.map((o,k)=>`<li${o===q.a?' style="font-weight:700;color:#2e7d4f"':""}>${L[k]}. ${esc(o)}${o===q.a?" ✔":""}</li>`).join("")}</ol>`:`<p class="mini" style="margin:0">Answer: <b style="color:#2e7d4f">${esc(q.a)}</b></p>`}</div>`;
    return `<div class="qe" data-i="${i}" style="border:2px solid var(--acc);border-radius:12px;padding:10px 12px;margin:8px 0">${head}
      <label class="mini" style="display:block;margin-top:6px">Question${q.k==="fb"?' (put ___ where the blank goes)':""}<textarea class="qQ" rows="2" style="width:100%;display:block">${esc(q.q)}</textarea></label>
      ${q.k==="mc"?q.o.map((o,k)=>`<div class="row" style="gap:6px;margin:4px 0;flex-wrap:nowrap"><input type="radio" name="qa${i}" class="qR" data-k="${k}" ${o===q.a?"checked":""} title="Correct answer" style="width:20px;height:20px;min-height:0;flex:none"><b>${L[k]}.</b><input class="qO" data-k="${k}" value="${esc(o)}" style="flex:1"><button class="qOx" data-k="${k}" title="Remove choice" ${q.o.length>2?"":"disabled"}>✕</button></div>`).join("")+`<button class="qOa" ${q.o.length<6?"":"disabled"}>+ Add a choice</button> <span class="mini">The checked circle is the correct answer.</span>`
       :`<label class="mini" style="display:block">Correct answer<input class="qA" value="${esc(q.a)}" style="display:block;width:100%"></label><label class="mini" style="display:block">Word bank choices (comma separated)<input class="qB" value="${esc(q.o.join(", "))}" style="display:block;width:100%"></label>`}</div>`};
  const browse=QE.browse?avail.filter(p=>p.std===QE.addS&&p.k===QE.addK).slice(0,40):[];
  E.innerHTML=`<section class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><h2 style="margin:0">Questions: ${esc(b.title)}</h2>
   <p class="mini" style="margin:4px 0">${Q.length} questions (${mcN} multiple choice, ${Q.length-mcN} fill in the blank) · ${per}</p></div>
   <div class="row" style="gap:6px"><button class="pri" id="qeSave">💾 Save these questions</button><button id="qeBack">← Back to tests</button></div></div>
  <p class="mini">Students taking this test get exactly these questions, in this order, and the answer key and paper copy match. 🔄 Swap trades a question for another one on the same standard. ✎ Edit lets you rewrite a question or its answers.${b.custom?` <button id="qeAuto" style="min-height:28px">Go back to automatic questions</button>`:""}</p>
  <p class="mini" id="qeMsg" aria-live="polite">${QE.dirty?"You have unsaved changes.":""}</p>
  ${Q.map(card).join("")}
  <div style="border:1px dashed var(--line);border-radius:12px;padding:10px 12px;margin-top:12px"><b>Add a question</b>
   <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><select id="qeS">${b.standards.map(s=>`<option value="${esc(s)}"${s===QE.addS?" selected":""}>${esc(s)}${stdT(s)?" "+esc(stdT(s)):""} (${avail.filter(p=>p.std===s).length} unused)</option>`).join("")}</select>
   <select id="qeK"><option value="mc"${QE.addK==="mc"?" selected":""}>Multiple choice</option><option value="fb"${QE.addK==="fb"?" selected":""}>Fill in the blank</option></select>
   <button id="qeR">🎲 Add a random one</button><button id="qeBr">${QE.browse?"Hide list":"📋 Pick from the list"}</button><button id="qeW">✍ Write my own</button></div>
   ${QE.browse?(browse.length?browse.map(p=>`<div class="row" style="gap:8px;flex-wrap:nowrap;border-top:1px solid var(--line);padding:6px 0"><button class="qeP" data-src="${esc(p.src)}" style="flex:none">+ Add</button><span>${esc(p.q)} <span class="mini">Answer: ${esc(p.a)}</span></span></div>`).join(""):`<p class="mini">No unused questions of that kind for ${esc(QE.addS)}.</p>`):""}</div></section>`;
  const mark=()=>{QE.dirty=true;const m=$("qeMsg");if(m)m.textContent="You have unsaved changes."};
  const rd=()=>{snapQE();drawQEdit()};
  E.querySelectorAll(".qe").forEach(c=>{const i=+c.dataset.i,q=Q[i],g=s=>c.querySelector(s);
    g(".qU").onclick=()=>{snapQE();[Q[i-1],Q[i]]=[Q[i],Q[i-1]];QE.ed=new Set();mark();drawQEdit()};
    g(".qD").onclick=()=>{snapQE();[Q[i+1],Q[i]]=[Q[i],Q[i+1]];QE.ed=new Set();mark();drawQEdit()};
    g(".qX").onclick=()=>{snapQE();Q.splice(i,1);QE.ed=new Set();mark();drawQEdit()};
    g(".qE").onclick=()=>{snapQE();QE.ed.has(i)?QE.ed.delete(i):QE.ed.add(i);drawQEdit()};
    g(".qS").onclick=()=>{snapQE();const c2=QE.pool.filter(p=>p.std===q.std&&p.k===q.k&&!Q.some(x=>x.src===p.src));if(!c2.length){alert(`There are no more unused ${q.k==="mc"?"multiple choice":"fill-in-the-blank"} questions for ${q.std}. You can ✎ Edit this one instead.`);return}
      const p=c2[Math.floor(Math.random()*c2.length)];Q[i]=Object.assign({},p,{o:p.k==="mc"?shufA(p.o):p.o.slice()});QE.ed.delete(i);mark();drawQEdit()};
    if(QE.ed.has(i)){c.querySelectorAll("input,textarea").forEach(x=>x.addEventListener("input",mark));
      c.querySelectorAll(".qOx").forEach(x=>x.onclick=()=>{snapQE();const k=+x.dataset.k;const o=q.o[k];q.o.splice(k,1);if(q.a===o)q.a=q.o[0]||"";mark();drawQEdit()});
      const oa=g(".qOa");if(oa)oa.onclick=()=>{snapQE();q.o.push("");mark();drawQEdit()}}});
  $("qeS").onchange=e=>{snapQE();QE.addS=e.target.value;drawQEdit()};$("qeK").onchange=e=>{snapQE();QE.addK=e.target.value;drawQEdit()};
  const addP=p=>{Q.push(Object.assign({},p,{o:p.k==="mc"?shufA(p.o):p.o.slice()}));mark()};
  $("qeR").onclick=()=>{snapQE();const c2=avail.filter(p=>p.std===QE.addS&&p.k===QE.addK);if(!c2.length){alert("No unused questions of that kind for "+QE.addS+".");return}addP(c2[Math.floor(Math.random()*c2.length)]);drawQEdit()};
  $("qeBr").onclick=()=>{snapQE();QE.browse=!QE.browse;drawQEdit()};
  E.querySelectorAll(".qeP").forEach(x=>x.onclick=()=>{snapQE();const p=QE.pool.find(y=>y.src===x.dataset.src);if(p){addP(p);drawQEdit()}});
  $("qeW").onclick=()=>{snapQE();Q.push(QE.addK==="mc"?{k:"mc",std:QE.addS,q:"",a:"",o:["","","",""],src:""}:{k:"fb",std:QE.addS,q:"___",a:"",o:[],src:""});QE.ed.add(Q.length-1);mark();drawQEdit()};
  $("qeBack").onclick=()=>{snapQE();if(QE.dirty&&!confirm("Leave without saving your question changes?"))return;QE=null;drawBench()};
  if($("qeAuto"))$("qeAuto").onclick=async()=>{if(!confirm("Throw away your hand-picked questions and go back to the automatic set?"))return;const r=await api({action:"benchQClear",id:b.id});if(!r.ok){alert("Could not change that: "+r.error);return}QE=null;await benchView(true)};
  $("qeSave").onclick=async()=>{snapQE();const m=$("qeMsg");
    const bad=Q.findIndex(q=>!q.q.trim()||!q.a.trim()||(q.k==="mc"?q.o.filter(o=>o.trim()).length<2||!q.o.includes(q.a):!q.q.includes("___")));
    if(bad>=0){m.textContent=`Question ${bad+1} isn't finished: it needs question text, ${Q[bad].k==="mc"?"at least 2 choices, and a correct answer checked":"a ___ blank and a correct answer"}.`;QE.ed.add(bad);drawQEdit();return}
    if(!Q.length){m.textContent="Add at least one question.";return}
    $("qeSave").disabled=true;m.textContent="Saving…";
    const qs=Q.map(q=>({k:q.k,std:q.std,q:q.q.trim(),a:q.a.trim(),o:(q.k==="mc"?q.o.map(o=>o.trim()).filter(Boolean):[...new Set(q.o.map(o=>o.trim()).filter(Boolean).concat(q.a.trim()))]),src:q.src||""}));
    const r=await api({action:"benchQSave",id:b.id,qs});if(!r.ok){m.textContent="Could not save: "+r.error;$("qeSave").disabled=false;return}
    b.custom=true;QE.dirty=false;QE.ed=new Set();drawQEdit();$("qeMsg").textContent=`✓ Saved ${r.n} questions. Students taking the test now get exactly these.`};
}
function snapQE(){if(!QE)return;document.querySelectorAll("#ben .qe").forEach(c=>{const i=+c.dataset.i,q=QE.Q[i];if(!q||!QE.ed.has(i))return;const g=s=>c.querySelector(s);
  q.q=g(".qQ").value;if(q.k==="mc"){c.querySelectorAll(".qO").forEach(x=>{q.o[+x.dataset.k]=x.value});const r=c.querySelector(".qR:checked");q.a=r?q.o[+r.dataset.k]:""}
  else{q.a=g(".qA").value;q.o=g(".qB").value.split(",").map(x=>x.trim()).filter(Boolean)}})}
const shufA=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function drawBench(){
  const E=$("ben"),M=stdInfo(),ed=BF.edit?BN.items.find(b=>b.id===BF.edit):null;
  if(!BF.grade)BF.grade=ed?ed.grade:"6";
  const F=BF.f||(ed?{t:ed.title,k:ed.kind,m:ed.mc,f:ed.fib}:{t:"",k:"9 Weeks",m:40,f:10});
  const S=Object.values(M).filter(x=>x.g===BF.grade&&(x.ws||!/–/.test(x.std))).sort((a,b)=>ordStd(a.std)<ordStd(b.std)?-1:1);
  const selS=S.filter(x=>BF.sel.has(x.std)),maxMc=selS.reduce((a,x)=>a+x.ws*10,0),maxFb=selS.reduce((a,x)=>a+x.ws*5,0);
  const subj=g=>SUBJN[AREA][g];
  const res=id=>ROWS.filter(x=>x.id==="bench:"+id);
  E.innerHTML=`<section class="card"><h2>${ed?"Edit":"Make"} a 9 Weeks or Semester test</h2>
  <p class="sub">Check the standards to combine. Questions come from the worksheets for each standard and are spread evenly across them. Every student gets the same test questions; the Review gives fresh practice questions each time. Students find it on the <a href="${BENCH_PAGE}?a=${AREA}" target="_blank" rel="noopener">9 Weeks &amp; Semester Tests</a> page.</p>
  <div class="tf" style="grid-template-columns:2fr 1fr 1fr"><label>Title<input id="bT" maxlength="120" placeholder="Quarter 2 Review" value="${esc(F.t)}"></label>
  <label>Kind<select id="bK"><option${F.k!=="Semester"?" selected":""}>9 Weeks</option><option${F.k==="Semester"?" selected":""}>Semester</option></select></label>
  <label>Grade<select id="bG">${["5","6","7","8"].map(g=>`<option value="${g}"${BF.grade===g?" selected":""}>${g}th ${subj(g)}</option>`).join("")}</select></label></div>
  <h3 style="margin:16px 0 6px">Standards <span class="mini">(${selS.length} checked)</span> <button id="bAll" style="min-height:30px;padding:2px 10px">Check all</button> <button id="bNone" style="min-height:30px;padding:2px 10px">Clear</button></h3>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:6px 14px;border:1px solid var(--line);border-radius:12px;padding:10px 14px;max-height:340px;overflow:auto">${S.length?S.map(x=>`<label class="row" style="gap:8px;align-items:flex-start;flex-wrap:nowrap"><input type="checkbox" class="bS" value="${esc(x.std)}" ${BF.sel.has(x.std)?"checked":""} ${x.ws?"":"disabled"} style="width:20px;height:20px;min-height:0;margin-top:3px"><span><b>${esc(x.std)}</b> ${esc(x.title)}<br><span class="mini">${x.ws?x.ws*10+" multiple choice · "+x.ws*5+" blanks available":"No worksheets yet"}</span></span></label>`).join(""):`<p class="mini">No standards found for this grade.</p>`}</div>
  <div class="tf" style="grid-template-columns:1fr 1fr 2fr;margin-top:12px"><label>Multiple choice questions<input type="number" id="bM" min="0" max="100" value="${esc(F.m)}"></label><label>Fill-in-the-blank questions<input type="number" id="bF" min="0" max="40" value="${esc(F.f)}"></label>
  <p class="mini" style="margin:0;align-self:center">${selS.length?`Up to ${maxMc} multiple choice and ${maxFb} blanks available for these standards.`:"Check at least one standard."}</p></div>
  <div class="row" style="margin-top:12px"><button class="pri" id="bSave">${ed?"Save changes":"Save test"}</button>${ed?`<label class="row" style="gap:6px"><input type="checkbox" id="bRe" style="width:20px;height:20px;min-height:0"> Pick new test questions</label><button id="bCancel">Cancel</button>`:""}<span class="mini" id="bMsg" aria-live="polite"></span></div></section>

  <section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Your 9 Weeks &amp; Semester tests</h2><button id="bRef">Refresh</button></div>
  ${BN.items.length?BN.items.slice().sort((a,b)=>a.grade.localeCompare(b.grade)||String(b.created).localeCompare(String(a.created))).map(b=>{const R=res(b.id),avg=R.length?Math.round(R.reduce((s,x)=>s+(Number(x.score)||0),0)/R.length):null;
    return `<div class="bn" data-id="${esc(b.id)}" style="border-top:1px solid var(--line);padding:12px 0"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><b>${esc(b.title)}</b> <span class="mini">${esc(b.kind)} · ${b.grade}th ${subj(b.grade)}${b.open?"":" · closed (students can't see it)"}</span><br>
    <span class="mini">Standards: ${esc(b.standards.join(", "))} · ${b.custom?"<b>✏️ hand-picked questions</b>":`${b.mc} multiple choice + ${b.fib} blanks`}</span><br>
    <span class="mini">${R.length?`<b>${R.length}</b> taken · average <b>${avg}</b>/100`:"Not taken yet"} · <a href="${BENCH_PAGE}?b=${encodeURIComponent(b.id)}&m=review" target="_blank" rel="noopener">Open review</a> · <a href="${BENCH_PAGE}?b=${encodeURIComponent(b.id)}&m=test" target="_blank" rel="noopener">Open test</a></span></div>
    <div class="row"><button class="bK" title="Answer key for the exact test students take">🔑 Answer key</button><button class="bP" title="Printable paper copy of the test">🖨 Paper copy</button><button class="bQ" title="Choose, swap, or rewrite the questions on this test">✏️ Questions</button><button class="bE">Edit</button><button class="bO">${b.open?"Close":"Open"}</button><button class="bD">Delete</button></div></div></div>`}).join(""):`<p class="mini">No tests yet. Make one above.</p>`}
  <p class="mini">Scores show up on the Results tab as tests named "9 Weeks: …" or "Semester: …". To assign one, open the Assignments tab and pick the type "9 Weeks / Semester".</p></section>`;
  const snap=()=>{BF.f={t:$("bT").value,k:$("bK").value,m:$("bM").value,f:$("bF").value}};
  $("bG").onchange=e=>{snap();BF.grade=e.target.value;BF.sel.clear();drawBench()};
  E.querySelectorAll(".bS").forEach(c=>c.onchange=()=>{snap();c.checked?BF.sel.add(c.value):BF.sel.delete(c.value);const y=E.querySelector("[style*=max-height]").scrollTop;drawBench();E.querySelector("[style*=max-height]").scrollTop=y});
  $("bAll").onclick=()=>{snap();S.filter(x=>x.ws).forEach(x=>BF.sel.add(x.std));drawBench()};
  $("bNone").onclick=()=>{snap();BF.sel.clear();drawBench()};
  $("bRef").onclick=()=>benchView(true);
  if($("bCancel"))$("bCancel").onclick=()=>{BF.edit=null;BF.f=null;BF.sel.clear();drawBench()};
  $("bSave").onclick=async()=>{const msg=$("bMsg"),t=$("bT").value.trim(),m=+$("bM").value,f=+$("bF").value;
    if(!t){msg.textContent="Give the test a title.";$("bT").focus();return}
    if(!selS.length){msg.textContent="Check at least one standard.";return}
    if(m+f<1){msg.textContent="Add at least one question.";return}
    if(m>maxMc||f>maxFb){msg.textContent=`These standards have only ${maxMc} multiple choice and ${maxFb} blanks. Lower the numbers or add standards.`;return}
    $("bSave").disabled=true;msg.textContent="Saving…";
    const r=await api({action:"saveBench",bench:{id:ed?ed.id:"",title:t,kind:$("bK").value,area:AREA,grade:BF.grade,standards:selS.map(x=>x.std),mc:m,fib:f,open:ed?ed.open:true,reshuffle:ed&&$("bRe")&&$("bRe").checked}});
    if(!r.ok){msg.textContent="Could not save: "+r.error;$("bSave").disabled=false;return}
    BF.edit=null;BF.f=null;BF.sel.clear();AS.loaded=false;await benchView(true);$("bMsg").textContent="✓ Saved. Students can find it on the 9 Weeks & Semester Tests page."};
  E.querySelectorAll(".bn").forEach(d=>{const b=BN.items.find(x=>x.id===d.dataset.id),q=c=>d.querySelector(c);
    q(".bK").onclick=()=>openKey(b,false);q(".bQ").onclick=()=>openQEdit(b);q(".bP").onclick=()=>openKey(b,true);
    q(".bE").onclick=()=>{BF.edit=b.id;BF.f=null;BF.grade=b.grade;BF.sel=new Set(b.standards);drawBench();scrollTo(0,0)};
    q(".bO").onclick=async()=>{q(".bO").disabled=true;const r=await api({action:"saveBench",bench:Object.assign({},b,{open:!b.open})});if(!r.ok)alert("Could not save: "+r.error);benchView(true)};
    q(".bD").onclick=async()=>{if(!confirm("Delete \""+b.title+"\"? Students will no longer see it. Scores already turned in stay in your results."))return;q(".bD").disabled=true;const r=await api({action:"removeBench",id:b.id});if(!r.ok)alert("Could not delete: "+r.error);benchView(true)};});
}

/* ---------- pacing guides (school calendar, lesson plans, scheduling) ---------- */
let PG={list:[],loaded:false,cur:null,dirty:false},LP=null;
Object.defineProperty(window,"mwPG",{get:()=>PG,configurable:true});
const PG_AUTO={"Slides":1,"Lesson sheet":1,"Worksheet":1,"Vocab sheet":1,"Vocab test":1,"Escape room":1,"Unit test":1,"9 Weeks / Semester":1,"Explorer":1};
const ICON={"Slides":"🖼️","Lesson sheet":"🗒️","Worksheet":"📄","Explorer":"🔭","Lab":"🔬","Review":"🔁","Vocab sheet":"📝","Vocab test":"📖","Escape room":"🔐","Unit test":"✅","9 Weeks / Semester":"🗓️","Link":"🔗","Real Life":"🌎"};
const DAYS=["M","T","W","Th","F"],DAYN=["Monday","Tuesday","Wednesday","Thursday","Friday"];
const SITE="https://gwalker84.github.io";
const isoD=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const parseD=s=>{const [y,m,d]=String(s).split("-").map(Number);return new Date(y,(m||1)-1,d||1)};
const addD=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return isoD(d)};
const shortD=s=>parseD(s).toLocaleDateString(undefined,{month:"short",day:"numeric"});
const mondayOf=s=>{const d=parseD(s),w=d.getDay();d.setDate(d.getDate()-((w+6)%7));return isoD(d)};
const stdCodes=s=>{const out=[];String(s||"").split(/,\s*/).forEach(x=>{x=x.trim();const m=x.match(/^(\d)\.([A-Z]+)(\d)\.(\d+)[–-](?:\d\.[A-Z]+\d\.)?(\d+)$/);if(m){for(let i=+m[4];i<=+m[5];i++)out.push(`${m[1]}.${m[2]}${m[3]}.${i}`)}else if(x)out.push(x)});return out};
/* Mr. Walker's 2026–2027 school calendar, from his lesson plan sheet. Week 1 = Aug 10. Winter break is not numbered. */
const CAL_2026={start:"2026-08-10",weeks:36,offWeeks:["2026-12-21","2026-12-28"],reviews:[10,19,28,36],
  dOff:{"2026-08-31":[0,0,0,0,1],"2026-09-07":[1,0,0,0,0],"2026-09-14":[0,0,0,0,1],"2026-10-12":[0,0,0,0,1],"2026-10-19":[1,0,0,0,1],"2026-11-02":[0,1,1,0,0],"2026-11-23":[0,0,1,1,1]}};
/* the School Calendar (shared/school-cal.js, loaded by the teacher bar) when it's there */
const calNow=()=>{if(window.MWCAL){const c=MWCAL.get();return {off:c.off.slice(),dOff:MWCAL.dOff()}}return {off:CAL_2026.offWeeks.slice(),dOff:JSON.parse(JSON.stringify(CAL_2026.dOff))}};
/* days off on the School Calendar that a guide doesn't have yet */
function calMissing(G){if(!window.MWCAL)return {weeks:[],days:[]};const c=MWCAL.get(),end=addD(G.start,7*60),wk=c.off.filter(m=>m>=G.start&&m<end&&!G.off.includes(m)),days=[];
  Object.keys(c.days).sort().forEach(d=>{if(d<G.start||d>=end)return;const m=mondayOf(d),k=(parseD(d).getDay()+6)%7;if(G.off.includes(m)||wk.includes(m))return;if(!((G.dOff[m]||[])[k]))days.push(d)});return {weeks:wk,days}}
const CLASSES={"sci5":{cls:"5th Grade Science",hour:"6th"},"sci6":{cls:"6th Grade Science",hour:"1st"},"sci78":{cls:"7th and 8th Science",hour:"3rd"},"scicr":{cls:"7th and 8th Careers",hour:"4th"},"ss6":{cls:"6th Grade History",hour:"5th"}};
/* Careers (7th & 8th) shares the Science teacher page: its guides use class "cr" */
const isCR=x=>/^\/careers\//.test((x&&x.h)||"");
const gradesOf=g=>g==="78"||g==="cr"?["7","8"]:[String(g)];
const pgName=g=>g==="78"||g==="cr"?"7th & 8th":g+"th";
const inGrade=(x,g)=>g==="cr"?isCR(x):isCR(x)?false:gradesOf(g).includes(String(x.g))||(x.gs||[]).some(v=>gradesOf(g).includes(String(v)));
const OBJ=()=>window.MW_OBJ||{};
const showStd=c=>(OBJ()[c]&&OBJ()[c].s)||c;
const stdT=c=>{const T=window.MW_STDT||{};return T[c]||T[showStd(c)]||""};
/* his lesson-plan codes back to site codes (social studies) */
const fromHis=c=>{c=String(c).replace(/^(\d)\.(\d)\.\d+$/,(m,g,s)=>g+"."+s);const M={"6.2":"6.2","6.3":"6.3"};const hit=Object.keys(OBJ()).find(k=>OBJ()[k].s&&OBJ()[k].s===c);return hit||c};
const catByH=()=>{if(!catByH.m){catByH.m={};CAT.forEach(x=>{if(x.h)catByH.m[x.h]=x})}return catByH.m};
const it=x=>({h:x.h,k:x.k||"",t:x.t,y:x.y,a:!!PG_AUTO[x.y],s:x.s||""});
const lpN=s=>String(s||"").toLowerCase().replace(/\s+/g," ").trim();
const defDue=(G,w)=>{const free=[0,1,2,3,4].filter(k=>!w.dOff[k]),last=free.length?free[free.length-1]:4;return G.opts.due==="fri"?addD(w.start,last):G.opts.due==="next"?addD(w.start,7):""};
const pack=G=>JSON.stringify({nWeeks:G.nWeeks,quarters:G.quarters,reviews:G.reviews,off:G.off,dOff:G.dOff,begin:G.begin,beginSet:!!G.beginSet,opts:G.opts,stdState:G.stdState||{},stdWeeks:G.stdWeeks||{},unitOrder:G.unitOrder||[],taughtStd:G.taughtStd||[],start:G.start,
  weeks:G.weeks.map(w=>({start:w.start,wk:w.wk,label:w.label,stds:w.stds,off:w.off?1:0,dOff:w.dOff,obj:w.obj,std:w.std,taught:w.taught?1:0,review:w.review?1:0,lock:w.lock?1:0,q:w.q,pn:w.pn||undefined,
    items:w.items.map(x=>{const c=x.h&&catByH()[x.h];const o={h:x.h,a:x.a?1:0,d:x.d};if(x.due)o.du=x.due;if(!c||c.t!==x.t)o.t=x.t;if(!c||c.y!==x.y)o.y=x.y;if(!c||(c.k||"")!==(x.k||""))o.k=x.k;if(x.bench)o.bench=x.bench;return o})}))});
const unpack=w=>Object.assign(w,{off:!!w.off,taught:!!w.taught,review:!!w.review,lock:!!w.lock,dOff:w.dOff||[0,0,0,0,0],items:(w.items||[]).map(o=>{const c=o.h&&catByH()[o.h]||{};return {h:o.h||"",t:o.t||c.t||"",y:o.y||c.y||"",k:o.k!=null?o.k:(c.k||""),s:c.s||"",a:!!o.a,d:o.d,due:o.du||"",bench:o.bench}})});
function weekDayFree(w,d){const free=[0,1,2,3,4].filter(i=>!w.dOff[i]);if(!free.length)return d;if(free.includes(d))return d;const f=free.find(i=>i>d);return f!=null?f:free[free.length-1]}
/* ---- state pacing guides (shared/pacing-data.js) ---- */
const paceKey=G=>AREA==="ss"?(G.grade==="6"?"ss6":""):AREA==="sci"?(G.grade==="cr"?"careers":"sci"+G.grade):"";
const paceOf=G=>{const k=paceKey(G);return k&&window.MW_PACE_WEEKS?window.MW_PACE_WEEKS(k):null};
const following=G=>G.opts.follow!==false&&!!paceOf(G);
const paceStds=G=>{const s=[];(paceOf(G)||[]).forEach(w=>w.s.forEach(x=>{if(!s.includes(x))s.push(x)}));return s};
const parentCode=c=>String(c).replace(/^(\d\.\d+)\.\d+$/,"$1");
const oldCode=c=>(window.MW_PACE_SITE||{})[c]||parentCode(c);
const siteCode=c=>CAT.some(x=>x.s===c&&x.y==="Worksheet")?c:(CAT.some(x=>x.s===oldCode(c)&&x.y==="Worksheet")?oldCode(c):c);
const wsNum=x=>{const m=String(x.t||"").match(/Worksheet (\d+)/);return m?+m[1]:0};
const focusOf=(G,w)=>{const p=w.pn&&(paceOf(G)||[]).find(x=>x.n===w.pn);return p?p.d:null};
const sheetItem=(G,pn,i,f)=>({h:`/assignments/lesson/?p=${paceKey(G)}&w=${pn}&d=${i}`,k:`ls:${paceKey(G)}-${pn}-${i}`,t:"Lesson Sheet: "+String(f||"").split(" — ")[0].replace(/^(Introduce|Maps and data|Sources|Apply|Assessment): /,"").slice(0,90),y:"Lesson sheet",a:true,d:i,s:""});
/* lesson sheets for the days of a week that have no site work */
function addSheets(G,w){const F=focusOf(G,w);if(!F)return 0;let n=0;[0,1,2,3,4].forEach(i=>{if(w.dOff[i]||w.items.some(x=>x.d===i))return;w.items.push(sheetItem(G,w.pn,i,F[i]));n++});sortItems(w);return n}
/* keep each week in lesson-day order; a standard's worksheets stay 1, 2, 3, 4 */
function sortItems(w){const pos=new Map(w.items.map((x,i)=>[x,i]));w.items.sort((a,b)=>(a.d-b.d)||((a.s||"")===(b.s||"")&&a.y==="Worksheet"&&b.y==="Worksheet"?wsNum(a)-wsNum(b):pos.get(a)-pos.get(b)))}
/* Plan the open weeks from the state pacing guide, week by week, skipping weeks whose standards are all crossed out. */
function followPlan(G,weeks,C,placedH,placedStd){
  const PW=paceOf(G),cr=s=>stdCrossed(G,s),done=new Set(weeks.filter(w=>w.lock&&w.pn).map(w=>w.pn));
  const P=G.paceThrough||0,q=PW.filter(p=>!done.has(p.n)&&(p.r||((p.n>P||p.s.some(s=>(G.stdState||{})[s]==="k"))&&(!p.s.length||p.s.some(s=>!cr(s))))));
  const content=q.filter(p=>!p.r),rev=q.filter(p=>p.r);
  const slots=weeks.filter(w=>!w.off&&!w.taught&&!w.review&&!w.lock&&w.wk>=G.begin),T=slots.length;
  let plan;if(content.length>=T)plan=content.slice(0,T);else{const r=rev.slice(-(T-content.length));plan=content.concat(Array(Math.max(0,T-content.length-r.length)).fill(null),r)}
  G.paceInfo={planned:plan.filter(Boolean).length,dropped:Math.max(0,content.length-T),flex:plan.filter(x=>!x).length};
  slots.forEach((w,i)=>{const p=plan[i];if(!p){w.label="Catch-up & review";return}w.pn=p.n;w.focus=p.d.slice();w.label=p.t;w.unit=p.u;w.stds=p.s.filter(s=>!cr(s))});
  /* group consecutive weeks of the same unit */
  const groups=[];slots.forEach(w=>{if(!w.pn)return;const g=groups[groups.length-1];if(g&&g.u===w.unit&&g.ws[g.ws.length-1]===slots[slots.indexOf(w)-1])g.ws.push(w);else groups.push({u:w.unit,ws:[w]})});
  const units=C.filter(x=>x.y==="Unit test"&&x.u&&x.ut);
  groups.forEach(g=>{g.codes=new Set();
    g.ws.forEach(w=>{const pw=PW.find(p=>p.n===w.pn);if(pw&&pw.h){w.stds.forEach(s=>{g.codes.add(siteCode(s));placedStd.add(siteCode(s))});pw.h.forEach(h=>{const x=catByH()[h];if(x&&!placedH.has(h)){placedH.add(h);w.items.push(it(x))}});return}
      w.stds.forEach(s=>{const sc=siteCode(s);g.codes.add(sc);if(placedStd.has(sc))return;placedStd.add(sc);
      CAT.filter(x=>x.s===sc&&(x.y==="Slides"||x.y==="Explorer")&&!placedH.has(x.h)).sort((a,b)=>(a.y==="Slides"?0:1)-(b.y==="Slides"?0:1)).forEach(x=>{placedH.add(x.h);w.items.push(it(x))});
      CAT.filter(x=>x.s===sc&&x.y==="Worksheet"&&!placedH.has(x.h)).sort((a,b)=>wsNum(a)-wsNum(b)).forEach(x=>{placedH.add(x.h);w.items.push(it(x))})})})});
  /* a site unit's vocab sheet opens its first guide unit; its review and tests close the last guide unit that teaches its standards */
  C.filter(x=>x.y==="Unit test"&&x.u&&x.ut).forEach(u=>{const cs=stdCodes(u.s),hit=groups.filter(g=>cs.some(c=>g.codes.has(c)));if(!hit.length)return;
    const first=hit[0].ws[0],lastG=hit[hit.length-1],last=lastG.ws[lastG.ws.length-1],mid=hit[0].ws[Math.floor((hit[0].ws.length-1)/2)];
    const vs=C.find(x=>x.y==="Vocab sheet"&&x.u===u.u);if(vs&&!placedH.has(vs.h)){placedH.add(vs.h);first.items.unshift(it(vs))}
    ["Review","Vocab test","Escape room"].map(y=>C.find(x=>x.y===y&&x.u===u.u)).concat([u]).forEach(x=>{if(x&&!placedH.has(x.h)){placedH.add(x.h);last.items.push(it(x))}});
    CAT.filter(x=>x.y==="Lab"&&(x.us||[]).includes(u.u)&&!placedH.has(x.h)).slice(0,2).forEach(x=>{placedH.add(x.h);mid.items.push(it(x))})});
}
/* Give every item in a week a lesson day, following Mr. Walker's pattern: vocab + worksheet 1 Monday, one worksheet a day, review Thursday, tests Friday. */
function planDays(w,force){
  const fixed={"Slides":0,"Explorer":0,"Vocab sheet":0,"Lab":2,"Review":3,"Vocab test":4,"Escape room":4,"Unit test":4,"9 Weeks / Semester":4};
  const ws=w.items.filter(x=>x.y==="Worksheet"&&(force||x.d==null)),hasFri=w.items.some(x=>["Unit test","Vocab test","Escape room","9 Weeks / Semester"].includes(x.y));
  const span=hasFri?4:5,mon=w.items.some(x=>x.y==="Slides"||x.y==="Explorer"||x.y==="Vocab sheet"),off0=mon&&ws.length&&ws.length<span?1:0;ws.forEach((x,i)=>{x.d=Math.min(span-1,off0+Math.floor(i*(span-off0)/Math.max(ws.length,1)))});
  w.items.forEach(x=>{if(x.y in fixed&&(force||x.d==null))x.d=fixed[x.y];if(x.d==null)x.d=2;x.d=weekDayFree(w,x.d)});
  sortItems(w);
}
function weekObjective(w){const o0=OBJ(),o=new Proxy(o0,{get:(t,k)=>t[k]||t[oldCode(k)]||t[parentCode(k)]});if(w.review)return {obj:"Students will review and show mastery of the standards taught this quarter: "+[...new Set(w.stds.map(showStd))].join(", ")+".",std:[...new Set(w.stds.map(showStd))].join(" ")};const c=w.stds.filter(s=>o[s]);return {obj:[...new Set(c.slice(0,2).map(s=>o[s].o))].join(" / "),std:[...new Set(w.stds.map(showStd))].join(" ")}}
/* The grade's units and standards, in the teacher's unit order */
function gradeUnits(G){
  const grade=G.grade,C=CAT.filter(x=>inGrade(x,grade));
  let units=C.filter(x=>x.y==="Unit test"&&x.u&&x.ut);
  if(grade==="78"){const a=units.filter(u=>u.g===7),b=units.filter(u=>u.g===8);units=[];for(let i=0;i<Math.max(a.length,b.length);i++){if(a[i])units.push(a[i]);if(b[i])units.push(b[i])}}
  const ord=G.unitOrder||[];if(ord.length){const pos=u=>{const k=ord.indexOf(u.u);return k<0?1e3+units.indexOf(u):k};units=units.slice().sort((a,b)=>pos(a)-pos(b))}
  const ws=C.filter(x=>x.y==="Worksheet"),ex=C.filter(x=>x.y==="Explorer");
  const allStds=[...new Set(ws.map(x=>x.s))];
  const unitOf={};allStds.forEach(s=>{const e=ex.find(x=>x.s===s&&x.u&&units.some(u=>u.u===x.u));if(e){unitOf[s]=e.u;return}const u=units.find(u=>stdCodes(u.s).includes(s));unitOf[s]=u?u.u:(units.length?units[units.length-1].u:"")});
  return {C,units,ws,ex,allStds,unitOf};
}
/* crossed out: marked by the teacher, or taught in his lesson plans (unless he un-crossed it) */
const stdCrossed=(G,s)=>{const st=(G.stdState||{})[s];return st==="x"||(st!=="k"&&G.opts.skipTaught!==false&&(G.taughtStd||[]).includes(s))};
function generateGuide(G,imported,prev){
  const {C,units,ws,ex,allStds,unitOf}=gradeUnits(G);
  /* calendar */
  const weeks=[];let wk=0,i=0;
  while(wk<G.nWeeks&&i<60){const s=addD(G.start,7*i);const off=G.off.includes(s);const w={start:s,wk:off?null:++wk,label:"",stds:[],items:[],off,dOff:(G.dOff[s]||[0,0,0,0,0]).slice(),review:false,taught:false,lock:false,obj:"",std:""};weeks.push(w);i++}
  if(G.quarters)weeks.forEach(w=>{const q=G.reviews.indexOf(w.wk);if(!w.off&&q>=0){w.review=true;w.q=q+1}});
  /* weeks already taught, from his lesson plan sheet */
  const taughtStd=new Set();
  if(imported)weeks.forEach(w=>{if(w.off||!(w.wk<G.begin))return;const r=imported[w.start];if(!r)return;
    w.taught=true;r.days.forEach((t,k)=>{if(/no school/i.test(t))w.dOff[k]=1});const first=r.days.find(t=>t&&!/no school/i.test(t))||"";
    w.label=first.split(/\s\/\s|\n|https?:/)[0].trim().slice(0,70);w.lp=r.days;w.obj=r.objective;w.std=r.standard;
    const PS=following(G)?paceStds(G):null,txt=String(r.standard).replace(/(\d)\.(\d+)\.(\d+)\s*[–-]\s*\1\.\2\.(\d+)/g,(m,a,b,c,e)=>{const o=[];for(let k=+c;k<=+e&&k<+c+20;k++)o.push(a+"."+b+"."+k);return o.join(" ")});
    (txt.match(/\d\.[A-Z]+\d\.\d+|\d\.\d+\.\d+|\b\d\.\d\b/g)||[]).forEach(c=>{if(PS){if(PS.includes(c)){taughtStd.add(c);if(!w.stds.includes(c))w.stds.push(c)}return}const sc=fromHis(c);if(allStds.includes(sc)){taughtStd.add(sc);if(!w.stds.includes(sc))w.stds.push(sc)}})});
  /* following the state guide: find where the lesson plans are in it. The latest taught week with standards marks a guide week;
     every guide week up to there (plus one for each taught week after it) counts as taught. */
  if(imported)G.paceThrough=0;
  if(imported&&following(G)){const PW=paceOf(G),tw=weeks.filter(w=>w.taught);let k=-1;for(let j=tw.length-1;j>=0;j--)if(tw[j].stds.length){k=j;break}
    if(k>=0){const firstWk=s=>{const p=PW.find(x=>x.s.includes(s));return p?p.n:99};const P=Math.min(...tw[k].stds.map(firstWk))+(tw.length-1-k);
      if(P<99){G.paceThrough=P;PW.forEach(p=>{if(p.n<=P)p.s.forEach(s=>{if(PW.filter(x=>x.s.includes(s)&&!x.r).every(x=>x.n<=P))taughtStd.add(s)})})}}}
  if(imported)G.taughtStd=[...taughtStd];
  /* locked weeks from the guide being rebuilt stay exactly as they are */
  const placedH=new Set(),placedStd=new Set();
  (prev||[]).forEach(p=>{if(!p.lock||p.off||p.taught)return;const w=weeks.find(x=>x.start===p.start&&!x.off&&!x.taught);if(!w)return;
    Object.assign(w,{pn:p.pn,focus:p.focus||null,label:p.label,stds:p.stds.slice(),items:p.items.map(x=>Object.assign({},x)),dOff:p.dOff.slice(),obj:p.obj,std:p.std,lock:true});
    w.items.forEach(x=>{if(x.h)placedH.add(x.h)});w.stds.forEach(s=>placedStd.add(s))});
  if(following(G))followPlan(G,weeks,C,placedH,placedStd);else{
  const U=units.map(u=>{const mine=allStds.filter(s=>unitOf[s]===u.u);
    const ss=mine.filter(s=>!stdCrossed(G,s)&&!placedStd.has(s)).sort((a,b)=>ordStd(a)<ordStd(b)?-1:1);
    if(mine.length&&!ss.length)return null;
    const end=["Review","Vocab sheet","Vocab test","Escape room"].map(y=>C.find(x=>x.y===y&&x.u===u.u)).filter(Boolean).concat([u]).filter(x=>!placedH.has(x.h));
    const flow=[];ss.forEach(s=>{const sl=C.find(x=>x.y==="Slides"&&x.s===s);if(sl&&!placedH.has(sl.h))flow.push(sl);const e=ex.find(x=>x.s===s);if(e&&!placedH.has(e.h))flow.push(e);ws.filter(x=>x.s===s&&!placedH.has(x.h)).sort((a,b)=>a.t.localeCompare(b.t,undefined,{numeric:true})).forEach(x=>flow.push(x))});
    const vs=end.find(x=>x.y==="Vocab sheet");if(vs){end.splice(end.indexOf(vs),1);flow.unshift(vs)}
    const labs=C.filter(x=>x.y==="Lab"&&(x.us||[]).includes(u.u)&&!placedH.has(x.h));
    const sw=G.stdWeeks||{},fixed=ss.reduce((a,s)=>a+(sw[s]>0?Number(sw[s]):0),0),autoN=ss.filter(s=>!(sw[s]>0)).length;
    return {id:u.u,title:u.ut,stds:ss.length?ss:stdCodes(u.s),flow,labs,end,fixed,w:autoN?autoN+(fixed?0:1):0}}).filter(Boolean);
  const slots=weeks.filter(w=>!w.off&&!w.taught&&!w.review&&!w.lock&&w.wk>=G.begin),T=slots.length;
  if(T&&U.length){
    /* weeks you set per standard are kept exactly; the other units share what's left */
    const F=U.reduce((a,u)=>a+u.fixed,0),FW=U.reduce((a,u)=>a+u.w,0);
    const sc=F>T?T/F:1,R=Math.max(0,T-F*sc);U.forEach(u=>{u.len=u.fixed*sc+(FW?R*u.w/FW:0)});
    let acc=0;U.forEach(u=>{const a=Math.floor(acc+1e-9);acc+=u.len;let b=Math.floor(acc+1e-9)-1;if(b<a)b=a;b=Math.min(b,T-1);u.ws=a<T?slots.slice(a,b+1):[slots[T-1]]});
    /* inside a unit, each standard gets its own run of weeks (the Weeks you set, or an even share) */
    const swk=G.stdWeeks||{};U.forEach(u=>{const k=u.ws.length;u.parts=u.ws.map(()=>[]);const pre=u.flow.filter(x=>!x.s||!u.stds.includes(x.s));
      const ss=u.stds.filter(s=>u.flow.some(x=>x.s===s));const fx=ss.reduce((a,s)=>a+(swk[s]>0?+swk[s]:0),0),na=ss.filter(s=>!(swk[s]>0)).length;
      const scl=fx>k?k/fx:1,rest=Math.max(0,k-fx*scl);let acc=0;
      ss.forEach(s=>{const len=swk[s]>0?swk[s]*scl:(na?rest/na:0);const a=Math.min(k-1,Math.floor(acc+1e-9));acc+=len;const b=Math.max(a,Math.min(k-1,Math.ceil(acc-1e-9)-1));
        const L=u.flow.filter(x=>x.s===s),n=b-a+1;L.forEach((x,i)=>u.parts[a+Math.min(n-1,Math.floor(i*n/L.length))].push(x))});
      pre.forEach(x=>u.parts[0].unshift(x))});
    U.forEach(u=>{const k=u.ws.length;u.ws.forEach((w,j)=>{if(!w.label)w.label=u.title;else if(!w.label.includes(u.title))w.label+=" / "+u.title;
      (u.parts[j]||[]).forEach(x=>{w.items.push(it(x));if(x.s&&!w.stds.includes(x.s)&&allStds.includes(x.s))w.stds.push(x.s)});
      if(j===Math.floor((k-1)/2))u.labs.forEach(x=>w.items.push(it(x)));
      if(j===k-1)u.end.forEach(x=>w.items.push(it(x)))});
      if(u.ws.length)u.stds.forEach(s=>{if(!u.ws.some(w=>w.stds.includes(s))&&allStds.includes(s))u.ws[0].stds.push(s)})})}
  }
  /* quarter review weeks: 9 Weeks test, Semester exam at quarters 2 and 4 */
  let qStart=0,sStart=0;weeks.forEach((w,idx)=>{if(!w.review)return;const sem=w.q===2||w.q===4,from=sem?sStart:qStart;
    const covered=[...new Set(weeks.slice(from,idx).filter(x=>!x.review&&!x.off).flatMap(x=>x.stds).map(siteCode))].filter(s=>allStds.includes(s));qStart=idx+1;if(sem)sStart=idx+1;
    if(w.taught||w.lock)return;w.label=sem?`Quarter ${w.q} Review & Semester Exam`:`Quarter ${w.q} Review & 9 Weeks Test`;w.stds=covered;
    w.items=covered.length&&G.grade!=="cr"?[{h:"",k:"",t:`${sem?"Semester":"9 Weeks"} Test, Quarter ${w.q} (${covered.length} standards)`,y:"9 Weeks / Semester",a:true,d:4,
      bench:{kind:sem?"Semester":"9 Weeks",title:w.q===2?"Semester 1 Exam":w.q===4?"Semester 2 Exam":`Quarter ${w.q} Review`,standards:covered}}]:[]});
  weeks.forEach(w=>{if(w.off||w.taught||w.lock)return;planDays(w,true);sortItems(w);if(w.pn&&G.opts.sheets!==false)addSheets(G,w);const o=weekObjective(w);w.obj=o.obj;w.std=o.std});
  return weeks;
}
/* cross a standard out of an existing guide: its worksheets and explorers leave every week you haven't taught yet */
function dropStd(G,s){if(following(G)){const sc=siteCode(s),gone=paceStds(G).filter(x=>siteCode(x)===sc).every(x=>x===s||stdCrossed(G,x));let n=0;
    G.weeks.forEach(w=>{if(w.off||w.taught)return;const b=w.items.length;if(gone)w.items=w.items.filter(x=>!(x.s===sc||(x.h&&catByH()[x.h]&&catByH()[x.h].s===sc)));n+=b-w.items.length;w.stds=w.stds.filter(v=>v!==s)});return n}
  const {allStds,unitOf}=gradeUnits(G);const u=unitOf[s],mine=allStds.filter(x=>unitOf[x]===u),gone=mine.every(x=>x===s||stdCrossed(G,x));let n=0;
  G.weeks.forEach(w=>{if(w.off||w.taught)return;const before=w.items.length;
    w.items=w.items.filter(x=>{const c=x.h&&catByH()[x.h];if(x.s===s||(c&&c.s===s))return false;if(gone&&c&&(c.u===u||(c.y==="Lab"&&(c.us||[]).length===1&&c.us[0]===u)))return false;return true});
    w.items.forEach(x=>{if(x.bench){x.bench.standards=x.bench.standards.filter(v=>v!==s);x.t=x.t.replace(/\(\d+ standards\)/,`(${x.bench.standards.length} standards)`)}});
    n+=before-w.items.length;const had=w.stds.includes(s);w.stds=w.stds.filter(v=>v!==s);if(had&&!w.lock){const o=weekObjective(w);w.obj=o.obj;w.std=o.std}});
  return n}
/* put a whole standard (explorer + worksheets) into a week */
function addStdToWeek(G,w,s){const {ex,ws}=gradeUnits(G);const have=new Set(G.weeks.flatMap(x=>x.items.map(y=>y.h)));const add=CAT.filter(x=>x.y==="Slides"&&x.s===s).concat(ex.filter(x=>x.s===s)).concat(ws.filter(x=>x.s===s).sort((a,b)=>a.t.localeCompare(b.t,undefined,{numeric:true})));
  let n=0;add.forEach(x=>{if(have.has(x.h))return;const o=it(x);o.a=true;w.items.push(o);n++});if(!n)return 0;if(!w.stds.includes(s))w.stds.push(s);planDays(w);const o=weekObjective(w);w.obj=o.obj;w.std=o.std;return n}
/* Text for each day's cell in the lesson plan sheet */
function dayCells(w){
  return [0,1,2,3,4].map(i=>{if(w.dOff[i])return "No School";const L=w.items.filter(x=>x.d===i);
    if(w.review&&i<4&&!L.length){const sem=w.items.some(x=>x.bench&&/semester/i.test(x.bench.kind||""));return i===3?(sem?"Semester":"9 Weeks")+" Test Review / Finish IXL's":"Review stations: "+(w.stds.slice(i*2,i*2+2).concat(i===2?w.stds.slice(6):[]).map(showStd).join(", ")||w.stds.slice(0,3).map(showStd).join(", ")||"quarter standards")}
    const F=w.focus||null,head=F&&F[i]?[F[i]]:[];
    return head.concat(L.map(x=>{let t=x.y==="Lesson sheet"?"Lesson Sheet":x.t.replace(/^\d\.[A-Z0-9.]+ (?=Worksheet|Explorer)/,"").replace(/^\d\.\d+ (?=Worksheet|Explorer)/,"");return t+(x.h?"\n"+SITE+x.h:"")})).join("\n")})}
async function loadLP(force){if(LP&&!force)return LP;try{const j=await api({action:"lpInfo"});LP=j.ok?j:{classes:[],error:j.error}}catch(e){LP={classes:[],error:String(e)}}return LP}
const defaultClass=(g)=>{const c=CLASSES[AREA+g];if(!c)return {cls:"",hour:""};const hit=(LP&&LP.classes||[]).find(x=>x.toLowerCase().replace(/\s+/g," ").startsWith(c.cls.toLowerCase()));return {cls:hit||"",hour:c.hour}};
async function loadGuides(){const j=await api({action:"guideList"});if(!j.ok)throw new Error(j.error);const isCrG=g=>/^\{"grade":"cr"/.test(g.data||"");PG.list=j.items.filter(g=>g.area===AREA&&(TP.focus!=="cr"||isCrG(g)));PG.loaded=true}
async function pacingView(force){
  const P=$("pac");
  if(!PG.loaded||force){P.innerHTML=`<p class="sub">Loading pacing guides…</p>`;
    try{await Promise.all([loadGuides(),loadLP(force),RO.loaded?0:loadRoster().catch(()=>{}),AS.loaded&&!force?0:loadAsg().catch(()=>{})])}
    catch(e){P.innerHTML=`<section class="card"><h2>Could not load</h2><p>${e.message==="signin"?"Your sign-in expired. Sign out and sign in again.":"Check your internet and try again. ("+esc(e.message)+")"}</p><button class="pri" id="pRetry">Try again</button></section>`;$("pRetry").onclick=()=>pacingView(true);return}}
  if(!PG.cur){let last="";try{last=sessionStorage.getItem("mwPGlast_"+AREA+(TP.focus||""))||""}catch(e){}const g=PG.list.find(x=>x.id===last);if(g){openGuide(g);return}}
  drawPacing();
}
function curSchoolWeek(G){const t=isoD(new Date());let n=1,i=0,wk=0;while(i<60){const s=addD(G.start,7*i);if(!G.off.includes(s)){wk++;if(addD(s,4)>=t)return wk}i++}return 1}
function newGuide(grade){const g=grade||(TP.focus==="cr"?"cr":"6");const G={id:"",title:"",grade:g,start:CAL_2026.start,nWeeks:CAL_2026.weeks,quarters:true,reviews:CAL_2026.reviews.slice(),off:calNow().off,dOff:calNow().dOff,weeks:[],
  opts:{hours:[],show:"day",due:"fri",fwd:true,skipTaught:true,follow:true,sheets:true,lp:{cls:"",write:true,overwrite:false}},begin:1};
  if(g==="cr")G.opts.sheets=false;const d=defaultClass(g);G.opts.lp.cls=d.cls;if(d.hour)G.opts.hours=[d.hour];G.begin=curSchoolWeek(G);return G}
function guideStats(G){const sw=G.weeks.filter(w=>!w.off);return {teach:sw.length,taught:sw.filter(w=>w.taught).length,items:G.weeks.reduce((a,w)=>a+w.items.length,0),auto:G.weeks.reduce((a,w)=>a+w.items.filter(x=>x.a).length,0)}}
/* Standards checklist: unit order, cross out what's covered, weeks per standard */
/* Standards checklist when following the state pacing guide: every standard in the guide, by unit */
function stdPanelPace(G){const PW=paceOf(G),o=OBJ(),all=paceStds(G);
  const where={};G.weeks.forEach(w=>{if(w.off||w.review||w.taught)return;w.stds.forEach(s=>{(where[s]=where[s]||[]).push(w.wk)})});
  const gw={};PW.forEach(p=>p.s.forEach(s=>{(gw[s]=gw[s]||[]).push(p.n)}));
  const byU=[];PW.forEach(p=>{if(p.r)return;let u=byU.find(x=>x.u===p.u);if(!u)byU.push(u={u:p.u,s:[]});p.s.forEach(s=>{if(!u.s.includes(s)&&!byU.some(x=>x!==u&&x.s.includes(s)))u.s.push(s)})});
  const nX=all.filter(s=>stdCrossed(G,s)).length;
  const rows=byU.filter(u=>u.s.length).map(u=>`<div style="border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:6px 0"><b>${esc(u.u)}</b>
    ${u.s.map(s=>{const x=stdCrossed(G,s),tl=(G.taughtStd||[]).includes(s),wh=where[s]||[],ob=o[s]||o[oldCode(s)]||o[parentCode(s)],txt=ob?ob.o.replace(/^Students (will|can) (be able to )?/i,""):"";
      const nWs=CAT.filter(c=>c.s===siteCode(s)&&c.y==="Worksheet").length,gws=gw[s]||[];
      return `<div class="row pSt" data-s="${esc(s)}" style="gap:8px;flex-wrap:nowrap;padding:4px 0;border-top:1px dashed var(--line)"><input type="checkbox" class="pSx" ${x?"checked":""} aria-label="Already taught ${esc(s)}" title="Check: already taught" style="width:20px;height:20px;min-height:0;flex:none">
      <span style="flex:1;${x?"text-decoration:line-through;opacity:.55":""}"><b>${esc(s)}</b> <span class="mini">${esc(txt.slice(0,110))}${txt.length>110?"…":""}</span> <span class="mini">· guide week${gws.length>1?"s":""} ${gws[0]}${gws.length>1?"–"+gws[gws.length-1]:""}</span>${tl?` <span class="mini" style="color:var(--acc)">· in your lesson plans</span>`:""}${!x&&wh.length?` <span class="mini">· planned Week ${wh[0]}${wh.length>1?"–"+wh[wh.length-1]:""}</span>`:""} <span class="mini" style="${nWs?"":"color:var(--bad)"}">· ${nWs?nWs+" site worksheets"+(siteCode(s)!==s?" ("+esc(siteCode(s))+")":""):"lesson sheets only"}</span></span></div>`}).join("")}</div>`).join("");
  return `<details id="pStds" ${PG.stdOpen!==false?"open":""} style="margin-top:12px"><summary><b>Standards from your state pacing guide</b> <span class="mini">${all.length-nX} to teach · ${nX} already taught</span></summary>
  <p class="mini" style="margin:6px 0">Check every standard you've already taught. When you build, the rest of the year follows your pacing guide week by week, starting with the first week that still has a standard to teach. Site worksheets go in 1–4 order; days with no site work get a Lesson Sheet built from that day's learning focus. Standards in your lesson plans are checked for you (uncheck one to teach it again).</p>${rows}</details>`}
function stdPanel(G){if(following(G))return stdPanelPace(G);const {units,allStds,unitOf}=gradeUnits(G),o=OBJ(),sw=G.stdWeeks||{};
  const where={};G.weeks.forEach(w=>{if(w.off||w.review)return;w.stds.forEach(s=>{(where[s]=where[s]||[]).push(w.wk)})});
  const nX=allStds.filter(s=>stdCrossed(G,s)).length;
  const rows=units.map((u,ui)=>{const mine=allStds.filter(s=>unitOf[s]===u.u).sort((a,b)=>ordStd(a)<ordStd(b)?-1:1);if(!mine.length)return "";
    return `<div class="pU" data-u="${esc(u.u)}" style="border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:6px 0"><div class="row" style="justify-content:space-between"><b>${esc(u.ut)}</b><span class="row" style="gap:4px"><button class="pUu" title="Teach this unit earlier" style="min-height:26px;padding:0 8px"${ui?"":" disabled"}>↑</button><button class="pUd" title="Teach this unit later" style="min-height:26px;padding:0 8px"${ui<units.length-1?"":" disabled"}>↓</button></span></div>
    ${mine.map(s=>{const x=stdCrossed(G,s),tl=(G.taughtStd||[]).includes(s),wh=(where[s]||[]).filter(n=>n);const txt=o[s]?o[s].o.replace(/^Students (will|can) (be able to )?/i,""):"";
      return `<div class="row pSt" data-s="${esc(s)}" style="gap:8px;flex-wrap:nowrap;padding:4px 0;border-top:1px dashed var(--line)"><input type="checkbox" class="pSx" ${x?"checked":""} aria-label="Already covered ${esc(s)}" title="Cross out: already covered" style="width:20px;height:20px;min-height:0;flex:none">
      <span style="flex:1;${x?"text-decoration:line-through;opacity:.55":""}"><b>${esc(showStd(s))}</b>${stdT(s)?` <b style="color:var(--acc)">${esc(stdT(s))}</b>`:""} <span class="mini">${esc(txt.slice(0,110))}${txt.length>110?"…":""}</span>${tl?` <span class="mini" style="color:var(--acc)">· in your lesson plans</span>`:""}${!x&&wh.length?` <span class="mini">· Week ${wh[0]}${wh.length>1?"–"+wh[wh.length-1]:""}</span>`:""}</span>
      <label class="mini row" style="gap:4px;flex:none">Weeks<input type="number" class="pSw" min="0" max="12" step="1" value="${sw[s]>0?sw[s]:""}" placeholder="auto" ${x?"disabled":""} style="width:64px;min-height:28px;padding:2px 6px"></label></div>`}).join("")}</div>`}).join("");
  return `<details id="pStds" ${PG.stdOpen!==false?"open":""} style="margin-top:12px"><summary><b>Standards</b> <span class="mini">${allStds.length-nX} to teach · ${nX} crossed out</span></summary>
  <p class="mini" style="margin:6px 0">Check a standard to cross it out: it won't be planned, and its worksheets come out of weeks you haven't taught. Standards in your lesson plans are crossed out for you (uncheck one to teach it again). Set <b>Weeks</b> to choose how long to spend on a standard, or leave it on auto. Use ↑ ↓ to change the unit order. Changes to order and weeks apply when you rebuild.</p>${rows}</details>`}
/* open a saved guide in the editor */
function openGuide(g){if(!g)return;if(PG.dirty&&!confirm("Discard unsaved changes to this guide?"))return false;let d={};try{d=JSON.parse(g.data||"{}")}catch(e){}
  const G=Object.assign(newGuide(d.grade||g.grade),d,{id:g.id,title:g.title,grade:d.grade||g.grade,start:g.start||d.start});G.opts=Object.assign(newGuide(G.grade).opts,d.opts||{});G.opts.lp=Object.assign({cls:"",write:true,overwrite:false},(d.opts||{}).lp||{});
  G.weeks=(d.weeks||[]).map(unpack);G.weeks.forEach(w=>{if(w.pn)w.focus=focusOf(G,w)});PG.cur=G;PG.dirty=false;try{sessionStorage.setItem("mwPGlast_"+AREA+(TP.focus||""),g.id)}catch(e){}drawPacing();setTimeout(()=>$("pEd").scrollIntoView(),0);return true}
function drawPacing(){
  const P=$("pac"),G=PG.cur;
  const subj=g=>g==="78"?"Science":SUBJN[AREA][g];
  const lpOK=LP&&!LP.error&&LP.classes&&LP.classes.length;
  const listHtml=`<section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Pacing guides</h2><div class="row">${PG.list.length?`<select id="pPick" aria-label="Open a saved pacing guide" style="min-height:40px;width:auto"><option value="">Open a saved guide…</option>${PG.list.map(x=>`<option value="${esc(x.id)}"${PG.cur&&PG.cur.id===x.id?" selected":""}>${esc(x.title)}</option>`).join("")}</select>`:""}<button class="pri" id="pNew">New pacing guide</button><button id="pRef">Refresh</button></div></div>
   <p class="sub" style="margin-top:6px">Each guide follows your school calendar (Week 1 = Aug 10, 2026). It brings in the weeks you've already taught from your lesson plan sheet, plans the rest of the year from the site, and when you schedule it, assigns the work and writes your lesson plans.</p>
   <p class="mini">Lesson plan sheet: ${lpOK?`<b>${esc(LP.name)}</b> · classes: ${LP.classes.map(esc).join(" · ")}`:`<span class="no">not connected${LP&&LP.error?" ("+(LP.error==="action"?"the results server needs its version 8 update":esc(LP.error.slice(0,140)))+")":""}</span>`} ${ME&&ME.admin?`<button id="pLPset" style="min-height:28px;padding:0 10px">Change sheet</button>`:""}</p>
   ${PG.list.length?PG.list.map(g=>{const n=AS.items.filter(a=>a.guide===g.id).length;return `<div class="row pg-row" data-id="${esc(g.id)}" style="justify-content:space-between;border-top:1px solid var(--line);padding:10px 0"><div><b>${esc(g.title)}</b> <span class="mini">${(()=>{let gd=g.grade;try{gd=JSON.parse(g.data).grade||g.grade}catch(e){}return pgName(gd)+" "+subj(gd)})()} · starts ${g.start?shortD(g.start):"—"}${n?` · <b>${n}</b> assignments scheduled`:" · not scheduled"}</span></div><div class="row">${PG.cur&&PG.cur.id===g.id?`<span class="mini"><b>Open now</b></span>`:`<button class="pO">Open</button>`}<button class="pD">Delete</button></div></div>`}).join(""):`<p class="mini">No pacing guides yet.</p>`}</section>`;
  if(!G){P.innerHTML=listHtml;wireList();return}
  const wk=G.weeks,st=guideStats(G);
  const cal=[];{let i=0,n=0;while(n<G.nWeeks&&i<60){const s=addD(G.start,7*i),off=G.off.includes(s);if(!off)n++;cal.push({s,off,n:off?null:n});i++}}
  const opts=CAT.filter(x=>inGrade(x,G.grade)).concat(G.grade==="cr"?[]:CAT.filter(x=>!inGrade(x,G.grade)&&!isCR(x)&&x.y==="Lab"));
  const hrs=HRS.map(h=>`<label class="row" style="gap:4px"><input type="checkbox" class="pH" value="${h}" ${G.opts.hours.includes(h)?"checked":""} style="width:20px;height:20px;min-height:0"> ${h} <span class="mini">(${RO.roster.filter(x=>x.hour===h).length})</span></label>`).join("");
  const sched=AS.items.filter(a=>a.guide===G.id);
  const gradeOpts=(AREA!=="sci"?["5","6","7","8"]:["5","6","78","7","8","cr"]).map(g=>`<option value="${g}"${G.grade===g?" selected":""}>${pgName(g)} ${subj(g)}</option>`).join("");
  const GU=gradeUnits(G),stdOpts=GU.allStds.filter(x=>!stdCrossed(G,x)).sort((a,b)=>ordStd(a)<ordStd(b)?-1:1).map(x=>`<option value="${esc(x)}">${esc(showStd(x))}</option>`).join("");
  const mvOpts=wk.map((w,k)=>w.off||w.taught?"":`<option value="${k}">Week ${w.wk}</option>`).join("");
  P.innerHTML=listHtml+`<section class="card" id="pEd"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${G.id?"Edit":"New"} pacing guide</h2><div class="row" style="gap:8px">${PG.list.length?`<label class="row" style="gap:6px;font-weight:600">Switch to<select id="pSwitch" style="min-height:36px;width:auto"><option value="">${G.id?esc(G.title):"(new guide)"}</option>${PG.list.filter(x=>x.id!==G.id).map(x=>`<option value="${esc(x.id)}">${esc(x.title)}</option>`).join("")}</select></label>`:""}<button id="pClose">Close</button></div></div>
  <h3 style="margin:14px 0 6px">1. Class and calendar</h3>
  <div class="tf" style="grid-template-columns:2fr 1fr 1.4fr"><label>Title<input id="pT" maxlength="120" value="${esc(G.title)}" placeholder="${pgName(G.grade)} Grade ${subj(G.grade)} 2026–2027"></label>
  <label>Class<select id="pG">${gradeOpts}</select></label>
  <label>Lesson plan row<select id="pCls"><option value="">Don't write lesson plans</option>${(LP&&LP.classes||[]).map(c=>`<option value="${esc(c)}"${lpN(c)===lpN(G.opts.lp.cls)?" selected":""}>${esc(c)}</option>`).join("")}</select></label></div>
  <div class="tf" style="grid-template-columns:1fr 1fr 1fr 1.4fr;margin-top:8px"><label>Week 1 (Monday)<input type="date" id="pS" value="${G.start}"></label><label>School weeks<input type="number" id="pN" min="4" max="40" value="${G.nWeeks}"></label>
  <label>Plan from week<input type="number" id="pB" min="1" max="40" value="${G.begin}"></label><label>Review weeks (end of each quarter)<input id="pRv" value="${esc(G.reviews.join(", "))}" placeholder="10, 19, 28, 36"></label></div>
  <p class="mini" style="margin:10px 0 4px"><b>Breaks</b> (click to mark a whole week with no school; break weeks aren't numbered):</p>
  <div class="row" style="gap:5px">${cal.map(c=>`<button class="pOff" data-d="${c.s}" style="min-height:30px;padding:2px 7px;font-size:12px${c.off?";background:var(--bad);color:#fff;border-color:var(--bad)":""}">${c.off?"Break":"W"+c.n} ${shortD(c.s)}</button>`).join("")}</div>
  ${(()=>{const m=calMissing(G);return m.weeks.length||m.days.length?`<p class="mini" style="margin:8px 0 0">📅 Your <a href="/tests/teacher/school-calendar/" target="_blank" rel="noopener">School Calendar</a> has ${m.weeks.length?m.weeks.length+" break week"+(m.weeks.length===1?"":"s"):""}${m.weeks.length&&m.days.length?" and ":""}${m.days.length?m.days.length+" day"+(m.days.length===1?"":"s")+" off":""} this guide doesn't. <button id="pCalSync" style="min-height:30px;padding:2px 10px">Add them to this guide</button></p>`:""})()}
  <div class="row" style="gap:16px;margin-top:10px"><label class="row" style="gap:6px"><input type="checkbox" id="pQ" ${G.quarters?"checked":""} style="width:20px;height:20px;min-height:0"> Review &amp; test in the review weeks (9 Weeks tests; Semester exams at quarters 2 and 4)</label>
  <label class="row" style="gap:6px"><input type="checkbox" id="pSk" ${G.opts.skipTaught!==false?"checked":""} style="width:20px;height:20px;min-height:0"> Cross out standards that are already in my lesson plans</label></div>
  ${paceOf(G)?`<div class="row" style="gap:16px;margin-top:6px"><label class="row" style="gap:6px"><input type="checkbox" id="pFol" ${G.opts.follow!==false?"checked":""} style="width:20px;height:20px;min-height:0"> <b>Follow my state pacing guide</b> week by week (${esc((window.MW_PACE[paceKey(G)]||{src:"7th + 8th guides"}).src)})</label>
  <label class="row" style="gap:6px"><input type="checkbox" id="pLs" ${G.opts.sheets!==false?"checked":""} ${G.opts.follow!==false?"":"disabled"} style="width:20px;height:20px;min-height:0"> Make Lesson Sheets for days with no site worksheet</label></div>`:""}
  ${stdPanel(G)}
  <div class="row" style="margin-top:10px"><button class="pri" id="pGen">${wk.length?"Rebuild guide":"Build pacing guide"}</button><span class="mini">${G.opts.lp.cls?`Weeks before Week ${G.begin} come from your lesson plan sheet (${esc(G.opts.lp.cls)}). `:""}${wk.length?`Rebuilding replans every week that isn't locked 🔒${wk.filter(w=>w.lock).length?` (${wk.filter(w=>w.lock).length} locked weeks are kept)`:""}. Weeks you edit lock themselves.`:"Planned weeks follow your Test Center unit order: vocab and worksheet 1 Monday, one worksheet a day, review Thursday, tests Friday."}</span></div>

  ${wk.length?`<h3 style="margin:20px 0 6px">2. Review and edit each week</h3>
  <p class="mini">${st.teach} school weeks (${st.taught} already taught) · ${st.items} items · ${st.auto} checked to assign. Click a day letter to mark that day "No School". Each item's first menu sets its day; "Wk" moves it to any week (↑ ↓ for the week before or after). "+ Add a standard" drops a whole standard's explorer and worksheets into a week.</p>
  <datalist id="pDL">${opts.map(x=>`<option value="${esc(x.t)}">${x.y}</option>`).join("")}</datalist>
  <div class="row" style="gap:8px;margin-bottom:6px"><button id="pShowT" style="min-height:30px;padding:2px 10px">${PG.showTaught?"Hide":"Show"} taught weeks</button></div>
  <div id="pWeeks">${wk.map((w,i)=>{if(w.taught&&!PG.showTaught)return "";const D=w.dOff;
    const head=`<div class="row" style="justify-content:space-between"><div class="row" style="gap:8px"><b>${w.off?"Break":"Week "+w.wk}</b><span class="mini">${shortD(w.start)}–${shortD(addD(w.start,4))}${w.pn&&!w.taught?" · guide wk "+w.pn:""}</span>${w.off?"":`<span class="row" style="gap:2px">${DAYS.map((l,k)=>`<button class="pDay" data-k="${k}" title="${DAYN[k]}${D[k]?" (no school)":""}" style="min-height:26px;padding:0 6px;font-size:12px${D[k]?";background:var(--bad);color:#fff;border-color:var(--bad);text-decoration:line-through":""}">${l}</button>`).join("")}</span>`}
      ${w.off||w.taught?(w.taught?`<span class="mini"><b>Taught</b> · ${esc(w.label)}</span>`:""):`<input class="pL" value="${esc(w.label)}" placeholder="Topic" style="min-height:32px;padding:4px 8px;width:auto;min-width:240px">`}</div><span class="row" style="gap:6px"><span class="mini">${esc(w.taught?w.std:w.stds.map(showStd).join(", "))}</span>${w.off||w.taught?"":`<button class="pLk" title="${w.lock?"Locked: rebuilding keeps this week as it is. Click to unlock.":"Lock this week so rebuilding keeps it"}" aria-pressed="${w.lock}" style="min-height:28px;padding:0 8px${w.lock?";background:var(--acc);color:#fff;border-color:var(--acc)":""}">${w.lock?"🔒 Locked":"🔓 Lock"}</button>${w.pn?`<button class="pLsB" title="Add a Lesson Sheet for each day of this week that has no site work, built from the pacing guide's learning focus" style="min-height:28px;padding:0 8px">+ Lesson sheets</button>`:""}<button class="pClr" title="Remove everything planned this week" style="min-height:28px;padding:0 8px">Clear week</button>`}</span></div>`;
    if(w.off)return `<div class="pw" data-i="${i}" style="border:1px dashed var(--line);border-radius:14px;padding:8px 14px;margin:8px 0;opacity:.6">${head}</div>`;
    if(w.taught)return `<div class="pw" data-i="${i}" style="border:1px solid var(--line);border-radius:14px;padding:8px 14px;margin:8px 0;opacity:.75">${head}<div class="mini" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:6px">${(w.lp||[]).map((t,k)=>`<div><b>${DAYS[k]}</b> ${esc(String(t).split(/https?:\/\/\S+/).join("").slice(0,90))}</div>`).join("")}</div></div>`;
    return `<div class="pw" data-i="${i}" style="border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:8px 0;${w.review?"border-color:var(--acc);border-width:2px;":""}">${head}
    <ul style="list-style:none;padding:0;margin:6px 0">${w.items.map((x,j)=>`<li data-j="${j}" class="row" style="gap:6px;flex-wrap:nowrap;padding:3px 0;border-bottom:1px dashed var(--line)"><input type="checkbox" class="pA" ${x.a?"checked":""} title="Assign automatically" aria-label="Assign ${esc(x.t)}" style="width:20px;height:20px;min-height:0;flex:none"><select class="pDd" aria-label="Lesson day" style="min-height:28px;padding:0 4px;width:auto;flex:none">${DAYS.map((l,k)=>`<option value="${k}"${x.d===k?" selected":""}${D[k]?" disabled":""}>${l}</option>`).join("")}</select><input type="date" class="pDue" value="${esc(x.due||defDue(G,w))}" title="${x.due?"Due date (you set this)":"Due date (default). Change it to set your own."}" aria-label="Due date for ${esc(x.t)}" style="min-height:28px;padding:0 4px;width:auto;flex:none;font-size:13px${x.due?";border-color:var(--acc);font-weight:700":";opacity:.7"}"><span style="flex:1">${ICON[x.y]||"📌"} ${x.h?`<a href="${esc(x.h)}" target="_blank" rel="noopener">${esc(x.t)}</a>`:esc(x.t)} <span class="mini">${esc(x.y)}</span></span><select class="pMv" aria-label="Move to week" title="Move to another week" style="min-height:28px;padding:0 4px;width:auto;flex:none"><option value="">Wk</option>${mvOpts}</select><button class="pUp" title="Move to the week before" style="min-height:28px;padding:0 8px">↑</button><button class="pDn" title="Move to the week after" style="min-height:28px;padding:0 8px">↓</button><button class="pX" title="Remove" style="min-height:28px;padding:0 8px">✕</button></li>`).join("")}</ul>
    <div class="row" style="gap:6px"><input class="pAdd" list="pDL" placeholder="Add an item: start typing a title or standard" style="min-height:32px;padding:4px 8px;flex:1"><button class="pAddB" style="min-height:32px;padding:2px 12px">Add</button><select class="pAddS" aria-label="Add a whole standard to this week" style="min-height:32px;padding:0 6px;width:auto"><option value="">+ Add a standard…</option>${stdOpts}</select></div>
    <details style="margin-top:6px"><summary class="mini">Lesson plan text: objective and standard</summary><div class="tf" style="grid-template-columns:3fr 1fr;margin-top:6px"><label>Learning objective<input class="pObj" value="${esc(w.obj)}"></label><label>Standard<input class="pStd" value="${esc(w.std)}"></label></div></details></div>`}).join("")}</div>
  <div class="row" style="margin-top:10px"><button class="pri" id="pSave">Save pacing guide</button><button id="pPrint">Print guide</button><button id="pCsv">Download spreadsheet (CSV)</button><span class="mini" id="pMsg" aria-live="polite">${PG.dirty?"Unsaved changes.":""}</span></div>

  <h3 style="margin:20px 0 6px">3. Schedule assignments and write lesson plans</h3>
  <p class="mini">Each checked item is assigned to the hours you pick and appears on students' My Assignments page on its lesson day, due Friday. ${G.opts.lp.cls?`Your lesson plans for <b>${esc(G.opts.lp.cls)}</b> are written into each week's tab (made from your Master Copy if it doesn't exist yet).`:"Pick a lesson plan row above to also write your lesson plans."} You can schedule again after editing; old assignments from this guide are replaced and students' finished work is kept.</p>
  <div class="row" style="gap:12px;margin:6px 0">${hrs}</div>
  <div class="tf" style="grid-template-columns:1fr 1fr 1fr;align-items:end"><label>Show to students<select id="pDay"><option value="day"${G.opts.show==="day"?" selected":""}>On its lesson day</option><option value="0"${G.opts.show==="0"?" selected":""}>Monday of its week</option></select></label>
  <label>Due<select id="pDue"><option value="fri"${G.opts.due==="fri"?" selected":""}>Last school day of its week</option><option value="next"${G.opts.due==="next"?" selected":""}>Monday after</option><option value=""${!G.opts.due?" selected":""}>No due date</option></select></label>
  <label class="row" style="gap:6px"><input type="checkbox" id="pFwd" ${G.opts.fwd===false?"":"checked"} style="width:20px;height:20px;min-height:0"> Skip weeks that have already ended</label></div>
  <div class="row" style="gap:16px;margin-top:8px"><label class="row" style="gap:6px"><input type="checkbox" id="pW" ${G.opts.lp.write!==false?"checked":""} ${G.opts.lp.cls?"":"disabled"} style="width:20px;height:20px;min-height:0"> Write my lesson plans</label>
  <label class="row" style="gap:6px"><input type="checkbox" id="pOw" ${G.opts.lp.overwrite?"checked":""} ${G.opts.lp.cls?"":"disabled"} style="width:20px;height:20px;min-height:0"> Replace plans already in the sheet (otherwise only blank cells are filled)</label></div>
  <div class="row" style="margin-top:10px"><button class="pri" id="pSch" ${G.id?"":"disabled"}>Schedule ${st.auto} assignments${G.opts.lp.cls&&G.opts.lp.write!==false?" + write lesson plans":""}</button><button id="pSchA" ${G.id?"":"disabled"} title="Schedules every assignment in this guide without touching your lesson plan sheet">📅 Schedule assignments only</button><button id="pLPw" ${G.id&&G.opts.lp.cls?"":"disabled"}>Write lesson plans only</button>${sched.length?`<button id="pUns">Remove scheduled assignments (${sched.length})</button>`:""}</div>
  <p class="mini" id="pSMsg" aria-live="polite">${G.id?(sched.length?`${sched.length} assignments are scheduled from this guide; ${sched.filter(a=>a.start&&a.start>isoD(new Date())).length} haven't started yet.`:""):"Save the guide first, then schedule it."}</p>`:""}</section>`;
  wireList();wireEditor();
}
function wireList(){
  if($("pPick"))$("pPick").onchange=e=>{const g=PG.list.find(x=>x.id===e.target.value);if(!g)return;if(openGuide(g)===false)e.target.value=PG.cur&&PG.cur.id||""};
  $("pNew").onclick=()=>{if(PG.dirty&&!confirm("Discard unsaved changes to this guide?"))return;PG.cur=newGuide();PG.dirty=false;drawPacing();setTimeout(()=>$("pEd").scrollIntoView(),0)};
  $("pRef").onclick=()=>pacingView(true);
  if($("pLPset"))$("pLPset").onclick=async()=>{const u=prompt("Paste the link to your lesson plan Google Sheet:");if(!u)return;const j=await api({action:"lpSet",url:u});if(!j.ok){alert("Could not use that sheet: "+j.error);return}await loadLP(true);drawPacing()};
  $("pac").querySelectorAll(".pg-row").forEach(r=>{const g=PG.list.find(x=>x.id===r.dataset.id);
    const ob=r.querySelector(".pO");if(ob)ob.onclick=()=>openGuide(g);
    r.querySelector(".pD").onclick=async()=>{const n=AS.items.filter(a=>a.guide===g.id).length;
      if(!confirm(`Delete the pacing guide "${g.title}"?`+(n?` Its ${n} scheduled assignments will also be removed (students' finished work is kept). Your lesson plan sheet is not changed.`:"")))return;
      const j=await api({action:"removeGuide",id:g.id});if(!j.ok){alert("Could not delete: "+j.error);return}if(PG.cur&&PG.cur.id===g.id)PG.cur=null;AS.loaded=false;pacingView(true)}});
}
function snapSetup(){const G=PG.cur;G.title=$("pT").value;G.start=$("pS").value?mondayOf($("pS").value):G.start;G.nWeeks=Math.max(4,Math.min(40,+$("pN").value||36));G.begin=Math.max(1,+$("pB").value||1);
  G.reviews=$("pRv").value.split(/[^\d]+/).map(Number).filter(n=>n>0);G.quarters=$("pQ").checked;G.opts.skipTaught=$("pSk").checked;if($("pFol")){G.opts.follow=$("pFol").checked;G.opts.sheets=$("pLs").checked}G.opts.lp.cls=$("pCls").value;
  if($("pDay")){G.opts.show=$("pDay").value;G.opts.due=$("pDue").value;G.opts.hours=[...$("pac").querySelectorAll(".pH:checked")].map(x=>x.value);G.opts.fwd=$("pFwd").checked;G.opts.lp.write=$("pW").checked;G.opts.lp.overwrite=$("pOw").checked}
  document.querySelectorAll("#pWeeks .pw").forEach(d=>{const w=G.weeks[+d.dataset.i];if(!w)return;const l=d.querySelector(".pL"),o=d.querySelector(".pObj"),s=d.querySelector(".pStd");if(l)w.label=l.value;if(o)w.obj=o.value;if(s)w.std=s.value})}
function lpWeeks(G,fromToday){const t=isoD(new Date());return G.weeks.filter(w=>!w.off&&!w.taught&&(!fromToday||addD(w.start,4)>=t)).map(w=>({start:w.start,wk:w.wk,days:dayCells(w),off:w.dOff,objective:w.obj,standard:w.std}))}
function wireEditor(){
  const G=PG.cur,P=$("pac"),mark=()=>{PG.dirty=true;const m=$("pMsg");if(m)m.textContent="Unsaved changes."};
  const redraw=()=>{const y=scrollY;drawPacing();scrollTo(0,y)};
  if($("pSwitch"))$("pSwitch").onchange=e=>{const g=PG.list.find(x=>x.id===e.target.value);if(!g)return;if(openGuide(g)===false)e.target.value=""};
  $("pClose").onclick=()=>{if(PG.dirty&&!confirm("Close without saving your changes?"))return;PG.cur=null;PG.dirty=false;drawPacing()};
  ["pT","pS","pN","pB","pRv","pQ","pSk","pFol","pLs"].forEach(id=>$(id)&&$(id).addEventListener("change",()=>{snapSetup();mark();if(id!=="pT")redraw()}));
  $("pB").addEventListener("change",()=>{G.beginSet=true});$("pCls").onchange=()=>{snapSetup();mark();redraw()};
  $("pG").onchange=()=>{snapSetup();G.grade=$("pG").value;const d=defaultClass(G.grade);G.opts.lp.cls=d.cls;G.opts.hours=d.hour?[d.hour]:[];mark();redraw()};
  const cs=$("pCalSync");if(cs)cs.onclick=()=>{snapSetup();const m=calMissing(G);G.off=[...new Set(G.off.concat(m.weeks))].sort();
    m.days.forEach(d=>{const s=mondayOf(d),k=(parseD(d).getDay()+6)%7;(G.dOff[s]=G.dOff[s]||[0,0,0,0,0])[k]=1;const w=G.weeks.find(x=>x.start===s);if(w){w.dOff[k]=1;w.items.forEach(x=>x.d=weekDayFree(w,x.d))}});
    mark();redraw();const pm=$("pMsg");if(pm)pm.textContent=`Added ${m.weeks.length} break week${m.weeks.length===1?"":"s"} and ${m.days.length} day${m.days.length===1?"":"s"} off from your School Calendar.${m.weeks.length&&G.weeks.length?" Rebuild the guide so the weeks after a new break are replanned around it.":""} Save the guide to keep it.`};
  P.querySelectorAll(".pOff").forEach(b=>b.onclick=()=>{snapSetup();const d=b.dataset.d,s=new Set(G.off);s.has(d)?s.delete(d):s.add(d);G.off=[...s].sort();mark();redraw()});
  $("pGen").onclick=async()=>{snapSetup();if(G.weeks.length&&!confirm(`Rebuild the guide? Every week that isn't locked will be replanned.${G.weeks.some(w=>w.lock)?` Your ${G.weeks.filter(w=>w.lock).length} locked weeks stay as they are.`:" Lock any week you want to keep first."}`))return;
    const b=$("pGen");b.disabled=true;let imported=null;
    if(G.opts.lp.cls&&G.begin>1){b.textContent="Reading your lesson plans…";try{const j=await api({action:"lpRead",cls:G.opts.lp.cls});if(j.ok){imported={};j.weeks.forEach(x=>{if(x.days.some(t=>String(t).trim())||x.objective)imported[x.start]=x});if(!G.beginSet){let n=0,last=0;for(let i=0;i<60&&n<G.nWeeks;i++){const st=addD(G.start,7*i);if(G.off.includes(st))continue;n++;if(imported[st])last=n}G.begin=Math.max(curSchoolWeek(G),last+1)}}else alert("Could not read your lesson plan sheet: "+j.error)}catch(e){alert("Could not read your lesson plan sheet.")}}
    try{G.paceInfo=null;G.weeks=generateGuide(G,imported,G.weeks)}catch(e){b.disabled=false;b.textContent=G.weeks.length?"Rebuild guide":"Build pacing guide";alert("The guide could not be built: "+e.message);return}
    if(!G.title)G.title=`${pgName(G.grade)} Grade ${G.grade==="78"?"Science":SUBJN[AREA][G.grade]} 2026–2027`;mark();redraw();
    const pm=$("pMsg"),pi=G.paceInfo;if(pm&&pi)pm.textContent=`Planned ${pi.planned} weeks from your state pacing guide.`+(pi.dropped?` ${pi.dropped} guide week${pi.dropped===1?"":"s"} didn't fit before the end of the year.`:"")+(pi.flex?` ${pi.flex} catch-up week${pi.flex===1?"":"s"} left open.`:"")};
  /* standards checklist */
  const sd=$("pStds");if(sd)sd.addEventListener("toggle",()=>{PG.stdOpen=sd.open});
  P.querySelectorAll(".pSt").forEach(r=>{const s=r.dataset.s;
    r.querySelector(".pSx").onchange=e=>{snapSetup();G.stdState=G.stdState||{};const tl=(G.taughtStd||[]).includes(s);
      if(e.target.checked)G.stdState[s]="x";else if(tl)G.stdState[s]="k";else delete G.stdState[s];
      let n=0;if(e.target.checked&&G.weeks.length)n=dropStd(G,s);mark();redraw();
      const m=$("pMsg");if(m)m.textContent=e.target.checked?(n?`Crossed out ${showStd(s)}: took ${n} item${n===1?"":"s"} out of your weeks.`:`Crossed out ${showStd(s)}.`):(G.weeks.length?`${showStd(s)} is back on the list. Rebuild, or use "+ Add a standard" on a week, to plan it.`:"")};
    const swi=r.querySelector(".pSw");if(swi)swi.onchange=e=>{G.stdWeeks=G.stdWeeks||{};const v=Math.max(0,Math.min(12,Math.round(+e.target.value||0)));if(v)G.stdWeeks[s]=v;else delete G.stdWeeks[s];mark()}});
  P.querySelectorAll(".pU").forEach(d=>{const mv=dir=>{snapSetup();const ids=gradeUnits(G).units.map(u=>u.u),k=ids.indexOf(d.dataset.u),j=k+dir;if(k<0||j<0||j>=ids.length)return;[ids[k],ids[j]]=[ids[j],ids[k]];G.unitOrder=ids;mark();redraw()};
    d.querySelector(".pUu").onclick=()=>mv(-1);d.querySelector(".pUd").onclick=()=>mv(1)});
  if(!G.weeks.length)return;
  $("pShowT").onclick=()=>{snapSetup();PG.showTaught=!PG.showTaught;redraw()};
  P.querySelectorAll(".pL,.pObj,.pStd").forEach(x=>x.addEventListener("input",()=>{const d=x.closest(".pw"),w=d&&G.weeks[+d.dataset.i];if(w&&!w.lock){w.lock=true;const b=d.querySelector(".pLk");if(b){b.textContent="🔒 Locked";b.style.cssText+=";background:var(--acc);color:#fff;border-color:var(--acc)"}}mark()}));
  P.querySelectorAll(".pw").forEach(d=>{const i=+d.dataset.i,w=G.weeks[i];
    const lk=d.querySelector(".pLk");if(lk)lk.onclick=()=>{snapSetup();w.lock=!w.lock;mark();redraw()};
    const lsb=d.querySelector(".pLsB");if(lsb)lsb.onclick=()=>{snapSetup();if(!w.focus)w.focus=focusOf(G,w);const n=addSheets(G,w);if(n){w.lock=true;mark();redraw()}const m=$("pMsg");if(m)m.textContent=n?`Added ${n} Lesson Sheet${n===1?"":"s"} to Week ${w.wk}.`:`Every school day in Week ${w.wk} already has work planned.`};
    const clr=d.querySelector(".pClr");if(clr)clr.onclick=()=>{if(w.items.length&&!confirm(`Remove everything planned for Week ${w.wk}? The week is locked so rebuilding leaves it empty. Crossed-out standards stay crossed out; anything else you remove can be planned again when you rebuild after unlocking.`))return;snapSetup();w.items=[];w.stds=[];w.label="";w.lock=true;w.obj="";w.std="";mark();redraw()};
    const as=d.querySelector(".pAddS");if(as)as.onchange=()=>{if(!as.value)return;snapSetup();const n=addStdToWeek(G,w,as.value);if(n)w.lock=true;mark();redraw();const m=$("pMsg");if(m)m.textContent=n?`Added ${n} item${n===1?"":"s"} for ${showStd(as.value)} to Week ${w.wk}.`:`Everything for ${showStd(as.value)} is already in the guide; move items with "Wk".`};
    d.querySelectorAll(".pDay").forEach(b=>b.onclick=()=>{snapSetup();w.lock=true;const k=+b.dataset.k;w.dOff[k]=w.dOff[k]?0:1;w.items.forEach(x=>x.d=weekDayFree(w,x.d));mark();redraw()});
    d.querySelectorAll("li[data-j]").forEach(li=>{const j=+li.dataset.j,x=w.items[j];
      li.querySelector(".pA").onchange=e=>{x.a=e.target.checked;w.lock=true;mark();redraw()};
      li.querySelector(".pDd").onchange=e=>{x.d=+e.target.value;w.lock=true;mark();redraw()};
      li.querySelector(".pDue").onchange=async e=>{snapSetup();const v=e.target.value;x.due=v&&v!==defDue(G,w)?v:"";w.lock=true;mark();
        const a=G.id&&AS.items.find(y=>y.guide===G.id&&y.link===x.h);let note="";
        if(a){const r=await api({action:"updateAssignment",id:a.id,changes:{due:v}});if(r.ok){a.due=v;note=" The scheduled assignment was updated too."}else note=" Could not update the scheduled assignment ("+r.error+")."}
        redraw();const m=$("pMsg");if(m)m.textContent=(v?"Due date set to "+parseD(v).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})+".":"Due date cleared.")+note+" Save the guide to keep it."};
      li.querySelector(".pMv").onchange=e=>{if(e.target.value==="")return;const k=+e.target.value,t=G.weeks[k];if(!t||t===w)return;snapSetup();w.items.splice(j,1);x.d=null;t.items.push(x);if(x.s&&/^\d\./.test(x.s)&&!t.stds.includes(x.s))t.stds.push(x.s);planDays(t);w.lock=true;t.lock=true;mark();redraw()};
      const move=dir=>{snapSetup();let k=i+dir;while(k>=0&&k<G.weeks.length&&(G.weeks[k].off||G.weeks[k].taught))k+=dir;if(k<0||k>=G.weeks.length)return;w.items.splice(j,1);x.d=null;G.weeks[k].items.push(x);planDays(G.weeks[k]);w.lock=true;G.weeks[k].lock=true;mark();redraw()};
      li.querySelector(".pUp").onclick=()=>move(-1);li.querySelector(".pDn").onclick=()=>move(1);
      li.querySelector(".pX").onclick=()=>{snapSetup();w.items.splice(j,1);w.lock=true;mark();redraw()}});
    const inp=d.querySelector(".pAdd"),btn=d.querySelector(".pAddB");
    if(btn){const add=()=>{const v=inp.value.trim();if(!v)return;const c=CAT.find(x=>x.t===v)||CAT.find(x=>x.t.toLowerCase().includes(v.toLowerCase())&&inGrade(x,G.grade));
      if(!c){inp.value="";inp.placeholder="Not found. Pick a title from the list.";return}snapSetup();const n=it(c);n.a=true;w.items.push(n);planDays(w);w.lock=true;if(c.s&&/^\d\./.test(c.s)&&!w.stds.includes(c.s)){w.stds.push(c.s);const o=weekObjective(w);w.obj=o.obj;w.std=o.std}mark();redraw()};
      btn.onclick=add;inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();add()}})}});
  const save=async()=>{const data=pack(G);if(data.length>48000)throw new Error("This guide is too large to save. Remove some items.");
    const j=await api({action:"saveGuide",guide:{id:G.id,title:G.title.trim(),area:AREA,grade:G.grade==="78"||G.grade==="cr"?"7":G.grade,start:G.start,data:data.replace(/^\{/,'{"grade":"'+G.grade+'",')}});if(!j.ok)throw new Error(j.error);G.id=j.id;PG.dirty=false};
  $("pSave").onclick=async()=>{snapSetup();const msg=$("pMsg");if(!G.title.trim()){msg.textContent="Give the guide a title.";$("pT").focus();return}
    $("pSave").disabled=true;msg.textContent="Saving…";try{await save();await loadGuides();drawPacing();$("pMsg").textContent="✓ Saved."}catch(e){msg.textContent="Could not save: "+e.message;$("pSave").disabled=false}};
  $("pPrint").onclick=()=>{snapSetup();printGuide(G)};
  $("pCsv").onclick=()=>{snapSetup();const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';
    const lines=[["Week","Dates","Topic","Standards","Monday","Tuesday","Wednesday","Thursday","Friday","Learning objective"].map(q).join(",")];
    G.weeks.forEach(w=>{const dts=shortD(w.start)+" – "+shortD(addD(w.start,4));if(w.off){lines.push(["Break",dts,"No school"].map(q).join(","));return}
      const cells=w.taught?(w.lp||["","","","",""]):dayCells(w);lines.push([w.wk,dts,w.label,w.taught?w.std:w.stds.join(", ")].concat(cells).concat([w.obj]).map(q).join(","))});
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/csv"}));a.download=(G.title||"pacing-guide").replace(/[^\w -]/g,"")+".csv";document.body.appendChild(a);a.click();a.remove()};
  const writeLP=async(weeks,msg)=>{if(!G.opts.lp.cls||!weeks.length)return "";msg.textContent=`Writing lesson plans for ${weeks.length} weeks…`;
    let created=0,cells=0,skipped=0;for(let i=0;i<weeks.length;i+=8){const j=await api({action:"lpWrite",cls:G.opts.lp.cls,overwrite:!!G.opts.lp.overwrite,weeks:weeks.slice(i,i+8)});
      if(!j.ok)throw new Error("lesson plans: "+j.error);created+=j.created;cells+=j.cells;skipped+=j.skipped}
    return ` Lesson plans: ${cells} cells written${created?`, ${created} new week tab${created===1?"":"s"}`:""}${skipped?`, ${skipped} cells kept because they already had plans`:""}.`};
  const sch=$("pSch");
  const runSch=async(sch,withLP)=>{snapSetup();const msg=$("pSMsg");
    if(!G.opts.hours.length){msg.textContent="Choose at least one class hour.";return}
    sch.disabled=true;const today0=isoD(new Date()),live=w=>!w.off&&!w.taught&&!(G.opts.fwd!==false&&addD(w.start,4)<today0);
    try{msg.textContent="Creating 9 Weeks tests…";
      for(const w of G.weeks){if(!live(w))continue;for(const x of w.items){if(!x.a||x.y!=="9 Weeks / Semester"||!x.bench||x.k)continue;
        const r=await api({action:"saveBench",bench:{title:x.bench.title,kind:x.bench.kind,area:AREA,grade:G.grade==="78"||G.grade==="cr"?"7":G.grade,standards:x.bench.standards,mc:Math.min(40,x.bench.standards.length*10),fib:Math.min(10,x.bench.standards.length*5),open:true}});
        if(!r.ok)throw new Error("9 Weeks test: "+r.error);x.k="bench:"+r.id;x.h=BENCH_PAGE+"?b="+encodeURIComponent(r.id)+"&m=test";x.t=`${x.bench.kind}: ${x.bench.title}`}}
      msg.textContent="Saving…";await save();
      const items=[];G.weeks.forEach(w=>{if(!live(w))return;const free=[0,1,2,3,4].filter(k=>!w.dOff[k]),last=free.length?free[free.length-1]:4;
        const due=G.opts.due==="fri"?addD(w.start,last):G.opts.due==="next"?addD(w.start,7):"";
        w.items.forEach(x=>{if(!x.a||!x.h)return;const s=addD(w.start,G.opts.show==="day"?weekDayFree(w,x.d||0):free[0]||0);items.push({title:x.t,type:x.y,link:x.h,key:x.k,grade:String(x.h&&catByH()[x.h]?catByH()[x.h].g:G.grade).replace("78","7"),hours:G.opts.hours,start:s,due:x.due?x.due:(due&&s>due?s:due),note:"Week "+w.wk+(w.label?": "+w.label:"")})})});
      msg.textContent=`Scheduling ${items.length} assignments…`;
      const j=await api({action:"scheduleGuide",id:G.id,items});if(!j.ok)throw new Error(j.error);
      let lpMsg="";if(withLP&&G.opts.lp.cls&&G.opts.lp.write!==false)lpMsg=await writeLP(G.weeks.filter(live).map(w=>({start:w.start,wk:w.wk,days:dayCells(w),off:w.dOff,objective:w.obj,standard:w.std})),msg);
      AS.loaded=false;BN.loaded=false;await loadAsg().catch(()=>{});await loadGuides();drawPacing();$("pSMsg").textContent=`✓ Scheduled ${j.added} assignments for ${G.opts.hours.join(", ")} hour. Each one appears for students on its start date.`+lpMsg}
    catch(e){msg.textContent="Could not finish: "+e.message;sch.disabled=false}};
  if(sch)sch.onclick=()=>runSch(sch,true);
  const scha=$("pSchA");if(scha)scha.onclick=()=>runSch(scha,false);
  const lpb=$("pLPw");
  if(lpb)lpb.onclick=async()=>{snapSetup();const msg=$("pSMsg");lpb.disabled=true;try{if(PG.dirty){msg.textContent="Saving…";await save()}const r=await writeLP(lpWeeks(G,G.opts.fwd!==false),msg);msg.textContent="✓"+(r||" Nothing to write.")}catch(e){msg.textContent="Could not write lesson plans: "+e.message}lpb.disabled=false};
  const uns=$("pUns");
  if(uns)uns.onclick=async()=>{if(!confirm("Remove all assignments scheduled from this guide? Students' finished work stays in your results. Your lesson plan sheet is not changed."))return;
    const j=await api({action:"scheduleGuide",id:G.id,items:[]});if(!j.ok){alert("Could not remove: "+j.error);return}AS.loaded=false;await loadAsg().catch(()=>{});drawPacing();$("pSMsg").textContent=`✓ Removed ${j.removed} scheduled assignments.`};
}
function printGuide(G){
  const w=window.open("","_blank");if(!w){alert("Allow pop-ups to print the guide.");return}
  const rows=G.weeks.map(x=>`<tr${x.off?' class="off"':""}><td><b>${x.off?"—":x.wk}</b></td><td>${shortD(x.start)}–${shortD(addD(x.start,4))}</td><td>${x.off?"<i>Break</i>":esc(x.label)}${x.taught?" <small>(taught)</small>":""}</td><td>${esc(x.taught?x.std:x.stds.join(", "))}</td><td>${x.off?"":(x.taught?(x.lp||[]):dayCells(x)).map((t,k)=>`<b>${DAYS[k]}</b> ${esc(String(t).replace(/https?:\/\/\S+/g,"").trim())}`).join("<br>")}</td></tr>`).join("");
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(G.title)}</title><style>body{font:11px/1.35 system-ui,sans-serif;margin:20px}h1{font-size:19px;margin:0 0 4px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px 6px;vertical-align:top;text-align:left}th{background:#eee}tr.off td{background:#f3f3f3;color:#666}small{color:#666}tr{break-inside:avoid}</style></head><body><h1>${esc(G.title)}</h1><p>Mr. Walker · Week 1 begins ${shortD(G.start)} · ${G.nWeeks} school weeks</p><table><thead><tr><th>Week</th><th>Dates</th><th>Topic</th><th>Standards</th><th>Daily plan</th></tr></thead><tbody>${rows}</tbody></table><script>print()<\/script></body></html>`);
  w.document.close();
}

/* ---------- attendance (server version 9) ---------- */
/* ---------- Question of the Day: turned-in answers and unlocking (server version 11) ---------- */
let QD={day:0,hour:"",timer:null};
function loadBell(){return window.BELL?Promise.resolve():new Promise(r=>{const s=document.createElement("script");s.src="/virtual-labs/bell-ringers/questions.js";s.onload=r;s.onerror=r;document.head.appendChild(s)})}
async function qotdView(){
  const el=$("qotd");if(!QD.day)el.innerHTML=`<section class="card"><h2>Question of the Day</h2><p>Loading…</p></section>`;
  await loadBell();
  let j;try{j=await api({action:"qotdList",day:QD.day||0})}catch(e){j={ok:false,error:e.message}}
  if(!j.ok){el.innerHTML=`<section class="card"><h2>Question of the Day</h2><p>Could not load it${j.error==="action"||j.error==="signin"&&false?"":""}: ${esc(j.error==="action"?"the results server needs its version 11 update":String(j.error||""))}.</p></section>`;return}
  if(j.bank&&window.BELL_MERGE)BELL_MERGE(j.bank);
  if(!QD.day){QD.day=j.today||+Object.keys(j.counts).sort((a,b)=>b-a)[0]||1;return qotdView()}
  const d=QD.day,B=window.BELL||[],q=B[d-1],open=j.unlocked.includes(d),ans=j.answer;
  const byName=new Map();j.rows.forEach(r=>byName.set(r.name.toLowerCase(),r));
  const same=(a,b)=>{const A=String(a).toLowerCase().replace(/[^a-z ]/g," ").split(/\s+/).filter(Boolean),C=String(b).toLowerCase().replace(/[^a-z ]/g," ").split(/\s+/).filter(Boolean);return A.join(" ")===C.join(" ")||(A.length>1&&C.length>1&&A[0]===C[0]&&A[A.length-1]===C[C.length-1])};
  const hours=[...new Set(j.roster.map(r=>r.hour).concat(j.rows.map(r=>r.hour)).filter(Boolean))].sort();
  const hrs=QD.hour?[QD.hour]:hours;
  const tm=t=>t?new Date(t).toLocaleString([],{weekday:"short",hour:"numeric",minute:"2-digit"}):"";
  const blocks=hrs.map(h=>{const rows=j.rows.filter(r=>r.hour===h).sort((a,b)=>a.name.localeCompare(b.name));const miss=j.roster.filter(s=>s.hour===h&&!j.rows.some(r=>same(r.name,s.name)));
    if(!rows.length&&!miss.length)return"";
    return `<h3 style="margin-top:16px">${esc(h)} hour <span class="mini">${rows.length} turned in${miss.length?` · ${miss.length} not yet`:""}</span></h3>
    ${rows.length?`<table><thead><tr><th>Student</th><th>Turned in</th><th>Answer</th><th>Feedback</th></tr></thead><tbody>${rows.map(r=>`<tr class="qRow" data-n="${esc(r.name)}"><td><b>${esc(r.name)}</b>${r.grade?` <span class="mini">${esc(r.grade)}th</span>`:""}</td><td class="mini" style="white-space:nowrap">${esc(tm(r.t))}</td><td style="white-space:pre-wrap">${esc(r.answer)}</td><td style="min-width:230px"><div class="row" style="gap:4px;flex-wrap:nowrap">${[["ok","✓","Great answer (100)"],["almost","◐","Almost (50)"],["no","✗","Not quite (0)"]].map(([m,i,t])=>`<button class="qMk" data-m="${m}" title="${t}" aria-pressed="${r.mark===m}" style="min-height:32px;padding:0 10px${r.mark===m?";background:"+(m==="ok"?"#2e7d4f":m==="almost"?"#d4a017":"#c92a2a")+";color:#fff;border-color:transparent":""}">${i}</button>`).join("")}</div><input class="qCm" placeholder="Comment (optional)" value="${esc(r.comment||"")}" style="margin-top:4px;width:100%;min-height:32px"></td></tr>`).join("")}</tbody></table>`:""}
    ${miss.length?`<p class="mini" style="margin-top:6px"><b>Not turned in:</b> ${miss.map(s=>esc(s.name)).join(", ")}</p>`:""}`}).join("");
  const other=j.rows.filter(r=>!r.hour||!hours.includes(r.hour));
  const days=Object.keys(j.counts).map(Number).sort((a,b)=>b-a).slice(0,12);
  el.innerHTML=`<section class="card"><h2>Question of the Day</h2>
  <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><button id="qP" aria-label="Previous day">◀</button><label class="mini">Day <input id="qD" type="number" min="1" max="${B.length||180}" value="${d}" style="width:80px"></label><button id="qN" aria-label="Next day">▶</button>
   ${d===j.today?`<span class="pill" style="background:#f2b632;color:#231a00;padding:4px 12px;border-radius:99px;font-weight:700">⭐ Today's question</span>`:`<button id="qToday">⭐ Make this today's question</button>`}
   <select id="qH" aria-label="Hour"><option value="">All hours</option>${hours.map(h=>`<option${h===QD.hour?" selected":""}>${esc(h)}</option>`).join("")}</select>
   <button id="qR">↻ Refresh</button><a href="/virtual-labs/bell-ringers/?d=${d}" target="_blank" rel="noopener">Open student page ↗</a> <a href="/tests/teacher/qotd-editor/?d=${d}">✏️ Edit questions</a></div>
  ${days.length?`<p class="mini" style="margin:8px 0 0">Days with answers: ${days.map(n=>`<button class="qJ" data-d="${n}" style="min-height:26px;padding:0 8px;margin:2px">${n} <span class="mini">(${j.counts[n]})</span></button>`).join("")}</p>`:""}
  <div style="margin-top:12px;padding:14px 16px;border-radius:14px;border:2px solid ${open?"#2e7d4f":"var(--line)"}">
   <p style="font:700 20px/1.3 Fredoka,Lexend,sans-serif;margin:0 0 8px">#${d} ${q?q[1]:""}${q&&q[3]?` <span class="mini">(${esc({"earth":"Earth Science","life":"Life Science","phys":"Physical Science","space":"Space Science","5":"5th Science","6":"6th Science","78":"7th/8th Science","geo":"6th Geography"}[q[3]]||"")}${q[4]?" · ":""}${esc(q[4]||"")})</span>`:""}</p>
   <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><b>${open?"🔓 Students can see the answer":"🔒 The answer is hidden from students"}</b><button class="${open?"":"pri"}" id="qLock">${open?"Lock it again":"Unlock the answer for students"}</button></div>
   ${ans?`<details style="margin-top:8px"${open?" open":""}><summary>Answer key (only you see this until you unlock it)</summary><p style="margin:6px 0"><b>Answer:</b> ${ans.a}</p><p class="mini" style="margin:0"><b>Fun fact:</b> ${ans.f}</p></details>`:""}
  </div>
  ${blocks||`<p style="margin-top:14px">No one has turned in an answer for Day ${d} yet.</p>`}
  ${other.length?`<h3 style="margin-top:16px">No hour given</h3><table><tbody>${other.map(r=>`<tr><td><b>${esc(r.name)}</b></td><td class="mini">${esc(tm(r.t))}</td><td style="white-space:pre-wrap">${esc(r.answer)}</td></tr>`).join("")}</tbody></table>`:""}
  <p class="mini" style="margin-top:14px">✓ / ◐ / ✗ give a grade of 100 / 50 / 0 that shows on the Results tab as "Question of the Day #N", and students see your mark and comment under their answer. Click a mark again to clear it. The weekly quiz (Fridays) covers the questions you made "today's question" Monday through Thursday. Students turn in from the Question of the Day page while signed in. Turning in again replaces their earlier answer and clears your mark. This page checks for new answers every 30 seconds while it's open. To grade every day's answers and all other turned-in work on one page, open <a href="/tests/teacher/review/?kind=qotd">📥 Turned-In Work</a>.</p></section>`;
  const goD=n=>{QD.day=Math.max(1,Math.min(B.length||180,n|0||1));qotdView()};
  $("qP").onclick=()=>goD(d-1);$("qN").onclick=()=>goD(d+1);$("qD").onchange=e=>goD(+e.target.value);$("qR").onclick=()=>qotdView();
  $("qH").onchange=e=>{QD.hour=e.target.value;qotdView()};
  el.querySelectorAll(".qJ").forEach(b=>b.onclick=()=>goD(+b.dataset.d));
  if($("qToday"))$("qToday").onclick=async()=>{if(d>(j.max||180)){alert("Questions past #180 need the server update first: Teacher Page → Server update → Walker Labs QOTD.");return}const r=await api({action:"qotdSet",today:d});if(!r.ok)alert("Could not set today's question: "+r.error);qotdView()};
  el.querySelectorAll(".qRow").forEach(tr=>{const name=tr.dataset.n,r=j.rows.find(x=>x.name===name&&x.day===d);
    const send=async(mark)=>{const c=tr.querySelector(".qCm").value;const res=await api({action:"qotdMark",day:d,name,mark,comment:c});if(!res.ok){alert("Could not save feedback: "+res.error);return}r.mark=mark;r.comment=c;qotdView()};
    tr.querySelectorAll(".qMk").forEach(b=>b.onclick=()=>send(r&&r.mark===b.dataset.m?"":b.dataset.m));
    tr.querySelector(".qCm").onchange=()=>send(r?r.mark:"")});
  $("qLock").onclick=async()=>{const r=await api(open?{action:"qotdSet",lock:d}:{action:"qotdSet",unlock:d});if(!r.ok)alert("Could not change that: "+r.error);qotdView()};
  clearInterval(QD.timer);QD.timer=setInterval(()=>{if($("qotd").hidden||document.hidden){if($("qotd").hidden)clearInterval(QD.timer);return}const f=document.activeElement;if(f&&$("qotd").contains(f)&&f.tagName!=="BUTTON")return;qotdView()},30000);
}

async function attView(){
  const el=$("att");el.innerHTML=`<section class="card"><h2>Attendance</h2><p>Loading…</p></section>`;
  let j;try{j=await api({action:"atInfo"})}catch(e){j={ok:false,error:e.message}}
  if(!j.ok){el.innerHTML=`<section class="card"><h2>Attendance</h2><p>Could not load attendance${j.error==="action"?": the results server needs its version 9 update":": "+esc(String(j.error||""))}.</p></section>`;return}
  const tm=m=>{const h=Math.floor(m/60),mm=String(m%60).padStart(2,"0");return (h%12||12)+":"+mm+(h<12?" AM":" PM")};
  el.innerHTML=`<section class="card"><h2>Attendance</h2>
  <p>When a signed-in student uses the site during one of your class times, they're marked <b>Present</b> for today on that hour's tab of your attendance sheet. It only fills empty cells, so anything you mark yourself (Absent, Tardy, Excused) stays.</p>
  <p><b>Sheet:</b> ${j.name?`<a href="https://docs.google.com/spreadsheets/d/${esc(j.id)}/edit" target="_blank" rel="noopener">${esc(j.name)}</a>`:"not connected"+(j.error?" ("+esc(j.error.slice(0,140))+")":"")}
  ${ME&&ME.admin?` <button type="button" class="ghost" id="atChg">Change sheet</button>`:""}</p>
  <label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="atOn"${j.on?" checked":""}${ME&&ME.admin?"":" disabled"}> Mark students present automatically</label>
  ${j.hours.length?`<table><thead><tr><th>Hour</th><th>Class</th><th>Counts from</th><th>Until</th></tr></thead><tbody>${j.hours.slice().sort((a,b)=>a.start-b.start).map((h,i,A)=>`<tr><td>${esc(h.hour)}</td><td>${esc(h.cls)}</td><td>${tm(i?Math.min(h.start-5,A[i-1].end+1):h.start-30)}</td><td>${tm(h.end)}</td></tr>`).join("")}</tbody></table><p class="sub" style="font-size:14px">Times come from the Daily Attendance tab. Each class counts from the end of the class before it (30 minutes early for your first class). Students can sign in with their full name, first name, or names run together, as long as it matches one student on that hour's list. Each week, set the date on the Daily Attendance tab once your old marks are cleared, or leave the marks cleared and the sheet moves to the new week on its own.</p>`:""}
  <h3>Recent activity</h3>
  ${j.log.length?`<table><thead><tr><th>When</th><th>Student</th><th>Hour</th><th>Result</th></tr></thead><tbody>${j.log.map(r=>`<tr><td>${esc(r.t?new Date(r.t).toLocaleString(undefined,{weekday:"short",hour:"numeric",minute:"2-digit"}):"")}</td><td>${esc(r.name)}</td><td>${esc(r.hour)}</td><td>${esc(r.result)}</td></tr>`).join("")}</tbody></table>`:"<p>Nothing yet. Students show up here as they use the site during class.</p>"}
  <p><button type="button" class="ghost" id="atRef">Refresh</button></p></section>`;
  $("atRef").onclick=attView;
  if($("atOn")&&ME&&ME.admin)$("atOn").onchange=async e=>{const j2=await api({action:"atSet",on:e.target.checked});if(!j2.ok)alert("Could not change that: "+j2.error)};
  if($("atChg"))$("atChg").onclick=async()=>{const u=prompt("Paste the link to your attendance Google Sheet:");if(!u)return;const j2=await api({action:"atSet",url:u});if(!j2.ok){alert("Could not use that sheet: "+j2.error);return}attView()};
}

}

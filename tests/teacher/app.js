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
  return `<section class="card k"><h2>${esc(u.t)}</h2><p class="std">${u.g}th Grade ${({geo:"Geography",ush:"U.S. History",vocab:"Science Vocabulary",ssvocab:"Social Studies Vocabulary"})[u.subj]||"Science"} · ${esc(u.s)} · <a class="links" href="${link}">Open test</a></p>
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
  const T=AREA==="ss"?[["all","All"],["us5","5th U.S. History"],["geo6","6th Geography"],["geo7","7th Geography"],["us8","8th U.S. History"],["ssvocab","Vocab"]]:[["all","All"],["5","5th"],["6","6th"],["7","7th"],["8","8th"],["vocab","Vocab"]];
  $("tabs").innerHTML=T.map(([v,n])=>`<button data-t="${v}" class="${tab===v?"on":""}">${n}${/^[5-8]$/.test(v)?" Grade":""}${v==="all"?"s":""}</button>`).join("");
  const SF={geo6:u=>u.subj==="geo"&&u.g==="6",geo7:u=>u.subj==="geo"&&u.g==="7",us5:u=>u.subj==="ush"&&u.g==="5",us8:u=>u.subj==="ush"&&u.g==="8",vocab:u=>u.subj==="vocab",ssvocab:u=>u.subj==="ssvocab"};
  const us=K.units.filter(u=>tab==="all"||(SF[tab]?SF[tab](u):(!u.subj&&u.g===tab)));
  $("list").innerHTML=(K.cell&&(tab==="all"||tab==="6")?cellHtml(K.cell):"")+us.map(unitHtml).join("");
}
function show(json){K=JSON.parse(json);$("gate").hidden=true;$("app").hidden=false;render();view("res")}
function view(v){["ros","asg","ben"].forEach(k=>{$("v"+k[0].toUpperCase()+k.slice(1)).classList.toggle("on",v===k);$(k).hidden=v!==k});if(v==="ros")rosterView();if(v==="asg")asgView();if(v==="ben")benchView();$("vLive").classList.toggle("on",v==="live");$("live").hidden=v!=="live";if(v==="live")liveView();else liveStop();$("vRes").classList.toggle("on",v==="res");$("vKey").classList.toggle("on",v==="key");$("vAdm").classList.toggle("on",v==="adm");$("res").hidden=v!=="res";$("keys").hidden=v!=="key";$("adm").hidden=v!=="adm";if(v==="res")results();if(v==="adm")admin()}
$("vRes").addEventListener("click",()=>view("res"));$("vLive").addEventListener("click",()=>view("live"));$("vKey").addEventListener("click",()=>view("key"));$("vAdm").addEventListener("click",()=>view("adm"));$("vRos").addEventListener("click",()=>view("ros"));$("vAsg").addEventListener("click",()=>view("asg"));$("vBen").addEventListener("click",()=>view("ben"));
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
const AN={sci:"Science",ss:"Social Studies",both:"Science and Social Studies"};
async function openArea(){
  const k=await api({action:"keys",area:AREA});
  if(!k.ok){if(k.error==="access"){$("gate").hidden=false;$("app").hidden=true;$("err").innerHTML=`Your account has access to ${AN[ME.access]} only. <a href="${TP.other}">Open the ${esc(TP.otherName)} teacher page</a>.`;return false}throw new Error(k.error)}
  const j=await unlock(k.pass);PW="ok";try{sessionStorage.setItem(SK,j)}catch(x){}
  show(j);who();return true;
}
function who(){$("who").innerHTML=`Signed in as <b>${esc(ME.name)}</b> · ${AN[ME.access]}${ME.access==="both"||ME.admin?` · <a href="${TP.other}">${esc(TP.otherName)} teacher page →</a>`:""}`;$("vAdm").hidden=!ME.admin}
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
function signOut(msg){try{sessionStorage.removeItem(TK);sessionStorage.removeItem(TK+"_me");sessionStorage.removeItem("mwKeys_sci");sessionStorage.removeItem("mwKeys_ss")}catch(x){}K=null;PW="";ME=null;ROWS=[];RO={roster:[],seen:[],loaded:false};AS={items:[],loaded:false};BN={items:[],loaded:false};$("list").innerHTML="";$("ros").innerHTML="";$("asg").innerHTML="";$("ben").innerHTML="";$("res").innerHTML="";$("adm").innerHTML="";$("app").hidden=true;$("gate").hidden=false;$("err").textContent=msg||"";$("user").focus()}
$("lock").addEventListener("click",()=>signOut());
/* ---- Teachers (master account only) ---- */
async function admin(){
  const A=$("adm");A.innerHTML=`<p class="sub">Loading teachers…</p>`;
  const j=await api({action:"teachers"});if(!j.ok){A.innerHTML=`<section class="card"><p>${j.error==="signin"?"Your sign-in expired. Sign out and sign in again.":esc(j.error)}</p></section>`;return}
  const opt=v=>["sci","ss","both"].map(a=>`<option value="${a}"${a===v?" selected":""}>${AN[a]}</option>`).join("");
  A.innerHTML=`<section class="card"><h2>Add a teacher</h2><p class="sub">Give another teacher their own sign-in for this page. Choose what they can see. They can see student results and answer keys for that subject, but they can't add teachers.</p>
  <form id="addT" class="tf"><label>Name<input id="tn" required placeholder="Ms. Smith"></label><label>Username<input id="tu" required pattern="[A-Za-z0-9._-]{3,30}" placeholder="msmith"></label><label>Password (6+ characters)<input id="tp" required minlength="6"></label><label>Can see<select id="ta">${opt("ss")}</select></label><button class="pri">Add teacher</button><p class="msg" id="tm" aria-live="polite"></p></form></section>
  <section class="card"><h2>Teachers (${j.teachers.length})</h2>${j.teachers.length?`<table><thead><tr><th>Name</th><th>Username</th><th>Can see</th><th>Status</th><th></th></tr></thead><tbody>${j.teachers.map(t=>`<tr data-u="${esc(t.user)}"><td>${esc(t.name)}</td><td>${esc(t.user)}</td><td><select class="ta">${opt(t.access)}</select></td><td>${t.active?"Active":"Turned off"}</td><td class="row"><button class="tsave">Save</button><button class="tpw">New password</button><button class="toff">${t.active?"Turn off":"Turn on"}</button><button class="tdel">Remove</button></td></tr>`).join("")}</tbody></table>`:`<p class="sub">No other teachers yet.</p>`}<p class="mini">You sign in with your master account. Teachers' passwords are stored scrambled (hashed) in the Teachers tab of your Google Sheet.</p></section>`;
  $("addT").onsubmit=async e=>{e.preventDefault();$("tm").textContent="Saving…";const r=await api({action:"saveTeacher",name:$("tn").value,user:$("tu").value,pw:$("tp").value,access:$("ta").value});
    if(r.ok){admin();}else $("tm").textContent=r.error==="username"?"Usernames are 3–30 letters, numbers, dots, dashes, or underscores.":r.error==="password"?"Passwords need at least 6 characters.":"Could not save: "+r.error};
  A.querySelectorAll("tr[data-u]").forEach(tr=>{const u=tr.dataset.u,t=j.teachers.find(x=>x.user===u),acc=()=>tr.querySelector(".ta").value;
    tr.querySelector(".tsave").onclick=async()=>{await api({action:"saveTeacher",user:u,name:t.name,access:acc(),active:t.active});admin()};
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
  if(!$("lvTable")){L.innerHTML=`<section class="card"><h2>Live monitor</h2><p class="sub">See what each signed-in student is working on right now: tests, labs, escape rooms, and explorers. A red row means the student has left the page: they switched tabs, opened another window, or minimized it. This view updates itself every 10 seconds.</p>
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
  const st=x=>x.status==="done"?"done":now-x.at>90000?"gone":x.status==="away"?"away":"on";
  const rank={away:0,on:1,done:2,gone:3};R.sort((a,b)=>rank[st(a)]-rank[st(b)]||(+b.leaves||0)-(+a.leaves||0)||String(a.name).localeCompare(b.name));
  const c={on:0,away:0,done:0,gone:0};R.forEach(x=>c[st(x)]++);const lv=R.filter(x=>+x.leaves>0).length;
  $("lvSum").innerHTML=`<div>🟢 On the page<b>${c.on}</b></div><div>🔴 Off the page now<b>${c.away}</b></div><div>⚠️ Left at least once<b>${lv}</b></div><div>✅ Submitted<b>${c.done}</b></div><div>⚪ No signal<b>${c.gone}</b></div>`;
  const awayNow=new Set(R.filter(x=>st(x)==="away").map(x=>x.sid));let fresh=0;awayNow.forEach(s=>{if(!LV.away.has(s))fresh++});
  if(fresh&&!LV.first&&$("lvBeep").checked)beep();LV.away=awayNow;LV.first=false;
  document.title=document.title.replace(/^\(\d+ away\) /,"");if(c.away)document.title=`(${c.away} away) `+document.title;
  const S={on:"🟢 On the page",away:"🔴 Off the page",done:"✅ Submitted",gone:"⚪ No signal"};
  $("lvTable").innerHTML=R.length?`<thead><tr><th>Student</th><th>Hour</th><th>Working on</th><th>Progress</th><th>Status</th><th>Left the page</th><th>Time away</th><th>Last update</th><th>Recent activity</th></tr></thead><tbody>${R.map(x=>{const s=st(x);return `<tr class="${s}"><td><b>${esc(x.name)}</b></td><td>${esc(x.hour)}</td><td><a href="${esc(x.path)}" target="_blank" rel="noopener">${esc(x.page)}</a></td><td>${esc(x.prog)}</td><td>${S[s]}</td><td class="${+x.leaves?"lv-bad":""}">${+x.leaves||0}×</td><td>${dur(x.away)}</td><td>${ago(now-x.at)}</td><td class="lv-ev">${esc(x.events)}</td></tr>`}).join("")}</tbody>`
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
  const asgFor=st=>AS.items.filter(a=>a.open&&a.area===AREA&&(a.students.length?a.students.some(n=>sameName(n,st.name)):a.hours.includes(st.hour))&&a.key);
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
let AF={g:"",y:"",q:"",sel:new Set(),hours:new Set(),who:"hours",stu:new Set(),show:"open",open:null};
async function loadAsg(){const j=await api({action:"assignments"});if(!j.ok)throw new Error(j.error);AS={items:j.items.filter(a=>a.area===AREA),loaded:true};return AS}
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
function drawAsg(){
  const BENCAT=(BN.items||[]).filter(b=>b.open).map(b=>({k:"bench:"+b.id,y:"9 Weeks / Semester",a:AREA,g:+b.grade,t:b.kind+": "+b.title,s:b.standards.join(", "),h:BENCH_PAGE+"?b="+encodeURIComponent(b.id)+"&m=test"})),ALLC=CAT.concat(BENCAT);
  const A=$("asg"),q=AF.q.toLowerCase().replace(/\s+/g," ").trim();
  const pool=AF.y==="Custom link"?[]:ALLC.filter(x=>(!AF.g||x.g==AF.g||(x.gs||[]).includes(+AF.g))&&(!AF.y||x.y===AF.y)&&(!q||(x.t+" "+x.s+" "+x.y).toLowerCase().includes(q)));
  const shown=pool.slice(0,80),selItems=ALLC.filter(x=>AF.sel.has(x.h));
  const hrCount=h=>RO.roster.filter(x=>x.hour===h).length;
  const rosterBy=HRS.map(h=>[h,RO.roster.filter(x=>x.hour===h).sort((a,b)=>a.name.localeCompare(b.name))]).filter(([,l])=>l.length);
  let L=AS.items.slice().sort((a,b)=>(a.due||"9")<(b.due||"9")?-1:(a.due||"9")>(b.due||"9")?1:String(b.created).localeCompare(String(a.created)));
  L=L.filter(a=>AF.show==="all"||(AF.show==="open"?a.open:!a.open));
  A.innerHTML=`<section class="card"><h2>Assign work</h2>
  <p class="sub">1. Pick what to assign. You can check several. &nbsp; 2. Pick the class hours (or certain students). &nbsp; 3. Add a due date if you want. Students see it on their <a href="/assignments/" target="_blank" rel="noopener">My Assignments</a> page and it checks off when they turn it in.</p>
  <div class="filters" style="grid-template-columns:1fr 1.3fr 2fr"><label>Grade<select id="cG"><option value="">All grades</option>${["5","6","7","8"].map(g=>`<option value="${g}"${AF.g===g?" selected":""}>${g}th grade</option>`).join("")}</select></label>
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

  <section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Assigned work</h2><div class="row"><select id="sh"><option value="open"${AF.show==="open"?" selected":""}>Open</option><option value="closed"${AF.show==="closed"?" selected":""}>Closed</option><option value="all"${AF.show==="all"?" selected":""}>All</option></select><button id="aRef">Refresh</button></div></div>
  ${L.length?L.map(a=>{const T=targets(a),D=T.filter(t=>doneRow(a,t)),pct=T.length?Math.round(100*D.length/T.length):0;
    return `<div class="asg" data-id="${esc(a.id)}" style="border-top:1px solid var(--line);padding:12px 0">
     <div class="row" style="justify-content:space-between;align-items:flex-start"><div><b><a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.title)}</a></b>${a.open?"":` <span class="mini">(closed)</span>`}<br>
     <span class="mini">${esc(a.type)} · ${a.students.length?a.students.length+" student"+(a.students.length===1?"":"s"):"Hours: "+esc(a.hours.join(", ")||"none")}${a.due?" · ":""}</span>${a.due?`<span class="mini">${dueTxt(a.due)}</span>`:""}${a.note?`<br><span class="mini">Note: ${esc(a.note)}</span>`:""}</div>
     <div class="row">${a.key?`<span><b>${D.length}</b> of ${T.length} done</span>`:`<span class="mini">Not tracked</span>`}<button class="xW">${AF.open===a.id?"Hide":"Who's done?"}</button><button class="xO">${a.open?"Close":"Reopen"}</button><button class="xR">Delete</button></div></div>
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
    AF.sel.clear();AF.stu.clear();AF.kt=AF.ku="";await asgView(true);$("cMsg").textContent=`✓ Assigned ${r.added} item${r.added===1?"":"s"}.`};
  A.querySelectorAll(".asg").forEach(d=>{const a=AS.items.find(x=>x.id===d.dataset.id),q=c=>d.querySelector(c);
    q(".xW").onclick=()=>{AF.open=AF.open===a.id?null:a.id;drawAsg()};
    q(".xO").onclick=async()=>{q(".xO").disabled=true;const r=await api({action:"updateAssignment",id:a.id,changes:{open:!a.open}});if(!r.ok)alert("Could not save: "+r.error);asgView(true)};
    q(".xR").onclick=async()=>{if(!confirm("Delete \""+a.title+"\"? Students will no longer see it. Their turned-in work stays in your results."))return;q(".xR").disabled=true;const r=await api({action:"removeAssignment",id:a.id});if(!r.ok)alert("Could not delete: "+r.error);asgView(true)};});
}

/* ---------- 9 weeks and semester tests (teacher builder) ---------- */
let BN={items:[],loaded:false},BF={grade:"",sel:new Set(),edit:null};
const BENCH_PAGE="/tests/benchmark/";
const SUBJN={sci:{5:"Science",6:"Science",7:"Science",8:"Science"},ss:{5:"U.S. History",6:"Geography",7:"Geography",8:"U.S. History"}};
const stdInfo=()=>{const M={};CAT.forEach(x=>{if(x.y==="Worksheet"){const o=M[x.s]||(M[x.s]={std:x.s,g:String(x.g),ws:0,title:""});o.ws++}if(x.y==="Explorer"){const o=M[x.s]||(M[x.s]={std:x.s,g:String(x.g),ws:0,title:""});o.title=x.t.replace(/^.*?Explorer:\s*/,"")}});return M};
const ordStd=s=>String(s).replace(/[0-9]+/g,n=>n.padStart(3,"0"));
async function loadBench(){const j=await api({action:"benchList"});if(!j.ok)throw new Error(j.error);BN={items:j.items.filter(b=>b.area===AREA),loaded:true};return BN}
async function benchView(force){
  const E=$("ben");
  if(!BN.loaded||force){E.innerHTML=`<p class="sub">Loading tests…</p>`;
    try{await Promise.all([loadBench(),ROWS.length&&!force?0:api({action:"results",area:AREA}).then(j=>{if(j.ok)ROWS=j.rows.slice().reverse()})])}
    catch(e){E.innerHTML=`<section class="card"><h2>Could not load</h2><p>${e.message==="signin"?"Your sign-in expired. Sign out and sign in again.":"Check your internet and try again. ("+esc(e.message)+")"}</p><button class="pri" id="bRetry">Try again</button></section>`;$("bRetry").onclick=()=>benchView(true);return}}
  drawBench();
}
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
    <span class="mini">Standards: ${esc(b.standards.join(", "))} · ${b.mc} multiple choice + ${b.fib} blanks</span><br>
    <span class="mini">${R.length?`<b>${R.length}</b> taken · average <b>${avg}</b>/100`:"Not taken yet"} · <a href="${BENCH_PAGE}?b=${encodeURIComponent(b.id)}&m=review" target="_blank" rel="noopener">Open review</a> · <a href="${BENCH_PAGE}?b=${encodeURIComponent(b.id)}&m=test" target="_blank" rel="noopener">Open test</a></span></div>
    <div class="row"><button class="bE">Edit</button><button class="bO">${b.open?"Close":"Open"}</button><button class="bD">Delete</button></div></div></div>`}).join(""):`<p class="mini">No tests yet. Make one above.</p>`}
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
    q(".bE").onclick=()=>{BF.edit=b.id;BF.f=null;BF.grade=b.grade;BF.sel=new Set(b.standards);drawBench();scrollTo(0,0)};
    q(".bO").onclick=async()=>{q(".bO").disabled=true;const r=await api({action:"saveBench",bench:Object.assign({},b,{open:!b.open})});if(!r.ok)alert("Could not save: "+r.error);benchView(true)};
    q(".bD").onclick=async()=>{if(!confirm("Delete \""+b.title+"\"? Students will no longer see it. Scores already turned in stay in your results."))return;q(".bD").disabled=true;const r=await api({action:"removeBench",id:b.id});if(!r.ok)alert("Could not delete: "+r.error);benchView(true)};});
}

}

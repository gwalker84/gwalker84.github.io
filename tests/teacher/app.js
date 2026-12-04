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
function view(v){$("vLive").classList.toggle("on",v==="live");$("live").hidden=v!=="live";if(v==="live")liveView();else liveStop();$("vRes").classList.toggle("on",v==="res");$("vKey").classList.toggle("on",v==="key");$("vAdm").classList.toggle("on",v==="adm");$("res").hidden=v!=="res";$("keys").hidden=v!=="key";$("adm").hidden=v!=="adm";if(v==="res")results();if(v==="adm")admin()}
$("vRes").addEventListener("click",()=>view("res"));$("vLive").addEventListener("click",()=>view("live"));$("vKey").addEventListener("click",()=>view("key"));$("vAdm").addEventListener("click",()=>view("adm"));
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
    ROWS=j.rows.slice().reverse();table();}
  catch(e){R.innerHTML=`<section class="card"><h2>Could not reach your Google Sheet</h2><p>Check your internet connection, then try again.</p><button class="pri" id="retry">Try again</button></section>`;$("retry").addEventListener("click",results)}
}
function opts(vals,all){return `<option value="">${all}</option>`+[...new Set(vals)].filter(Boolean).sort().map(v=>`<option>${esc(v)}</option>`).join("")}
const typeOf=x=>{const i=String(x.id||"");return i.startsWith("lab:")?"Lab":i.startsWith("esc:")?"Escape room":i.startsWith("sheet:")?"Vocab sheet":i.startsWith("ws:")?"Worksheet":"Test"};
const num=v=>v===""||v==null||isNaN(Number(v))?null:Number(v);
let VIEW="list";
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
const getR=()=>{try{return JSON.parse(localStorage.getItem(RK)||"{}")||{}}catch(e){return{}}};
const nmz=v=>String(v||"").toLowerCase().replace(/[^a-z' -]/g," ").replace(/\s+/g," ").trim();
function sameName(a,b){a=nmz(a);b=nmz(b);if(!a||!b)return false;if(a===b)return true;
  const A=a.split(" "),B=b.split(" ");if(A.length<2||B.length<2)return false;
  return A[0]===B[0]&&A[A.length-1]===B[B.length-1];}
function missView(){
  const R=getR(),t=$("ft").value,h=$("fh").value,hasR=HOURS.some(x=>(R[x]||[]).length);
  const editor=`<details class="ros"${hasR?"":" open"}><summary><b>Class rosters</b> ${hasR?`<span class="mini">(${HOURS.filter(x=>(R[x]||[]).length).map(x=>x+": "+R[x].length).join(" · ")})</span>`:"— add your students to see who is missing"}</summary>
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
function signOut(msg){try{sessionStorage.removeItem(TK);sessionStorage.removeItem(TK+"_me");sessionStorage.removeItem("mwKeys_sci");sessionStorage.removeItem("mwKeys_ss")}catch(x){}K=null;PW="";ME=null;ROWS=[];$("list").innerHTML="";$("res").innerHTML="";$("adm").innerHTML="";$("app").hidden=true;$("gate").hidden=false;$("err").textContent=msg||"";$("user").focus()}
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
}

/* Mars Rover Mission game logic. Data (PARTS, M, QB, maps) is in data.js. */
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const say=t=>{$("say").textContent="";setTimeout(()=>{$("say").textContent=t;},30);};
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep=ms=>new Promise(r=>setTimeout(r,RM?0:ms));
const opt=(cat,id)=>PARTS[cat].o.find(o=>o.id===id);
const INST=Object.fromEntries(PARTS.inst.o.map(o=>[o.id,o]));
const ST_=s=>"★".repeat(s)+"☆".repeat(3-s);
const r1=n=>n<1?n.toFixed(2):n<10?n.toFixed(1).replace(/\.0$/,""):String(Math.round(n));

let P={team:null,stars:{},logs:{}};try{P=Object.assign(P,JSON.parse(localStorage.getItem("marsRover1"))||{});}catch(e){}
function saveP(){try{localStorage.setItem("marsRover1",JSON.stringify(P));}catch(e){}}
let cur=null;
const GS=MWGame({name:"Mars Rover Mission",key:"rover",area:"sci",site:"Science Lab",
  where:()=>cur?`${M[cur.m].t}, ${cur.phase}`:"Mission menu",
  notes:()=>{const t=P.team&&P.team.name?`Team: ${P.team.name}${P.team.members.length?" ("+P.team.members.join(", ")+")":""}`:"";
    const l=Object.keys(P.logs).map(k=>`Engineer's log, ${M[k].t}: ${P.logs[k]}`).join("\n");return [t,l].filter(Boolean).join("\n");}});
GS.box($("save"));
const totalStars=()=>Object.values(P.stars).reduce((a,b)=>a+b,0);

/* ---------- physics of the landing ---------- */
function calc(d){
  const ch=opt("chassis",d.chassis),wh=opt("wheels",d.wheels),pw=opt("power",d.power),chu=opt("chute",d.chute),ld=opt("land",d.land);
  const crane=d.land==="crane",rk=crane?{kg:0,c:0,F:ld.F,t:ld.t,n:"Sky crane rockets"}:opt("rockets",d.rockets);
  const ins=d.inst.map(i=>INST[i]);
  const rover=ch.kg+wh.kg+pw.kg+ins.reduce((a,b)=>a+b.kg,0);
  const cost=ch.c+wh.c+pw.c+ins.reduce((a,b)=>a+b.c,0)+chu.c+rk.c+ld.c;
  const entry=rover+chu.kg+rk.kg+ld.kg;
  const vChute=3.2*Math.sqrt(entry/chu.A);
  const mAfter=entry-chu.kg;
  const acc=rk.F?rk.F/mAfter-G_MARS:0;
  const dv=Math.max(0,acc*rk.t);
  const vTd=Math.max(ld.floor,vChute-dv);
  const mTd=d.land==="airbags"?rover+ld.kg:d.land==="legs"?rover+ld.kg+rk.kg:rover;
  const ke=0.5*mTd*vTd*vTd/1000;
  return {ch,wh,pw,chu,ld,rk,ins,crane,rover,cost,entry,vChute,mAfter,acc,dv,vTd,mTd,ke,lim:ld.lim,safe:ke<=ld.lim,
    slots:ch.slots,vTxt:r1(vTd),keTxt:ke.toFixed(1)};
}
const defaultDesign=()=>({chassis:"scout",wheels:"small",power:"solar",inst:[],chute:"std",rockets:"none",land:"airbags"});

/* ---------- grading ---------- */
function grade(tag,ok,std){
  if(cur.first[tag]!==undefined)return;cur.first[tag]=ok;
  GS.answer(std||"",ok);cur.qn++;if(ok)cur.qc++;
}
function qUI(q,tag,onDone,head){
  const order=shuffle(q.o.map((_,i)=>i));
  $("stage").innerHTML=hud()+(head||"")+`<p><b>${esc(q.q)}</b></p><div class="opts" id="opts">${order.map(i=>`<button type="button" data-o="${i}">${esc(q.o[i])}</button>`).join("")}</div><div id="qfb"></div>`;
  $("opts").onclick=e=>{const b=e.target.closest("button[data-o]");if(!b||b.disabled)return;const i=+b.dataset.o,ok=i===q.a;
    grade(tag,ok,q.s);
    if(!ok){b.classList.add("no","shake");b.disabled=true;$("qfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> Think it through and try another answer.</div>`;say("Not quite. Try another answer.");return;}
    b.classList.add("ok");$("opts").querySelectorAll("button").forEach(x=>x.disabled=true);
    $("qfb").innerHTML=`<div class="fb ok"><b class="okt">Yes!</b> ${esc(q.w)}</div><div class="row end"><button type="button" id="nq">Next →</button></div>`;
    say("Correct. "+q.w);$("nq").onclick=onDone;$("nq").focus();};
  side();
}

/* ---------- HUD + side ---------- */
function hud(){
  if(!cur)return "";
  const Mi=M[cur.m],c=calc(cur.d),left=Mi.budget-cur.spent;
  let h=`<div class="hud${cur.phase==="design"?" stick":""}"><span class="pill">${Mi.e} ${esc(Mi.t)}</span>`;
  if(cur.phase==="drive"||cur.phase==="study"){
    const n=Object.keys(Mi.tg).length,dn=Object.keys(cur.done).length;
    h+=`<span class="pill">☀️ Sol ${Math.min(cur.sol,Mi.sols)} of ${Mi.sols}</span><span class="pill${cur.en<4?" warn":""}">🔋 Power ${cur.en} / ${BAT} <span class="bat" aria-hidden="true"><i class="${cur.en<4?"low":""}" style="width:${100*cur.en/BAT}%"></i></span></span><span class="pill">🔬 Science ${dn} of ${n}</span>`;
  } else h+=`<span class="pill${c.cost>left?" warn":""}">💰 $${c.cost}M of $${left}M</span><span class="pill">🚀 Launches: ${cur.launches}</span>`;
  return h+`</div>`;
}
function roverTable(){
  const c=calc(cur.d),Mi=M[cur.m],left=Mi.budget-cur.spent,pct=Math.min(100,100*c.cost/left);
  const goals=[...new Set(Object.values(Mi.tg).map(t=>t.need))];
  return `<h3>Your rover</h3><table>
<tr><td>Cost</td><td>$${c.cost}M of $${left}M</td></tr></table><div class="meter" aria-hidden="true"><i class="${c.cost>left?"over":""}" style="width:${pct}%"></i></div>
<table><tr><td>Rover mass</td><td>${fmt(c.rover)} kg</td></tr>
<tr><td>Weight on Earth</td><td>${fmt(c.rover*G_EARTH)} N</td></tr><tr><td>Weight on Mars</td><td>${fmt(c.rover*G_MARS)} N</td></tr>
<tr><td>Lander mass (rover + landing gear)</td><td>${fmt(c.entry)} kg</td></tr><tr><td>Instrument slots</td><td>${c.ins.length} of ${c.slots}</td></tr></table>
<p class="k">Rocket limit: lander mass up to ${fmt(LAUNCH_MAX)} kg.</p>
<h3>Science goals need</h3><div class="goals">${goals.map(g=>`<span class="${cur.d.inst.includes(g)?"have":"miss"}">${INST[g].ic} ${esc(INST[g].n)} ${cur.d.inst.includes(g)?"✓":"✗"}</span>`).join("")}</div>
<details><summary>Mars vs Earth</summary><ul><li>Gravity: 3.7 N per kg (Earth: 9.8)</li><li>Width: about 6,800 km (Earth: 12,700)</li><li>Distance from the Sun: about 1.5 times Earth's</li><li>A day (sol): 24 h 37 min</li><li>A year: 687 Earth days</li><li>Air: less than 1% as thick as Earth's</li></ul></details>`;
}
function side(){
  const s=$("side");
  if(!cur){
    s.innerHTML=`<h3>How a mission works</h3><ul><li><b>Design</b> a rover and landing system on a budget.</li><li><b>Answer</b> Mission Control's questions.</li><li><b>Land</b>: watch the parachute, rockets and touchdown numbers.</li><li><b>Drive</b>: plan each sol's moves, then send them to Mars.</li><li><b>Study</b> targets with the right instrument.</li></ul>
<p>⭐ Land safely on your first launch<br>⭐ Study every science target<br>⭐ Get 70% of questions right the first time</p>
<p class="k">Stars earned: <b>${totalStars()} of ${M.length*3}</b></p>
<details><summary>Team roles</summary><ul><li><b>Engineer</b> picks the parts.</li><li><b>Budget boss</b> keeps the cost under budget.</li><li><b>Navigator</b> plans the drive.</li><li><b>Scientist</b> picks instruments and answers science questions.</li></ul><p>Roles rotate each mission.</p></details>
<details><summary>For teachers</summary><p><b>Engineering design:</b> criteria (science goals, safe landing) and constraints (budget, mass, slots); test, fail, redesign.</p><p><b>8.PS2.2:</b> parachute and rocket forces, balanced forces, same force on more mass. <b>8.PS2.1:</b> touchdown force pairs, airbags. <b>7.PS3.1:</b> touchdown kinetic energy vs mass and speed. <b>8.PS2.4, 5.PS2.1:</b> mass vs weight, Mars gravity. <b>8.ESS1.3:</b> Mars size, distance, year and signal delay. <b>6.ESS1.4:</b> rock layers at Gale and Jezero. <b>6.PS1.4:</b> dry ice sublimation.</p><p>Scores save to your results sheet when students are signed in. The engineer's log goes in the written column.</p></details>`;
    return;}
  const Mi=M[cur.m];
  if(cur.phase==="drive"||cur.phase==="study"){
    const c=calc(cur.d);
    s.innerHTML=`<h3>${Mi.e} ${esc(Mi.t)}</h3><h3>Science targets</h3><ul>${Object.entries(Mi.tg).map(([k,t])=>`<li>${cur.done[k]?"✅":"⬜"} <b>${k}.</b> ${esc(t.n)}: ${INST[t.need].ic} ${esc(INST[t.need].n)}${cur.d.inst.includes(t.need)?"":" <span style=\"color:var(--no)\">(not on your rover)</span>"}</li>`).join("")}</ul>
<h3>Power</h3><p>${esc(c.pw.n)}: ${powerNote()}</p>
<h3>Driving costs</h3><table><tr><td>Flat ground</td><td>1</td></tr><tr><td>Sand</td><td>${c.wh.id==="small"?"stuck!":"2"}</td></tr><tr><td>Rocks</td><td>${c.wh.id==="small"?"blocked":"2"}</td></tr><tr><td>Steep slope</td><td>${hillCost(c)}</td></tr><tr><td>Ice</td><td>2</td></tr><tr><td>Cliff</td><td>no driving</td></tr></table>
<p class="k">${c.rover>300?"Your rover is heavy (over 300 kg), so slopes cost 1 extra. ":""}Commands take about ${Mi.delay} minutes to reach Mars, so you plan a whole sol at once (up to ${MAXCMD} moves).</p>`;
    return;}
  s.innerHTML=`<h3>${Mi.e} ${esc(Mi.t)}</h3>${roverTable()}`;
}

/* ---------- menu + team ---------- */
function menu(){
  cur=null;
  const next=M.findIndex((_,i)=>!P.stars[i]);
  const t=P.team;
  $("stage").innerHTML=`<h2>Mission Control</h2>
${t?`<p>Team <b>${esc(t.name)}</b>${t.members.length?": "+t.members.map(esc).join(", "):""} <button type="button" class="g" id="eteam">Edit team</button></p>`:""}
<p>NASA has five landing sites ready. Each one has a budget and science goals. Design your rover, land it without crashing, then drive it to the targets.</p>
<div class="chaps" id="chaps">${M.map((m,i)=>`<button type="button" data-m="${i}" class="${i===next?"next":""}"><span class="e">${m.e}</span><b>${i+1}. ${esc(m.t)}</b><small>${esc(m.sub)}</small><small>Budget $${m.budget}M · ${m.sols} sols</small><span class="stars" aria-label="${P.stars[i]||0} of 3 stars">${ST_(P.stars[i]||0)}</span></button>`).join("")}</div>`;
  $("chaps").onclick=e=>{const b=e.target.closest("[data-m]");if(b)start(+b.dataset.m);};
  if($("eteam"))$("eteam").onclick=()=>teamUI();
  side();
}
function teamUI(then){
  const t=P.team||{name:"",members:[]};
  $("stage").innerHTML=`<h2>Name your team</h2><p>Your team runs a real mission control. Add up to four names. Each mission, the roles rotate so everyone gets a turn.</p>
<div class="team"><label>Team name<input type="text" id="tn" maxlength="30" value="${esc(t.name)}" placeholder="Red Rovers"></label>
${[0,1,2,3].map(i=>`<label>Member ${i+1} (optional)<input type="text" id="tm${i}" maxlength="24" value="${esc(t.members[i]||"")}"></label>`).join("")}</div>
<div class="row end"><button type="button" class="g" id="tskip">Play solo</button><button type="button" id="tgo">Save team →</button></div>`;
  const done=solo=>{const name=solo?"Solo explorer":($("tn").value.trim()||"Team Mars");
    P.team={name,members:solo?[]:[0,1,2,3].map(i=>$("tm"+i).value.trim()).filter(Boolean)};saveP();then?then():menu();};
  $("tgo").onclick=()=>done(false);$("tskip").onclick=()=>done(true);$("tn").focus();
}
const ROLES=["Engineer","Budget boss","Navigator","Scientist"];
function rolesHTML(m){
  const mem=P.team&&P.team.members;if(!mem||mem.length<2)return "";
  return `<h3>Roles this mission</h3><div class="roles">${ROLES.map((r,i)=>`<span>${r}: <b>${esc(mem[(i+m)%mem.length])}</b></span>`).join("")}</div>`;
}

/* ---------- mission ---------- */
function start(m){
  if(!P.team)return teamUI(()=>start(m));
  cur={m,phase:"briefing",d:defaultDesign(),spent:0,launches:0,firstSafe:null,qn:0,qc:0,first:{},preDone:false,postDone:false};
  const Mi=M[m];
  $("stage").innerHTML=hud()+`<h2>${Mi.e} Mission ${m+1}: ${esc(Mi.t)}</h2><p>${esc(Mi.brief)}</p>
<div class="fb"><b>Budget:</b> $${Mi.budget} million for the rover and landing system · <b>Time:</b> ${Mi.sols} sols (Mars days) to drive${Mi.storm.length?` · <b>Dust storm:</b> sol ${Mi.storm.join(" and ")}`:""}</div>
${rolesHTML(m)}<div class="row end"><button type="button" class="g" id="back">← Missions</button><button type="button" id="go">Design the rover →</button></div>`;
  $("back").onclick=menu;$("go").onclick=design;$("go").focus();side();
}
function design(){
  cur.phase="design";
  const c=calc(cur.d),Mi=M[cur.m],left=Mi.budget-cur.spent;
  const cat=k=>{const C=PARTS[k],crane=k==="rockets"&&cur.d.land==="crane";
    return `<div class="cat"><h3>${esc(C.t)}${C.multi?` <span class="k">(${cur.d.inst.length} of ${c.slots} slots)</span>`:""}</h3><p class="k">${crane?"The sky crane has its own rockets built in.":esc(C.k)}</p><div class="opts2">${C.o.map(o=>{
      const on=C.multi?cur.d.inst.includes(o.id):cur.d[k]===o.id;
      return `<button type="button" data-k="${k}" data-v="${o.id}" aria-pressed="${on}"${crane?" disabled":""}><b>${C.multi?o.ic+" ":""}${esc(o.n)}</b><span class="nums">${o.kg} kg · $${o.c}M</span><small>${esc(o.d)}</small></button>`;}).join("")}</div></div>`;};
  $("stage").innerHTML=hud()+`<h2>Design your rover</h2><p>Stay under <b>$${left} million</b>, carry the instruments your goals need, and pick a landing system that keeps your rover in one piece.</p>
${CATS.map(cat).join("")}<div id="dfb"></div>
<div class="row end"><button type="button" class="g" id="back">← Briefing</button><button type="button" class="g" id="test">🖥️ Computer test ($${TEST_COST}M)</button><button type="button" id="launch">🚀 Launch</button></div>`;
  $("stage").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.k,v=b.dataset.v;
    if(k==="inst"){const a=cur.d.inst;if(a.includes(v))a.splice(a.indexOf(v),1);else{if(a.length>=calc(cur.d).slots){$("dfb").innerHTML=`<div class="fb no">Your body has only ${calc(cur.d).slots} slots. Remove an instrument or pick a bigger body.</div>`;say("No free slots.");return;}a.push(v);}}
    else{cur.d[k]=v;if(k==="chassis"){const sl=opt("chassis",v).slots;if(cur.d.inst.length>sl)cur.d.inst.length=sl;}}
    const y=scrollY;design();scrollTo(0,y);const nb=$("stage").querySelector(`[data-k="${k}"][data-v="${v}"]`);if(nb)nb.focus({preventScroll:true});});
  $("back").onclick=()=>start(cur.m);
  $("test").onclick=testRun;$("launch").onclick=tryLaunch;side();
}
function problems(){
  const c=calc(cur.d),Mi=M[cur.m],left=Mi.budget-cur.spent,p=[];
  if(c.cost>left)p.push(`It costs $${c.cost}M, but you have only $${left}M. Pick cheaper parts.`);
  if(c.entry>LAUNCH_MAX)p.push(`The lander is ${fmt(c.entry)} kg. The rocket can carry only ${fmt(LAUNCH_MAX)} kg.`);
  return p;
}
function testRun(){
  const Mi=M[cur.m];
  if(Mi.budget-cur.spent-TEST_COST<0){$("dfb").innerHTML=`<div class="fb no">No money left for tests.</div>`;return;}
  cur.spent+=TEST_COST;const c=calc(cur.d);
  design();
  $("dfb").innerHTML=`<div class="fb ${c.safe?"ok":"no"}"><b>Computer test ($${TEST_COST}M spent):</b> parachute ${r1(c.vChute)} m/s, rockets slow it by ${r1(c.dv)} m/s, touchdown ${c.vTxt} m/s with ${c.keTxt} kJ of kinetic energy. The ${esc(c.ld.n.toLowerCase())} can take ${c.lim} kJ. <b class="${c.safe?"okt":"not"}">${c.safe?"Predicted: safe landing.":"Predicted: crash."}</b></div>`;
  say(c.safe?"Test predicts a safe landing.":"Test predicts a crash.");$("test").focus();
}
function tryLaunch(){
  const p=problems();
  if(p.length){$("dfb").innerHTML=`<div class="fb no"><b class="not">Can't launch yet.</b> ${p.map(esc).join(" ")}</div>`;say("Can't launch yet. "+p.join(" "));return;}
  const miss=[...new Set(Object.values(M[cur.m].tg).map(t=>t.need))].filter(g=>!cur.d.inst.includes(g));
  if(miss.length&&!cur.warned){cur.warned=true;$("dfb").innerHTML=`<div class="fb no">⚠ Your rover has no ${miss.map(g=>INST[g].n.toLowerCase()).join(" or ")}, so it can't study every target. Press Launch again to go anyway.</div>`;say("Warning: missing instruments. Press Launch again to go anyway.");return;}
  cur.warned=false;
  if(!cur.preDone){cur.preDone=true;return preQ(0);}
  land();
}
function preQ(i){
  cur.phase="Mission Control check";const Mi=M[cur.m],c=calc(cur.d);
  if(i>=Mi.pre.length)return land();
  qUI(QB[Mi.pre[i]](c),"pre"+i,()=>preQ(i+1),`<h2>Mission Control check ${i+1} of ${Mi.pre.length}</h2><p class="k">Before launch, Mission Control checks that your team understands the forces on the lander.</p>`);
}

/* ---------- landing ---------- */
/* Graphics: Fancy art for the landing view. Only changes how it looks. */
const mrFancy=()=>!!(window.WLGfx&&WLGfx.q.fancy);
function mrRnd(n){let s=n*7919+11;return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function mrLandArt(){const r=mrRnd(4);let g=`<defs><linearGradient id="mrGnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8603a"/><stop offset="1" stop-color="#6e2f18"/></linearGradient><radialGradient id="mrSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e9f2ff" stop-opacity=".9"/><stop offset=".4" stop-color="#bcd3f0" stop-opacity=".35"/><stop offset="1" stop-color="#bcd3f0" stop-opacity="0"/></radialGradient><linearGradient id="mrHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0b98a" stop-opacity="0"/><stop offset="1" stop-color="#f0b98a" stop-opacity=".55"/></linearGradient></defs>`;
  for(let i=0;i<34;i++)g+=`<circle cx="${(r()*170).toFixed(1)}" cy="${(r()*110).toFixed(1)}" r="${(.3+r()*.8).toFixed(2)}" fill="#fff" opacity="${(.25+r()*.6*(1-i/40)).toFixed(2)}"/>`;
  g+=`<circle cx="132" cy="58" r="16" fill="url(#mrSun)"/><circle cx="132" cy="58" r="3.2" fill="#f4f8ff"/>`;
  g+=`<path d="M0 236 L18 236 L24 226 L48 226 L54 238 L92 240 L100 230 L118 230 L124 242 L170 240 V268 H0Z" fill="#8a4a32" opacity=".55"/>`;
  g+=`<path d="M0 250 Q30 242 60 248 T120 246 T170 244 V270 H0Z" fill="#a4553a" opacity=".8"/><rect y="200" width="170" height="70" fill="url(#mrHaze)"/>`;
  return g;}
function mrGndArt(){const r=mrRnd(9);let g=`<ellipse cx="120" cy="276" rx="18" ry="4" fill="#5a2412" opacity=".6"/><ellipse cx="120" cy="275" rx="18" ry="4" fill="none" stroke="#d58a5c" stroke-width="1" opacity=".6"/>`;
  for(let i=0;i<16;i++){const x=r()*170,y=272+r()*26,w=1+r()*3;g+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(w*1.4).toFixed(1)}" ry="${w.toFixed(1)}" fill="#4e1f0f" opacity=".7"/><ellipse cx="${(x-w*.3).toFixed(1)}" cy="${(y-w*.35).toFixed(1)}" rx="${(w*.6).toFixed(1)}" ry="${(w*.3).toFixed(1)}" fill="#f0a878" opacity=".45"/>`;}
  return g;}
function landerSVG(){
  return `<svg viewBox="0 0 170 300" role="img" aria-label="The lander descending to Mars"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b1d14"/><stop offset=".55" stop-color="#b7714a"/><stop offset="1" stop-color="#e3a979"/></linearGradient></defs>
<rect width="170" height="300" fill="url(#sky)"/>${mrFancy()?mrLandArt():""}<path d="M0 268 Q40 258 85 266 T170 262 V300 H0Z" fill="${mrFancy()?"url(#mrGnd)":"#9c4a2a"}"/>${mrFancy()?mrGndArt():""}<circle cx="30" cy="282" r="4" fill="#6e2f18"/><circle cx="130" cy="285" r="5" fill="#6e2f18"/>
<g id="lander" style="transform:translateY(-40px)"><g id="lchute" opacity="0"><path d="M55 20 Q85 -6 115 20 Z" fill="#f4f1ea" stroke="#c9452a" stroke-width="2"/><path d="M58 20 L80 52 M112 20 L90 52 M85 14 L85 52" stroke="#eee" stroke-width="1"/></g>
<g id="lshield"><path d="M66 64 L104 64 L94 52 L76 52Z" fill="#ddd"/><ellipse cx="85" cy="66" rx="22" ry="6" fill="#7a4a2a"/></g>
<g id="lbody"><rect x="72" y="52" width="26" height="14" rx="3" fill="#e9e9ef" stroke="#333"/><circle cx="76" cy="69" r="3" fill="#333"/><circle cx="85" cy="69" r="3" fill="#333"/><circle cx="94" cy="69" r="3" fill="#333"/><rect x="82" y="44" width="3" height="9" fill="#333"/><rect x="79" y="40" width="9" height="5" rx="1" fill="#333"/></g>
<g id="lflame" opacity="0"><path d="M70 74 L66 92 L74 78Z M100 74 L104 92 L96 78Z" fill="#ffb02e"/></g></g>
<g id="lres"></g></svg>`;
}
async function land(){
  cur.phase="landing";cur.launches++;
  const c=calc(cur.d),Mi=M[cur.m],first=cur.firstSafe===null;
  const sys=c.ld.n,rkLine=c.rk.F?`${c.crane?"Sky crane rockets":c.rk.n}: slow the lander by ${r1(c.dv)} m/s.`:"No rockets fire.";
  $("stage").innerHTML=hud()+`<h2>🚀 Launch ${cur.launches}: landing at ${esc(Mi.t)}</h2><p class="k">Seven months later... Entry, descent and landing take about 7 minutes. The signal takes ${Mi.delay} minutes to reach Earth, so the lander must do it all by itself.</p>
<div class="edl"><ol class="tel" id="tel">
<li><b>1. Entry:</b> the heat shield glows as Mars's air slows the capsule from about 20,000 km/h to about 1,500 km/h.</li>
<li><b>2. Parachute:</b> the lander (${fmt(c.entry)} kg) falls at <b>${r1(c.vChute)} m/s</b> once the air's push balances its weight.<div class="math">Heavier landers fall faster. A giant parachute catches more air.</div></li>
<li><b>3. Braking:</b> ${rkLine}${c.rk.F?`<div class="math">Speed change = (push ÷ mass − Mars gravity) × time = (${fmt(c.rk.F)} N ÷ ${fmt(c.mAfter)} kg − 3.7) × ${c.rk.t} s ≈ ${r1(c.dv)} m/s${c.acc<=0?" (too heavy: the push can't even hold it up)":""}</div>`:""}</li>
<li><b>4. Touchdown:</b> ${esc(sys)} at <b>${c.vTxt} m/s</b>.<div class="math">Kinetic energy = ½ × mass × speed² = ½ × ${fmt(c.mTd)} kg × ${c.vTxt}² ≈ <b>${c.keTxt} kJ</b>. The ${esc(sys.toLowerCase())} can absorb ${c.lim} kJ.</div>
<div class="kebar" aria-hidden="true"><i class="${c.safe?"":"bad"}" style="width:${Math.min(100,50*c.ke/c.lim)}%"></i><s style="left:50%"></s></div><div class="math">Black line = the most energy the ${esc(sys.toLowerCase())} can take.</div></li>
<li id="lr"><b>5. Result:</b> waiting for signal...</li></ol>${landerSVG()}</div><div id="lafter"></div>`;
  side();
  const li=[...$("tel").children],L=$("lander");
  const stepTo=(i,y)=>{li[i].classList.add("on");L.style.transform=`translateY(${y}px)`;};
  stepTo(0,20);await sleep(900);
  $("lshield").setAttribute("opacity","0");$("lchute").setAttribute("opacity","1");stepTo(1,90);await sleep(1000);
  $("lchute").setAttribute("opacity","0");if(c.rk.F)$("lflame").setAttribute("opacity","1");stepTo(2,150);await sleep(1000);
  $("lflame").setAttribute("opacity","0");stepTo(3,c.safe?196:206);await sleep(900);
  li[4].classList.add("on");
  $("lres").innerHTML=c.safe?`<circle cx="140" cy="40" r="18" fill="#2e9d52"/><path d="M131 40l6 6 12-12" stroke="#fff" stroke-width="4" fill="none"/>`:`<circle cx="85" cy="262" r="26" fill="#c9452a" opacity=".55"/><circle cx="140" cy="40" r="18" fill="#c92a2a"/><path d="M133 33l14 14M147 33l-14 14" stroke="#fff" stroke-width="4"/>`;
  if(first)cur.firstSafe=c.safe;
  cur.landed=c.safe;
  $("lr").innerHTML=c.safe?`<b>5. Result:</b> <b class="okt" style="color:var(--ok)">Touchdown confirmed! The rover is safe on Mars.</b>`:`<b>5. Result:</b> <b style="color:var(--no)">Signal lost. The lander crashed.</b> ${esc(diagnose(c))}`;
  say(c.safe?"Touchdown confirmed. The rover is safe.":"The lander crashed. "+diagnose(c));
  $("lafter").innerHTML=`<div class="row end"><button type="button" id="cont">${cur.postDone?(c.safe?"Start driving →":"Redesign the rover →"):"Mission Control question →"}</button></div>`;
  $("cont").onclick=()=>{if(!cur.postDone){cur.postDone=true;cur.phase="landing analysis";return qUI(QB[Mi.post](c),"post",afterLanding,`<h2>Landing analysis</h2><p class="k">${c.safe?"Great landing.":"Engineers learn the most from a failed test."} Use your own landing numbers.</p>`);}afterLanding();};
  $("cont").focus();
}
function diagnose(c){
  if(c.acc<=0&&c.rk.F)return "The rockets weren't strong enough to hold up this much mass. Use bigger rockets or a lighter rover.";
  if(c.vTd>c.ld.floor+0.4){
    if(!c.rk.F)return `With no braking rockets it hit at ${c.vTxt} m/s. Add rockets to slow it down.`;
    return `The rockets couldn't slow ${fmt(c.mAfter)} kg enough. Try bigger rockets, a giant parachute, or a lighter rover.`;}
  if(c.ld.id==="airbags")return `Airbags can't absorb ${c.keTxt} kJ. This rover is too heavy for airbags. Make it lighter or use landing legs or a sky crane.`;
  return `The ${c.ld.n.toLowerCase()} can't absorb ${c.keTxt} kJ. Land slower or lighter.`;
}
function afterLanding(){
  if(cur.landed)return driveStart();
  cur.phase="design";
  design();
  $("dfb").innerHTML=`<div class="fb no"><b>Redesign time.</b> ${esc(diagnose(calc(cur.d)))} NASA funds a new rover with the same budget${cur.spent?` (minus the $${cur.spent}M you spent on tests)`:""}.</div>`;
}

/* ---------- driving ---------- */
const DIRS={u:[0,-1,"↑","north"],d:[0,1,"↓","south"],l:[-1,0,"←","west"],r:[1,0,"→","east"]};
function findCh(map,ch){for(let y=0;y<map.length;y++){const x=map[y].indexOf(ch);if(x>=0)return [x,y];}return null;}
const cellAt=(x,y)=>{const mp=M[cur.m].map;return y<0||y>=mp.length||x<0||x>=mp[0].length?null:mp[y][x];};
function hillCost(c){return (c.wh.id==="big"?2:3)+(c.rover>300?1:0);}
/* cost to enter a cell: number, or {stop:"stuck"|"block"|"cliff"|"edge"} */
function moveCost(ch,c){
  if(ch===null)return {stop:"edge"};
  if(ch==="x")return {stop:"cliff"};
  if(ch==="s")return c.wh.id==="small"?{stop:"stuck"}:2;
  if(ch==="r")return c.wh.id==="small"?{stop:"block"}:2;
  if(ch==="h")return hillCost(c);
  if(ch==="i")return 2;
  return 1;
}
function solPower(sol){
  const Mi=M[cur.m],c=calc(cur.d);
  if(c.pw.nuc)return c.pw.pw;
  const storm=Mi.storm.includes(sol);
  return Math.max(0,Math.round(c.pw.pw*Mi.sun*(storm?0.4:1))-Mi.cold);
}
function powerNote(){
  const Mi=M[cur.m],c=calc(cur.d);
  if(c.pw.nuc)return `+${c.pw.pw} power every sol, storm or not.`;
  return `+${solPower(1)} power on a clear sol${Mi.storm.length?`, +${solPower(Mi.storm[0])} during the dust storm (sol ${Mi.storm.join(" and ")})`:""}${Mi.cold?` (after ${Mi.cold} for heaters)`:""}.`;
}
function driveStart(){
  const Mi=M[cur.m],c=calc(cur.d);
  cur.phase="drive";cur.pos=findCh(Mi.map,c.crane?"L":"E");cur.en=BAT;cur.sol=1;cur.q=[];cur.done={};cur.log=[`Sol 1: ${c.crane?"The sky crane set the rover down right on target.":"The rover landed in the wide landing zone and rolled off the "+(c.ld.id==="airbags"?"deflated airbags.":"lander.")}`];cur.busy=false;
  drive();
}
function ghost(){
  const c=calc(cur.d);let [x,y]=cur.pos,e=0;const g={};let bad=false;
  cur.q.forEach((k,i)=>{if(bad)return;const [dx,dy]=DIRS[k];const nx=x+dx,ny=y+dy,mc=moveCost(cellAt(nx,ny),c);
    if(typeof mc!=="number"){bad=true;if(cellAt(nx,ny)!==null)g[nx+","+ny]={n:i+1,bad:1};return;}e+=mc;x=nx;y=ny;g[x+","+y]={n:DIRS[k][2]};});
  return {g,e,bad};
}
function roverIcon(){return `<svg class="rv" viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="15" width="26" height="11" rx="3" fill="#f2f2f6" stroke="#222" stroke-width="2"/><rect x="18" y="5" width="3" height="11" fill="#222"/><rect x="14" y="3" width="11" height="5" rx="1.5" fill="#222"/><circle cx="11" cy="30" r="4.5" fill="#222"/><circle cx="20" cy="30" r="4.5" fill="#222"/><circle cx="29" cy="30" r="4.5" fill="#222"/><rect x="5" y="12" width="30" height="3" fill="#2f6fde"/></svg>`;}
function mapHTML(){
  const Mi=M[cur.m],gh=ghost().g;
  let h=`<div class="map" role="img" aria-label="${esc(mapLabel())}">`;
  Mi.map.forEach((row,y)=>[...row].forEach((ch,x)=>{
    const isT=/[1-3]/.test(ch),t=TER[ch]||TER["."],k=x+","+y,here=cur.pos[0]===x&&cur.pos[1]===y;
    h+=`<div class="cell t-${t[0]}" title="${esc(isT?"Target "+ch+": "+Mi.tg[ch].n:t[1])}">${isT?`<span class="tg${cur.done[ch]?" done":""}">${cur.done[ch]?"✓":ch}</span>`:""}${gh[k]&&!here?`<span class="gh${gh[k].bad?" bad":""}">${gh[k].bad?"✗":gh[k].n}</span>`:""}${here?roverIcon():""}</div>`;}));
  return h+`</div>`;
}
function mapLabel(){
  const Mi=M[cur.m],[x,y]=cur.pos,c=calc(cur.d);
  const near=Object.keys(DIRS).map(k=>{const [dx,dy,,nm]=DIRS[k];const ch=cellAt(x+dx,y+dy);if(ch===null)return `${nm}: edge of map`;
    const t=/[1-3]/.test(ch)?`target ${ch}`:(TER[ch]||TER["."])[1].toLowerCase();return `${nm}: ${t}`;}).join("; ");
  const tg=Object.keys(Mi.tg).filter(k=>!cur.done[k]).map(k=>{const p=findCh(Mi.map,k);return `target ${k} is ${Math.abs(p[0]-x)} ${p[0]>=x?"east":"west"} and ${Math.abs(p[1]-y)} ${p[1]>=y?"south":"north"}`;}).join("; ");
  return `Map of ${Mi.t}. Rover at column ${x+1}, row ${y+1}. Next to the rover, ${near}.${tg?" "+tg+".":""}`;
}
function atTarget(){const ch=cellAt(cur.pos[0],cur.pos[1]);return /[1-3]/.test(ch)&&!cur.done[ch]?ch:null;}
function drive(){
  const Mi=M[cur.m],c=calc(cur.d),over=cur.sol>Mi.sols,gst=ghost(),tgt=atTarget();
  cur.phase="drive";
  const queue=cur.q.length?cur.q.map(k=>`<span>${DIRS[k][2]}</span>`).join(""):`<span class="k" style="border:0;background:none;font-weight:400">Tap arrows to plan up to ${MAXCMD} moves.</span>`;
  $("stage").innerHTML=hud()+`<h2>Drive the rover</h2>
<div class="mapw">${mapHTML()}<div class="legend"><span><i class="t-p"></i>Flat</span><span><i class="t-s"></i>Sand</span><span><i class="t-r"></i>Rocks</span><span><i class="t-h"></i>Slope</span><span><i class="t-x"></i>Cliff</span>${Mi.map.join("").includes("i")?`<span><i class="t-i"></i>Ice</span>`:""}<span>① Target</span></div></div>
${tgt?studyHTML(tgt):""}
${over?`<div class="fb"><b>Your ${Mi.sols} sols are used up.</b> The mission team must wrap up.</div><div class="row end"><button type="button" id="fin">Mission report →</button></div>`:`
<div class="ctl"><div class="pad" role="group" aria-label="Plan moves"><span></span><button type="button" data-dir="u" aria-label="North (up)">↑</button><span></span><button type="button" data-dir="l" aria-label="West (left)">←</button><button type="button" class="g" id="undo" aria-label="Undo last move">↶</button><button type="button" data-dir="r" aria-label="East (right)">→</button><span></span><button type="button" data-dir="d" aria-label="South (down)">↓</button><span></span></div>
<div><p style="margin:0"><b>Sol ${cur.sol} plan</b> (${cur.q.length} of ${MAXCMD} moves${cur.q.length?`, about ${gst.e} power${gst.bad?", and it runs into trouble":""}`:""})</p><div class="queue" aria-live="polite">${queue}</div>
<div class="row"><button type="button" id="send"${cur.q.length?"":" disabled"}>📡 Send to Mars</button><button type="button" class="g" id="clr"${cur.q.length?"":" disabled"}>Clear</button><button type="button" class="g" id="wait">💤 Rest a sol and recharge</button></div></div></div>`}
<div class="log" aria-label="Mission log">${cur.log.slice(-6).reverse().map(t=>`<p>${esc(t)}</p>`).join("")}</div>
<div class="row end"><button type="button" class="g" id="endm">End mission</button></div>`;
  side();
  if(over){$("fin").onclick=endMission;}
  else{
    $("stage").querySelectorAll("[data-dir]").forEach(b=>b.onclick=()=>{if(cur.busy)return;if(cur.q.length>=MAXCMD){say(`Only ${MAXCMD} moves per sol.`);return;}cur.q.push(b.dataset.dir);drive();$("stage").querySelector(`[data-dir="${b.dataset.dir}"]`).focus();say(`Planned ${DIRS[b.dataset.dir][3]}. ${cur.q.length} moves.`);});
    $("undo").onclick=()=>{cur.q.pop();drive();$("undo").focus();};
    $("clr").onclick=()=>{cur.q=[];drive();};
    $("send").onclick=sendCmds;
    $("wait").onclick=()=>{cur.q=[];endSol("The team rested the rover for a sol to charge the battery.");drive();$("wait")?$("wait").focus():0;};
  }
  $("endm").onclick=endMission;
  if(tgt)wireStudy(tgt);
}
function endSol(msg){
  if(msg)cur.log.push(`Sol ${cur.sol}: ${msg}`);
  cur.sol++;
  const Mi=M[cur.m];
  if(cur.sol<=Mi.sols){const p=solPower(cur.sol),before=cur.en;cur.en=Math.min(BAT,cur.en+p);
    cur.log.push(`Sol ${cur.sol} begins: +${cur.en-before} power${Mi.storm.includes(cur.sol)&&!calc(cur.d).pw.nuc?" (dust storm blocks the Sun)":""}.`);}
}
async function sendCmds(){
  if(cur.busy||!cur.q.length)return;cur.busy=true;
  const c=calc(cur.d),Mi=M[cur.m],q=cur.q.slice();cur.q=[];let msg="",moved=0;
  cur.log.push(`Sol ${cur.sol}: commands sent. They reach Mars ${Mi.delay} minutes later.`);
  for(const k of q){
    const [dx,dy]=DIRS[k],nx=cur.pos[0]+dx,ny=cur.pos[1]+dy,ch=cellAt(nx,ny),mc=moveCost(ch,c);
    if(typeof mc!=="number"){
      if(mc.stop==="stuck"){cur.en=Math.max(0,cur.en-2);msg="Stuck in sand! Small wheels dig in. The rover backed out and stopped (−2 power).";}
      else if(mc.stop==="block")msg="Rocks ahead are too big for small wheels. The rover stopped.";
      else if(mc.stop==="cliff")msg="Hazard cameras saw a cliff. The rover stopped itself.";
      else msg="That would drive off the map. The rover stopped.";
      break;}
    if(mc>cur.en){msg=`Battery too low for the next move (needs ${mc}). The rover stopped.`;break;}
    cur.en-=mc;cur.pos=[nx,ny];moved++;
    $("stage").querySelector(".mapw").innerHTML=mapHTML();await sleep(260);
    if(/[1-3]/.test(ch)&&!cur.done[ch]){msg=`Arrived at target ${ch}: ${Mi.tg[ch].n}.`;break;}
  }
  if(!msg)msg=`Drove ${moved} move${moved===1?"":"s"}.`;else if(moved)msg=`Drove ${moved} move${moved===1?"":"s"}. `+msg;
  endSol(msg);cur.busy=false;say(msg);drive();
  const f=$("stage").querySelector("[data-use]")||$("send")||$("fin");if(f)f.focus();
}
function studyHTML(t){
  const T=M[cur.m].tg[t],c=calc(cur.d);
  return `<div class="fb ok" id="study"><h3 style="margin-top:0">🔬 Target ${t}: ${esc(T.n)}</h3><p>Which instrument should the scientist use?</p>
<div class="row">${c.ins.length?c.ins.map(i=>`<button type="button" class="g" data-use="${i.id}">${i.ic} ${esc(i.n)} (${i.e} power)</button>`).join(""):`<span>Your rover carries no instruments.</span>`}</div><div id="sfb"></div></div>`;
}
function wireStudy(t){
  const T=M[cur.m].tg[t];
  $("study").querySelectorAll("[data-use]").forEach(b=>b.onclick=()=>{
    const ins=INST[b.dataset.use];
    if(ins.e>cur.en){$("sfb").innerHTML=`<div class="fb no">Not enough power (needs ${ins.e}). Rest a sol to recharge.</div>`;say("Not enough power.");return;}
    cur.en-=ins.e;
    if(ins.id!==T.need){grade("use"+t,false,"");cur.log.push(`Sol ${cur.sol}: the ${ins.n.toLowerCase()} couldn't answer the question at target ${t}.`);drive();
      $("sfb").innerHTML=`<div class="fb no"><b class="not">That tool can't answer this question.</b> ${esc(hintFor(T.need))}${cur.d.inst.includes(T.need)?"":" Your rover doesn't carry the right tool, so this target will have to wait for a future mission."}</div>`;say("That tool can't answer this question.");return;}
    grade("use"+t,true,"");cur.phase="study";
    qUI(T.q,"tq"+t,()=>{cur.done[t]=true;cur.log.push(`Sol ${cur.sol}: studied target ${t}, ${T.n}.`);
      if(Object.keys(cur.done).length===Object.keys(M[cur.m].tg).length)return endMission();drive();},
      `<h2>${ins.ic} ${esc(T.n)}</h2><p class="k">Target ${t} · ${esc(ins.n)} data is in.</p>`);
  });
}
function hintFor(need){return {camera:"Photos are best for seeing shapes, layers and the landscape.",spectro:"To learn what a rock is made of, zap it with the laser.",drill:"To see inside a rock or collect a sample, you need to drill.",radar:"To see under the ground, use radar.",weather:"Temperature, air and dust are jobs for the weather station."}[need];}

/* ---------- mission report ---------- */
function endMission(){
  const Mi=M[cur.m],n=Object.keys(Mi.tg).length,dn=Object.keys(cur.done||{}).length,pct=cur.qn?Math.round(100*cur.qc/cur.qn):0;
  const s=(cur.firstSafe?1:0)+(cur.landed&&dn===n?1:0)+(cur.qn&&pct>=70?1:0);
  cur.phase="mission report";
  if(s>(P.stars[cur.m]||0))P.stars[cur.m]=s;saveP();
  GS.run(`${Mi.t}: ${cur.landed?"landed":"crashed"} (launch ${cur.launches}), science ${dn}/${n}, ${pct}% first try`);
  const c=calc(cur.d),nx=cur.m+1<M.length?cur.m+1:null;
  $("stage").innerHTML=hud()+`<h2>📋 Mission report: ${esc(Mi.t)}</h2><p class="big stars" aria-label="${s} of 3 stars">${ST_(s)}</p>
<ul><li>${cur.firstSafe?"⭐":"☆"} ${cur.firstSafe?"Landed safely on the first launch.":cur.landed?`Landed safely on launch ${cur.launches}. Testing and redesigning is real engineering!`:"The rover didn't make it down safely."}</li>
<li>${cur.landed&&dn===n?"⭐":"☆"} Studied ${dn} of ${n} science targets.</li>
<li>${cur.qn&&pct>=70?"⭐":"☆"} ${cur.qc} of ${cur.qn} questions right on the first try (${pct}%).</li></ul>
<p class="k">Rover: ${esc(c.ch.n)}, ${esc(c.wh.n.toLowerCase())}, ${esc(c.pw.n.toLowerCase().replace("(rtg)","(RTG)"))}, ${c.ins.length?c.ins.map(i=>i.n.toLowerCase()).join(", "):"no instruments"}; ${esc(c.chu.n.toLowerCase())}, ${c.crane?"sky crane":esc(c.rk.n.toLowerCase())+" and "+esc(c.ld.n.toLowerCase())}. Cost $${c.cost}M plus $${cur.spent}M of tests.</p>
<h3>Engineer's log</h3><label for="lg" class="k">What would your team change in the rover design next time, and why? Use your landing or driving numbers.</label>
<textarea id="lg" maxlength="600">${esc(P.logs[cur.m]||"")}</textarea>
<div class="row end"><button type="button" class="g" id="slog">Save log</button><button type="button" class="g" id="again">Fly this mission again</button><button type="button" class="g" id="mm">Missions</button>${nx!==null?`<button type="button" id="nx">Next: ${esc(M[nx].t)} →</button>`:""}</div><div id="lfb"></div>`;
  const keep=()=>{const v=$("lg").value.trim();if(v){P.logs[cur.m]=v;saveP();}return v;};
  $("slog").onclick=()=>{const v=keep();$("lfb").innerHTML=v?`<div class="fb ok">Log saved${GS.student()?" for Mr. Walker":""}.</div>`:`<div class="fb no">Write a sentence or two first.</div>`;if(v)GS.run(`${Mi.t}: engineer's log written`);};
  const m=cur.m;$("again").onclick=()=>{keep();start(m);};$("mm").onclick=()=>{keep();menu();};if(nx!==null)$("nx").onclick=()=>{keep();start(nx);};
  side();say(`Mission report. ${s} of 3 stars.`);
}

menu();

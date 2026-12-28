/* Rocket Launch Lab game. Data in data.js, physics in sim.js, design rules in rules.js. */
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const say=t=>{$("say").textContent="";setTimeout(()=>{$("say").textContent=t;},30);};
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const ST_=s=>"★".repeat(s)+"☆".repeat(3-s);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const fmtN=F=>{F=Math.abs(F);if(F>=1e5)return Math.round(F/1000).toLocaleString()+" kN";if(F>=100)return Math.round(F).toLocaleString()+" N";if(F>=10)return F.toFixed(1)+" N";if(F>=1)return F.toFixed(2)+" N";return F.toFixed(2)+" N";};
const fmtKg=m=>m>=1000?(m/1000).toFixed(1).replace(/\.0$/,"")+" t":m>=1?m.toFixed(2)+" kg":Math.round(m*1000)+" g";
const fmtH=(h,sp)=>sp?(h/1000).toFixed(h<10000?1:0)+" km":(h<10?h.toFixed(1):Math.round(h))+" m";
const fmtV=v=>Math.abs(v)<10?Math.abs(v).toFixed(1)+" m/s":Math.round(Math.abs(v)).toLocaleString()+" m/s";

let P={stars:{},logs:{}};try{P=Object.assign(P,JSON.parse(localStorage.getItem("rocketLab1"))||{});}catch(e){}
function saveP(){try{localStorage.setItem("rocketLab1",JSON.stringify(P));}catch(e){}}
let cur=null,anim=null;
const GS=MWGame({name:"Rocket Launch Lab",key:"rocket",area:"sci",site:"Science Lab",
  where:()=>cur?`${MISSIONS[cur.m].t}, ${cur.phase}`:"Mission menu",
  notes:()=>Object.keys(P.logs).map(k=>`Engineer's log, ${MISSIONS[k].t}: ${P.logs[k]}`).join("\n")});
GS.box($("save"));
const totalStars=()=>Object.values(P.stars).reduce((a,b)=>a+b,0);
const cats=m=>MISSIONS[m].kind==="dock"?null:DESIGN[MISSIONS[m].cats];
const optOf=(m,k,id)=>cats(m).find(c=>c.k===k).o.find(o=>o.id===id);
function stopAnim(){if(anim){cancelAnimationFrame(anim);anim=null;}}

/* ---------- grading ---------- */
function grade(tag,ok,std){if(cur.first[tag]!==undefined)return;cur.first[tag]=ok;GS.answer(std||"",ok);cur.qn++;if(ok)cur.qc++;}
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
  const f=$("opts").querySelector("button");if(f&&cur.focusQ)f.focus();cur.focusQ=true;
}
function askAll(list,pre,then){let i=0;const nx=()=>{if(i>=list.length)return then();const q=list[i],tag=pre+i;i++;
  qUI(q,tag,nx,`<h2>📡 Mission Control question</h2><p class="k">Question ${i} of ${list.length}</p>`);};nx();}

/* ---------- HUD + side panel ---------- */
function hud(){
  if(!cur)return "";const M=MISSIONS[cur.m];
  let h=`<div class="hud"><span class="pill">${M.e} ${esc(M.t)}</span>`;
  if(M.kind==="dock")h+=`<span class="pill">🧪 Tries: ${cur.log.length}</span>`;
  else h+=`<span class="pill">🚀 Launches: ${cur.log.length}</span>`;
  if(M.kind==="engine"){const b=rlBuild(cur.m,cur.d);h+=`<span class="pill${b.cost>M.budget?" warn":""}">💰 $${b.cost}M of $${M.budget}M</span>`;}
  if(cur.won)h+=`<span class="pill good">✅ Goal met</span>`;
  return h+`</div>`;
}
function goalList(results){
  const M=MISSIONS[cur.m];let last=results||(cur.log.length?cur.log[cur.log.length-1].goals:null);
  if(!results&&M.kind==="dock"&&cur.log.length){const lp=[...cur.log].reverse().find(L=>L.part==="push"),ld=[...cur.log].reverse().find(L=>L.part==="dock");
    last=[].concat(cur.pushOk?[{k:"push",ok:true},{k:"tether",ok:true}]:lp?lp.goals:[],cur.dockOk?[{k:"dock",ok:true}]:ld?ld.goals:[]);}
  return `<ul class="goals">${M.goals.map((g,i)=>{const r=last&&last.find(x=>x.k===g.k);const st=r?(r.ok?"ok":"no"):"";
    return `<li class="${st}">${r?(r.ok?"✅ ":"❌ "):"🎯 "}${esc(g.n)}</li>`;}).join("")}</ul>`;
}
function numbers(){
  const M=MISSIONS[cur.m];
  if(M.kind==="dock")return `<table><tr><td>Astronaut with suit</td><td>${DOCK.astro} kg</td></tr><tr><td>Cargo bag</td><td>${DOCK.bag} kg</td></tr><tr><td>Capsule</td><td>${DOCK.cap.toLocaleString()} kg</td></tr><tr><td>Space station</td><td>${DOCK.station.toLocaleString()} kg</td></tr><tr><td>Docking port limit</td><td>${DOCK.limit.toLocaleString()} N</td></tr></table>`;
  const b=rlBuild(cur.m,cur.d),W=b.mass*9.8,ratio=b.thrust/W,sp=M.kind==="engine";
  return `<table><tr><td>Mass at liftoff</td><td>${fmtKg(b.mass)}</td></tr><tr><td>Weight (mass × 9.8)</td><td>${fmtN(W)}</td></tr>
<tr><td>Thrust at liftoff</td><td>${fmtN(b.thrust)}</td></tr><tr><td>Thrust ÷ weight</td><td style="color:${ratio>1?"var(--ok)":"var(--no)"}">${ratio<10?ratio.toFixed(2):Math.round(ratio)}</td></tr>
${sp?`<tr><td>Cost</td><td>$${b.cost}M of $${M.budget}M</td></tr>`:""}</table>
<p class="k">${ratio>1?"Thrust is bigger than weight, so the net force at liftoff points up.":"Thrust is not bigger than weight. This rocket can't lift off."}</p>`;
}
function side(){
  const s=$("side");
  if(!cur){
    s.innerHTML=`<h3>How a mission works</h3><ul><li><b>Read</b> the goal and answer Mission Control.</li><li><b>Design</b> your rocket. The numbers update as you pick.</li><li><b>Launch</b> and watch the forces: thrust, weight and drag.</li><li><b>Redesign</b> and launch again until you meet the goal.</li></ul>
<p>⭐ Meet the mission goal<br>⭐ Run a fair test (change just one thing between two launches) or win on launch 1<br>⭐ Get 70% of questions right the first time</p>
<p class="k">Stars earned: <b>${totalStars()} of ${MISSIONS.length*3}</b></p>
<details><summary>Newton's third law</summary><p>When one object pushes on another, the second object pushes back just as hard in the opposite direction. A rocket pushes gas (or water) out the back, and the gas pushes the rocket forward.</p></details>
<details><summary>For teachers</summary><p><b>8.PS2.1:</b> action-reaction pairs in every launch (rocket and exhaust), stage separation, an egg landing with padding, and a docking mission where students design a bumper for two colliding objects. <b>8.PS2.2:</b> net force, thrust vs weight, same force on more mass, balanced forces under a parachute, mass dropping as fuel burns. <b>5.PS2.1:</b> gravity pulls down the whole flight. <b>7.PS3.1:</b> landing speed and kinetic energy.</p><p>The flight log rewards fair tests (one change at a time). Scores save to your results sheet when students are signed in, and the engineer's log goes in the written column.</p></details>`;
    return;}
  const M=MISSIONS[cur.m];
  s.innerHTML=`<h3>${M.e} ${esc(M.t)}</h3><h3>Goals</h3>${goalList()}<h3>${M.kind==="dock"?"The masses":"Rocket numbers"}</h3>${numbers()}
<details${cur.log.length?"":" open"}><summary>Fair test tip</summary><p>Change just <b>one</b> thing between launches. Then you know that one change caused the difference.</p></details>
<details><summary>The three forces</summary><ul><li><b>Thrust</b>: the exhaust pushing back on the rocket (third law).</li><li><b>Weight</b>: gravity pulling down, mass × 9.8.</li><li><b>Drag</b>: air pushing against the motion.</li></ul></details>`;
}

/* ---------- menu ---------- */
function menu(){
  stopAnim();cur=null;
  const next=MISSIONS.findIndex((_,i)=>!P.stars[i]);
  $("stage").innerHTML=`<h2>Launch Control</h2>
<p>Six missions, from a soda-bottle water rocket to docking with a space station. Every one runs on the same idea: <b>push something one way, and it pushes you the other way.</b></p>
<div class="chaps" id="chaps">${MISSIONS.map((m,i)=>`<button type="button" data-m="${i}" class="${i===next?"next":""}"><span class="e">${m.e}</span><b>${i+1}. ${esc(m.t)}</b><small>${esc(m.sub)}</small><span class="stars" aria-label="${P.stars[i]||0} of 3 stars">${ST_(P.stars[i]||0)}</span></button>`).join("")}</div>`;
  $("chaps").onclick=e=>{const b=e.target.closest("[data-m]");if(b)start(+b.dataset.m);};
  side();
}
function start(m){
  stopAnim();const M=MISSIONS[m];
  cur={m,phase:"briefing",d:M.kind==="dock"?{force:"200",time:"0.4",speed:"0.3",ring:"metal"}:Object.assign({},M.start),log:[],first:{},qn:0,qc:0,won:false,fair:false,part:"push",pushOk:false,dockOk:false,focusQ:false};
  $("stage").innerHTML=hud()+`<h2>${M.e} ${esc(M.t)}</h2><p>${esc(M.brief)}</p><h3>Mission goals</h3>${goalList([])}
<div class="row end"><button type="button" class="g" id="mm">Missions</button><button type="button" id="go">Start →</button></div>`;
  $("mm").onclick=menu;$("go").onclick=()=>{cur.phase="questions";askAll(M.pre,"pre",()=>M.kind==="dock"?dockDesign():design());};
  side();$("go").focus();say(M.t+". "+M.brief);
}

/* ---------- rocket drawings ---------- */
function rocketG(m,d,o){
  /* returns SVG for a rocket centered at 0,0 (nose up), about 60 units tall. o: {flame, chute, stageDropped} */
  o=o||{};const M=MISSIONS[m];let g="";
  const flame=(y,w,len)=>o.flame?`<path d="M${-w} ${y} Q0 ${y+len*1.6} ${w} ${y} Z" fill="#ffb020"/><path d="M${-w*0.5} ${y} Q0 ${y+len} ${w*0.5} ${y} Z" fill="#fff3a8"/>`:"";
  const chute=y=>o.chute?`<path d="M-18 ${y-14} Q0 ${y-40} 18 ${y-14} Z" fill="#e8701a" stroke="#7a3300" stroke-width="1"/><path d="M-18 ${y-14} L0 ${y} L18 ${y-14} M-6 ${y-16} L0 ${y} M6 ${y-16} L0 ${y}" stroke="#555" stroke-width=".8" fill="none"/>`:"";
  if(M.kind==="water"){
    const w=+d.water/2;const top=-22,bot=26,lvl=bot-(bot-top)*w;
    const nose=d.nose==="round"?`<path d="M-9 ${top} Q-9 ${top-14} 0 ${top-15} Q9 ${top-14} 9 ${top} Z" fill="#e8701a"/>`:d.nose==="pointed"?`<path d="M-9 ${top} L0 ${top-20} L9 ${top} Z" fill="#e8701a"/>`:"";
    const fins=d.fins==="small"?`<path d="M-9 14 L-16 28 L-9 26 Z M9 14 L16 28 L9 26 Z" fill="#8a5a2b"/>`:d.fins==="big"?`<path d="M-9 8 L-21 30 L-9 27 Z M9 8 L21 30 L9 27 Z M-2 12 L0 32 L2 12 Z" fill="#2f6fde"/>`:"";
    g+=chute(top-15)+flame(bot+4,4,10)+fins+`<rect x="-9" y="${top}" width="18" height="${bot-top}" rx="7" fill="#d9f1ff" stroke="#5a8db5" stroke-width="1.5"/>`+
      `<clipPath id="wc${o.id||""}"><rect x="-9" y="${top}" width="18" height="${bot-top}" rx="7"/></clipPath><rect x="-9" y="${o.flame?bot-(bot-top)*w*0.5:lvl}" width="18" height="40" fill="#2f8fde" opacity=".55" clip-path="url(#wc${o.id||""})"/>`+
      `<rect x="-3" y="${bot}" width="6" height="4" fill="#5a8db5"/>`+nose;
    return g;
  }
  if(M.kind==="engine"){
    const n=+d.eng,top=-38,bot=38;
    const nose=d.nose==="fairing"?`<path d="M-7 ${top} L0 ${top-20} L7 ${top} Z" fill="#e6e9f2" stroke="#556" stroke-width="1"/><path d="M0 ${top-20} V${top-28}" stroke="#556" stroke-width="1.5"/>`:`<path d="M-7 ${top} L-4 ${top-10} L4 ${top-10} L7 ${top} Z" fill="#c9ccd8" stroke="#556" stroke-width="1"/>`;
    const fins=d.steer==="fins"?`<path d="M-7 18 L-16 ${bot+2} L-7 ${bot} Z M7 18 L16 ${bot+2} L7 ${bot} Z" fill="#d0301f"/>`:"";
    let bells="";const bw=12/n;for(let i=0;i<n;i++){const x=-6+bw*(i+0.5);bells+=`<path d="M${x-bw*0.35} ${bot} L${x-bw*0.5} ${bot+5} L${x+bw*0.5} ${bot+5} L${x+bw*0.35} ${bot} Z" fill="#444"/>`+(o.flame?`<path d="M${x-bw*0.5} ${bot+5} Q${x} ${bot+24} ${x+bw*0.5} ${bot+5} Z" fill="#ffb020"/>`:"");}
    g+=fins+`<rect x="-7" y="${top}" width="14" height="${bot-top}" rx="2" fill="#f4f6fb" stroke="#556" stroke-width="1"/><rect x="-7" y="${top+18}" width="14" height="4" fill="#2f4fb8"/><text x="0" y="6" font-size="6" text-anchor="middle" fill="#2f4fb8" font-family="Lexend,sans-serif" transform="rotate(-90)">WALKER</text>`+bells+nose;
    return g;
  }
  /* model rockets */
  const body=d.body||"std",len=body==="short"?34:body==="long"?52:42;
  const egg=M.cats==="egg",two=M.cats==="stage"&&d.m2&&d.m2!=="none"&&!o.stageDropped;
  let top=-len/2-(egg?8:0),bot=len/2;
  const col=body==="long"?"#7a8496":body==="short"?"#f2b632":"#d0301f";
  const nose=d.nose==="round"?`<path d="M-5 ${top} Q-5 ${top-9} 0 ${top-10} Q5 ${top-9} 5 ${top} Z" fill="#fff" stroke="#556" stroke-width=".8"/>`:d.nose==="pointed"?`<path d="M-5 ${top} L0 ${top-16} L5 ${top} Z" fill="#fff" stroke="#556" stroke-width=".8"/>`:`<rect x="-5" y="${top-3}" width="10" height="3" fill="#fff" stroke="#556" stroke-width=".8"/>`;
  const fins=(y,f)=>f==="balsa"?`<path d="M-5 ${y-9} L-12 ${y+2} L-5 ${y} Z M5 ${y-9} L12 ${y+2} L5 ${y} Z M-1 ${y-6} L0 ${y+3} L1 ${y-6} Z" fill="#c9a06a"/>`:f==="plastic"?`<path d="M-5 ${y-14} L-16 ${y+3} L-5 ${y} Z M5 ${y-14} L16 ${y+3} L5 ${y} Z M-1.5 ${y-10} L0 ${y+5} L1.5 ${y-10} Z" fill="#2f6fde"/>`:"";
  let booster="";
  if(two){booster=`<rect x="-5" y="${bot}" width="10" height="18" fill="#2b2f3a"/>`+fins(bot+18,d.fins==="none"?"none":"balsa");}
  const fl=o.flame?flame(two?bot+18:bot,4,9):"";
  g+=chute(top-(d.nose==="pointed"?16:10))+fl+booster+fins(bot,d.fins)+`<rect x="-5" y="${top+(egg?8:0)}" width="10" height="${len}" fill="${col}" stroke="#556" stroke-width=".8"/>`;
  if(egg)g+=`<rect x="-5" y="${top}" width="10" height="9" fill="#d9f1ff" stroke="#556" stroke-width=".8"/><ellipse cx="0" cy="${top+4.5}" rx="2.6" ry="3.6" fill="#fff8e7" stroke="#c9a06a" stroke-width=".6"/>`;
  return g+nose;
}
function previewSVG(){
  const M=MISSIONS[cur.m],sp=M.kind==="engine";
  return `<svg viewBox="-40 -60 80 120" role="img" aria-label="Your rocket design"><rect x="-40" y="-60" width="80" height="120" fill="${sp?"#0d1640":"#bfe0fb"}"/><g transform="scale(${sp?0.95:1.15})">${rocketG(cur.m,cur.d,{id:"p"})}</g></svg>`;
}

/* ---------- design screen ---------- */
function design(){
  stopAnim();cur.phase="design";const M=MISSIONS[cur.m];
  $("stage").innerHTML=hud()+`<h2>Design your rocket</h2><p class="k">${esc(M.sub)}</p>
<div class="dz"><div id="cats">${cats(cur.m).map(c=>`<div class="cat"><h3>${esc(c.t)}</h3><p class="k">${esc(c.tip)}</p><div class="opts2" role="group" aria-label="${esc(c.t)}">${c.o.map(o=>`<button type="button" data-k="${c.k}" data-id="${esc(o.id)}" aria-pressed="${cur.d[c.k]===o.id}"><b>${esc(o.n)}</b><small>${esc(o.d)}</small></button>`).join("")}</div></div>`).join("")}</div>
<div class="prev"><div id="pv">${previewSVG()}</div><button type="button" id="launch" style="margin-top:8px;width:100%">🚀 Launch</button></div></div>
${logTable()}
<div class="row end"><button type="button" class="g" id="endm">End mission</button>${cur.won?`<button type="button" id="fin">Mission questions →</button>`:""}<button type="button" id="launch2">🚀 Launch</button></div>`;
  $("cats").onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;cur.d[b.dataset.k]=b.dataset.id;
    $("cats").querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x=>x.setAttribute("aria-pressed",x===b));
    $("pv").innerHTML=previewSVG();const hp=$("stage").querySelector(".hud");if(hp)hp.outerHTML=hud();side();say(b.querySelector("b").textContent+" chosen.");};
  $("launch").onclick=$("launch2").onclick=launch;
  $("endm").onclick=endMission;if($("fin"))$("fin").onclick=postQs;
  side();
}
function diffs(a,b){return Object.keys(a).filter(k=>a[k]!==b[k]);}
function nameOf(k,id){const M=MISSIONS[cur.m];if(M.kind==="dock"){const L={force:DOCK.force,time:DOCK.time,speed:DOCK.speed,ring:DOCK.ring}[k];return L.find(o=>o.id===id).n;}return optOf(cur.m,k,id).n;}
function catName(k){const M=MISSIONS[cur.m];if(M.kind==="dock")return {force:"push",time:"push time",speed:"speed",ring:"docking ring"}[k];return cats(cur.m).find(c=>c.k===k).t.toLowerCase();}
function logTable(){
  if(!cur.log.length)return "";const M=MISSIONS[cur.m];
  return `<h3>Flight log</h3><div class="logw"><table class="log"><thead><tr><th>#</th><th>What changed</th><th>Result</th></tr></thead><tbody>${cur.log.map((L,i)=>`<tr><td>${i+1}${L.part?" "+(L.part==="push"?"🧑‍🚀":"🛰️"):""}</td><td>${esc(L.changed)}${L.fair?` <span class="tag">🔬 fair test</span>`:""}</td><td>${L.goals.every(g=>g.ok)?"✅ ":"❌ "}${esc(L.sum)}</td></tr>`).join("")}</tbody></table></div>`;
}
function addLog(entry,part){
  const prev=[...cur.log].reverse().find(L=>L.part===part);
  let changed="First try",fair=false;
  if(prev){const df=diffs(entry.d,prev.d);fair=df.length===1;changed=df.length?df.map(k=>`${catName(k)}: ${nameOf(k,prev.d[k])} → ${nameOf(k,entry.d[k])}`).join("; "):"Nothing (same design)";}
  if(fair)cur.fair=true;
  cur.log.push(Object.assign(entry,{changed,fair,part}));
}

/* ---------- flight ---------- */
function launch(){
  const M=MISSIONS[cur.m],run=rlRun(cur.m,cur.d),f=run.f,sp=M.kind==="engine";
  const ok=run.goals.every(g=>g.ok);
  const sum=!f.liftoff?"Stayed on the pad":`Peak ${fmtH(f.apogee,sp)}`+(sp?`, ${f.maxG.toFixed(1)} g`:`, landed ${fmtV(f.land)}`)+(M.field?`, ${Math.round(Math.abs(f.drift))} m away`:"")+(run.b.tumble?", tumbled":"");
  addLog({d:Object.assign({},cur.d),goals:run.goals,sum},"rocket");
  const firstWin=ok&&!cur.won;if(ok){if(!cur.won)cur.wonAt=cur.log.length;cur.won=true;}
  GS.answer("",ok);
  cur.phase="launch";
  $("stage").innerHTML=hud()+`<h2>🚀 Launch ${cur.log.length}</h2>
<div class="fly"><svg class="scene" id="sc" viewBox="0 0 300 440" role="img" aria-label="Rocket flight"></svg>
<div><div class="read"><div>Time<b id="rt">0 s</b></div><div>Height<b id="rh">0</b></div><div>Speed<b id="rv">0</b></div><div>Mass<b id="rm">-</b></div></div>
<ul class="forces" id="fl"></ul><p class="third" id="th"></p></div></div>
<div id="res"></div>`;
  side();
  const done=()=>{showResult(run,firstWin);};
  fly(run,done);
}
function niceStep(x){const p=Math.pow(10,Math.floor(Math.log10(x)));const n=x/p;return (n<1.5?1:n<3?2:n<7?5:10)*p;}
/* Graphics: Fancy art for the flight scene (sky, clouds, stars, field, launch pad, smoke). Only changes how it looks. */
const rlFancy=()=>!!(window.WLGfx&&WLGfx.q.fancy);
function rlRnd(n){let s=n*7919+13;return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function rlDefs(){return `<defs><radialGradient id="rlSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#fff3b8" stop-opacity=".7"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></radialGradient>
<linearGradient id="rlHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>
<linearGradient id="rlGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb14e"/><stop offset="1" stop-color="#2f6a2a"/></linearGradient>
<linearGradient id="rlPad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b93a1"/><stop offset=".5" stop-color="#c9d0db"/><stop offset="1" stop-color="#6b7380"/></linearGradient></defs>`;}
function rlSkyArt(sp){const r=rlRnd(sp?5:3);let g=rlDefs();
  g+=`<circle cx="262" cy="30" r="34" fill="url(#rlSun)"/><circle cx="262" cy="30" r="10" fill="#fffbe6"/>`;
  for(let i=0;i<6;i++){const w=12+r()*18,cx=w*1.5+r()*(300-w*3),cy=70+r()*260,o=(.55+r()*.35).toFixed(2);
    g+=`<g class="rlCloud" opacity="${o}" style="animation-delay:-${(r()*30).toFixed(1)}s"><ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${(w*1.5).toFixed(0)}" ry="${(w*.42).toFixed(0)}" fill="#fff"/><ellipse cx="${(cx-w*.4).toFixed(0)}" cy="${(cy-w*.25).toFixed(0)}" rx="${(w*.6).toFixed(0)}" ry="${(w*.45).toFixed(0)}" fill="#fff"/><ellipse cx="${(cx+w*.35).toFixed(0)}" cy="${(cy-w*.32).toFixed(0)}" rx="${(w*.75).toFixed(0)}" ry="${(w*.58).toFixed(0)}" fill="#fff"/><ellipse cx="${cx.toFixed(0)}" cy="${(cy+w*.2).toFixed(0)}" rx="${(w*1.4).toFixed(0)}" ry="${(w*.14).toFixed(0)}" fill="#a9c4dc" opacity=".5"/></g>`;}
  /* far hills and tree line at the horizon */
  g+=`<rect y="330" width="300" height="70" fill="url(#rlHaze)"/>`;
  g+=`<path d="M0 384 Q40 366 80 378 T160 372 T240 376 T300 368 V400 H0Z" fill="#8fb7a0" opacity=".75"/>`;
  let t="";for(let x=-4;x<304;x+=7+r()*6){const h=6+r()*8;t+=`<ellipse cx="${x.toFixed(0)}" cy="${(394-h/2).toFixed(1)}" rx="${(4+r()*3).toFixed(1)}" ry="${(h/2+2).toFixed(1)}" fill="${r()<.5?"#3f7a3c":"#4d8b45"}"/>`;}
  g+=t;return g;}
function rlStars(sp){if(!sp)return"";const r=rlRnd(9);let s="";for(let i=0;i<70;i++)s+=`<circle cx="${(r()*300).toFixed(1)}" cy="${(r()*330).toFixed(1)}" r="${(.4+r()*1.1).toFixed(2)}" fill="#fff" opacity="${(.4+r()*.6).toFixed(2)}"/>`;return `<g id="rlStars" opacity="0">${s}</g>`;}
function rlGround(){const r=rlRnd(4);let g=rlDefs()+`<rect y="400" width="300" height="40" fill="url(#rlGrass)"/>`;
  for(let i=0;i<60;i++){const x=r()*300,y=402+r()*36;g+=`<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-1.5 -4 M${x.toFixed(0)} ${y.toFixed(0)} l1.5 -4" stroke="${r()<.5?"#8fd06a":"#2c5e27"}" stroke-width="1" opacity=".7"/>`;}
  g+=`<ellipse cx="150" cy="401" rx="26" ry="3" fill="#000" opacity=".25"/><rect x="128" y="394" width="44" height="6" rx="2" fill="url(#rlPad)" stroke="#4b525e" stroke-width=".8"/><rect x="138" y="390" width="24" height="4" rx="1" fill="#5c6370"/>`;
  g+=`<g stroke="#c0392b" stroke-width="1.6"><path d="M176 400 V340 M186 400 V340" /><path d="M176 400 L186 388 L176 376 L186 364 L176 352 L186 340" fill="none" stroke-width="1"/></g><rect x="172" y="336" width="18" height="5" fill="#c0392b"/>`;
  return g;}
const rlImgs={};
function rlImg(key,inner,y0,h){y0=y0||0;h=h||440;let u=rlImgs[key];
  if(!u){u=rlImgs[key]=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${y0} 300 ${h}" width="600" height="${h*2}">${inner}</svg>`],{type:"image/svg+xml"}));
    /* turn it into a plain picture once, so the browser does not redraw every shape each frame */
    const im=new Image();im.onload=()=>{try{const c=document.createElement("canvas");c.width=600;c.height=h*2;c.getContext("2d").drawImage(im,0,0);c.toBlob(b=>{if(!b)return;const pu=URL.createObjectURL(b);rlImgs[key]=pu;document.querySelectorAll(`image[data-k="${key}"]`).forEach(e=>e.setAttribute("href",pu));});}catch(e){}};im.src=u;}
  return `<image data-k="${key}" href="${u}" x="0" y="${y0}" width="300" height="${h}" preserveAspectRatio="none"/>`;}
let rlSmoke=[],rlLastD=-1;
function rlSmokeDraw(D,x,ay,burning){const el=document.getElementById("smoke");if(!el)return;
  if(D<rlLastD-0.01)rlSmoke=[];
  if(burning&&D-rlLastD>0.06&&rlSmoke.length<36)rlSmoke.push({x:x+(Math.random()-.5)*4,y:ay+44,d:D,s:Math.random()});
  if(D-rlLastD>0.06||D<rlLastD)rlLastD=D;
  let g="";rlSmoke=rlSmoke.filter(p=>D-p.d<2.1);
  for(const p of rlSmoke){const a=D-p.d,r=3+a*9+p.s*3,o=Math.max(0,.55*(1-a/2.1));g+=`<circle cx="${(p.x+(p.s-.5)*a*14).toFixed(1)}" cy="${(p.y+a*4).toFixed(1)}" r="${r.toFixed(1)}" fill="${a<.15?"#ffd27a":"#f2f2f0"}" opacity="${o.toFixed(2)}"/>`;}
  el.innerHTML=g;}
function fly(run,done){
  stopAnim();
  const M=MISSIONS[cur.m],f=run.f,sp=M.kind==="engine",sc=$("sc");
  const gmax=Math.max(...M.goals.filter(g=>g.k==="alt").map(g=>g.max||g.min||0));
  const hTop=Math.max(f.apogee,gmax,sp?1000:10)*1.15;
  const yOf=h=>400-h/hTop*370;
  const xr=M.field?Math.max(M.field*1.15,Math.abs(f.drift)*1.1):100;
  const xOf=dx=>150+dx/xr*130;
  const step=niceStep(hTop/5);
  let ticks="";for(let h=step;h<hTop;h+=step){const y=yOf(h);ticks+=`<line x1="0" x2="300" y1="${y}" y2="${y}" stroke="#ffffff" stroke-opacity=".35" stroke-dasharray="2 4"/><text x="4" y="${y-3}" font-size="10" fill="#14203a" fill-opacity=".8" font-family="Lexend,sans-serif" class="tk">${sp?Math.round(h/1000)+" km":Math.round(h)+" m"}</text>`;}
  let goalLines="";
  M.goals.filter(g=>g.k==="alt").forEach(g=>{
    if(g.max){goalLines+=`<rect x="0" y="${yOf(g.max)}" width="300" height="${yOf(g.min)-yOf(g.max)}" fill="#2e9d52" fill-opacity=".16"/><line x1="0" x2="300" y1="${yOf(g.max)}" y2="${yOf(g.max)}" stroke="#2e9d52" stroke-dasharray="6 4" stroke-width="1.5"/>`;}
    goalLines+=`<line x1="0" x2="300" y1="${yOf(g.min)}" y2="${yOf(g.min)}" stroke="#2e9d52" stroke-dasharray="6 4" stroke-width="1.5"/><text x="296" y="${yOf(g.min)-4}" font-size="11" text-anchor="end" fill="#14532d" font-weight="600" font-family="Lexend,sans-serif" class="gl">${sp?"Edge of space":g.max?"Goal window":"Goal"} ${fmtH(g.min,sp)}${g.max?"–"+fmtH(g.max,sp):""}</text>`;});
  let deco="";
  if(M.kind==="water"){const by=yOf(30);deco=`<rect x="56" y="${by}" width="36" height="${400-by}" fill="#a9b4c8" stroke="#6b768a"/>${Array.from({length:10},(_,i)=>`<rect x="61" y="${by+4+i*(400-by)/10}" width="26" height="${(400-by)/10-6}" fill="#e6f3ff" opacity=".7"/>`).join("")}<text x="74" y="${by-4}" font-size="9" text-anchor="middle" fill="#14203a" font-family="Lexend,sans-serif">10 stories</text>`;}
  if(M.field){deco+=[-M.field,M.field].map(x=>`<path d="M${xOf(x)} 400 V384 l10 4 -10 4" stroke="#14203a" fill="#d0301f"/>`).join("")+`<text x="150" y="434" text-anchor="middle" font-size="10" fill="#fff" font-family="Lexend,sans-serif">🚩 Field edges are ${M.field} m from the pad</text>`+(M.wind?`<text x="296" y="16" text-anchor="end" font-size="11" fill="#14203a" font-family="Lexend,sans-serif">Wind ${M.wind} m/s →</text>`:"");}
  const FZ=rlFancy();rlSmoke=[];rlLastD=-1;
  sc.innerHTML=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sp?"#5aa9ef":"#7cc0f5"}"/><stop offset="1" stop-color="#d8eeff"/></linearGradient>
${["#e8701a","#2f6fde","#7a8496","#d0301f"].map((c,i)=>`<marker id="ar${i}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker>`).join("")}</defs>
<rect id="skyR" width="300" height="400" fill="url(#sky)"/>${FZ?rlImg("sky"+sp,rlSkyArt(sp)):""}<rect id="skyD" width="300" height="400" fill="#050a1e" opacity="0"/>${FZ?rlStars(sp):""}
${ticks}${goalLines}${deco}${FZ?rlImg("gnd",rlGround(),334,106):`<rect y="400" width="300" height="40" fill="#4f8a3a"/><rect x="140" y="396" width="20" height="4" fill="#555"/>`}
<g id="smoke"></g><g id="boost"></g><g id="rk"></g><g id="arw"></g><text id="msg" x="150" y="30" text-anchor="middle" font-size="14" font-weight="700" fill="#14203a" font-family="Fredoka,Lexend,sans-serif"></text>`;
  /* timeline: burn, coast up, fall */
  const pts=f.pts,tb=f.burnTime,ta=f.liftoff?f.tApogee:0,tf=sp?ta:(f.liftoff?f.tFlight:0);
  const bd=f.liftoff?clamp(4.5*tb/Math.max(ta,1e-3),1.2,2.4):1.5,cd=4.5-bd,dd=sp||!f.liftoff?0:3.5;
  const total=f.liftoff?4.5+dd:2;
  const realAt=D=>{if(!f.liftoff)return 0;if(D<=bd)return D/bd*tb;if(D<=4.5)return tb+(D-bd)/cd*(ta-tb);return ta+(D-4.5)/Math.max(dd,1e-3)*(tf-ta);};
  const at=t=>{let lo=0,hi=pts.length-1;if(t<=pts[0].t)return pts[0];if(t>=pts[hi].t)return pts[hi];
    while(hi-lo>1){const mid=(lo+hi)>>1;if(pts[mid].t<=t)lo=mid;else hi=mid;}const a=pts[lo],b=pts[hi],u=(t-a.t)/Math.max(b.t-a.t,1e-9);
    const o={};for(const k of ["t","h","v","F","W","D","m","x"])o[k]=a[k]+(b[k]-a[k])*u;o.burn=a.burn;o.chute=a.chute;o.stage=a.stage;return o;};
  const W0=pts[0].W||1;
  const alen=F=>F<=0?0:clamp(8+22*Math.log10(1+9*F/W0),8,64);
  const arrow=(x,y,dy,i,lab,side)=>dy?`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+dy}" stroke="${["#e8701a","#2f6fde","#7a8496","#d0301f"][i]}" stroke-width="3" marker-end="url(#ar${i})"/>${lab?`<text x="${x+(side<0?-4:4)}" y="${y+dy/2+3}" font-size="9" text-anchor="${side<0?"end":"start"}" fill="#14203a" font-family="Lexend,sans-serif" paint-order="stroke" stroke="#ffffffcc" stroke-width="2.5">${lab}</text>`:""}`:"";
  const stAt=f.stageAt;
  const draw=(D)=>{
    const t=realAt(D),p=at(t),h=Math.max(0,p.h),y=yOf(h)-30,x=xOf(sp?0:p.x||0);
    let rot=0;if(run.b.tumble&&f.liftoff&&h>0.5)rot=Math.sin(t*9)*110*Math.min(1,t*3);
    const sz=M.kind==="engine"?0.9:M.kind==="water"?1:1;
    const flying=p.burn&&f.liftoff;
    const dropped=stAt&&t>=stAt.t;
    $("rk").setAttribute("transform",`translate(${x},${Math.min(y,370)}) rotate(${rot}) scale(${sz})`);
    $("rk").innerHTML=rocketG(cur.m,cur.d,{flame:p.burn&&(f.liftoff||D>0.3),chute:p.chute,stageDropped:dropped,id:"f"});
    if(dropped){const dt2=t-stAt.t,hb=Math.max(0,stAt.h+stAt.v*dt2-4.9*dt2*dt2);$("boost").innerHTML=`<g transform="translate(${x-12},${yOf(hb)-10}) rotate(${Math.min(180,dt2*40)})"><rect x="-5" y="-9" width="10" height="18" fill="#2b2f3a"/></g>`;}
    if(sp){const k=clamp(h/60000,0,1);$("skyD").setAttribute("opacity",k.toFixed(3));const rs=$("rlStars");if(rs)rs.setAttribute("opacity",k.toFixed(3));sc.querySelectorAll(".tk").forEach(e=>e.setAttribute("fill",k>0.5?"#fff":"#14203a"));const gl=sc.querySelector(".gl");if(gl)gl.setAttribute("fill",k>0.5?"#8fffb0":"#14532d");$("msg").setAttribute("fill",k>0.5?"#fff":"#14203a");}
    /* arrows */
    const ay=Math.min(y,370);let a="";
    if(p.F>0&&f.liftoff)a+=arrow(x+16,ay+10,-alen(p.F),0,"thrust",1)+arrow(x+16,ay+66,alen(p.F),3,"gas pushed",1);
    else if(p.F>0)a+=arrow(x+16,ay+10,-alen(p.F),0,"thrust",1);
    a+=arrow(x-16,ay,alen(p.W),1,"weight",-1);
    if(p.D>p.W*0.02&&f.liftoff)a+=arrow(x-28,p.v>0?ay-24:ay+40,p.v>0?alen(p.D):-alen(p.D),2,"drag",-1);
    $("arw").innerHTML=a;
    if(FZ)rlSmokeDraw(D,x,ay,flying);
    /* readouts */
    $("rt").textContent=t<10?t.toFixed(1)+" s":Math.round(t)+" s";const down=!f.liftoff||(!sp&&t>=tf-1e-6);$("rh").textContent=h<0.05?"0 m":fmtH(h,sp);$("rv").textContent=down?"0 m/s":fmtV(p.v);$("rm").textContent=fmtKg(p.m);
    const onGround=!f.liftoff||(!sp&&t>=tf-1e-6);
    const gnd=onGround?Math.max(0,p.W-p.F):0;
    let net=p.F-p.W+(p.v>0?-p.D:p.D)+gnd;if(onGround)net=0;const dir=net>=0?"up":"down";
    $("fl").innerHTML=(p.F>0?`<li class="pair"><span>🔥 Rocket pushes ${M.kind==="water"?"water":"gas"} down</span><b>${fmtN(p.F)}</b></li><li class="pair"><span>⬆ ${M.kind==="water"?"Water":"Gas"} pushes rocket up</span><b>${fmtN(p.F)}</b></li>`:`<li><span>🔥 Thrust</span><b>0 N</b></li>`)+
      `<li><span>⬇ Weight</span><b>${fmtN(p.W)}</b></li>${onGround?`<li><span>🟫 Ground pushes up</span><b>${fmtN(gnd)}</b></li>`:`<li><span>💨 Drag (${p.v>0?"down":"up"})</span><b>${fmtN(p.D)}</b></li>`}<li class="net"><span>${onGround?"Net force":"Net force "+dir}</span><b>${onGround?"0 N":fmtN(net)}</b></li>`;
    $("th").textContent=onGround&&f.liftoff?"Landed. The ground pushes up as hard as the rocket pushes down on it, so the forces balance.":!f.liftoff?`The ${p.F>0?"push":"thrust"} (${fmtN(p.F)}) is not bigger than the weight (${fmtN(p.W)}). The ground pushes up with the rest, so the rocket stays put.`:p.F>0?"Third law: the two orange forces are a pair. Same size, opposite directions, on different objects.":p.chute?"The parachute adds drag. When drag balances weight, the speed stays steady.":p.v>0?"No more thrust. Weight and drag both point down, so the rocket slows.":"Falling: weight pulls down, drag pushes up.";
    $("msg").textContent=!f.liftoff?"Not enough thrust!":dropped&&t-stAt.t<1.2?"Stage separation!":run.b.tumble&&h>1?"Tumbling!":"";
  };
  if(RM){draw(total);done();return;}
  const t0=performance.now();
  const tick=now=>{const D=(now-t0)/1000;draw(Math.min(D,total));if(D<total)anim=requestAnimationFrame(tick);else{anim=null;done();}};
  anim=requestAnimationFrame(tick);
  const sk=document.createElement("button");sk.type="button";sk.className="g";sk.textContent="Skip to results";sk.id="skip";
  $("res").appendChild(sk);sk.onclick=()=>{stopAnim();draw(total);done();};
}
function coach(run){
  const M=MISSIONS[cur.m],b=run.b,f=run.f,sp=M.kind==="engine",tips=[];
  const G=k=>run.goals.find(g=>g.k===k);
  if(!f.liftoff){tips.push(`The thrust (${fmtN(f.thrust0)}) was not bigger than the weight (${fmtN(f.m0*9.8)}). The net force pointed down, so the rocket never left the pad. ${sp?"Add engines or carry less fuel.":"Use more push or less mass."}`);return tips;}
  if(b.tumble)tips.push(M.kind==="engine"?"With nothing to steer it, the rocket tipped over and tumbled. Real rockets need fins or swiveling engines.":"With no fins, the rocket tumbled end over end. Fins at the back keep it pointed straight, like feathers on an arrow.");
  const a=G("alt");
  if(a&&!a.ok&&!b.tumble){const g=M.goals.find(x=>x.k==="alt");
    if(f.apogee<g.min){
      if(M.kind==="water")tips.push(+cur.d.water>=1.4?"So much water made the rocket heavy, and the small pocket of air ran out of push fast. Try less water.":+cur.d.water<=0.25?"A little water is light, but the push was over in a flash. Try a bit more water.":"Try more air pressure, or a smoother nose cone to cut drag.");
      else if(sp)tips.push(`It peaked at ${fmtH(f.apogee,true)}. It needs more fuel to keep pushing longer.`);
      else tips.push(`It peaked at ${fmtH(f.apogee)}, below ${fmtH(g.min)}. More push (a bigger motor${M.cats==="stage"?" or a second stage":""}), less mass, or less drag would help.`);}
    else if(g.max&&f.apogee>g.max)tips.push(`It went to ${fmtH(f.apogee)}, above the ${fmtH(g.max)} limit. Try a smaller motor or a heavier rocket.`);}
  const l=G("land");if(l&&!l.ok)tips.push(cur.d.rec==="none"?`With nothing to slow it, it hit the ground at ${fmtV(f.land)}. Add a streamer or parachute.`:`It landed at ${fmtV(f.land)}, faster than 5 m/s. More drag from a bigger parachute would balance its weight at a slower speed.`);
  const e=G("egg");if(e&&!e.ok)tips.push(`The egg hit the ground at ${fmtV(f.land)}, but it only survives ${b.eggLim} m/s. A bigger parachute lands slower, and foam padding makes the stop softer.`);
  const dr=G("drift");if(dr&&!dr.ok)tips.push(`The wind carried it ${Math.round(Math.abs(f.drift))} m, past the field edge. A big parachute falls slowly, so the wind has more time to push it. Try a smaller parachute or a lower flight.`);
  const gg=G("g");if(gg&&!gg.ok)tips.push(`Near the end of the burn the rocket was so light that the same thrust pushed the astronauts at ${f.maxG.toFixed(1)} g. Fewer engines means less push on the light rocket.`);
  const c=G("cost");if(c&&!c.ok)tips.push(`This rocket costs $${b.cost}M, over the $${M.budget}M budget.`);
  return tips;
}
function showResult(run,firstWin){
  const M=MISSIONS[cur.m],f=run.f,sp=M.kind==="engine",ok=run.goals.every(g=>g.ok),tips=coach(run);
  const L=cur.log[cur.log.length-1];
  $("sc").setAttribute("aria-label",`Launch ${cur.log.length}: ${L.sum}.`);
  const facts=!f.liftoff?"":`<p class="k">Highest point ${fmtH(f.apogee,sp)} · top speed ${fmtV(f.vmax)} · ${M.kind==="water"?"water pushed for":sp?"engines burned":M.cats==="stage"&&cur.d.m2!=="none"?"motors burned":"motor burned"} ${f.burnTime<1?f.burnTime.toFixed(2):f.burnTime.toFixed(1)} s${sp?` · strongest push ${f.maxG.toFixed(1)} g`:` · landed at ${fmtV(f.land)}`}${M.field?` · ${Math.round(Math.abs(f.drift))} m downwind`:""}</p>`;
  $("res").innerHTML=`<div class="fb ${ok?"ok":"no"}"><b class="${ok?"okt":"not"}">${ok?(firstWin?"🎉 Mission goal met!":"✅ Goal met again!"):"Not yet."}</b> ${esc(L.sum)}.${L.fair?` <span class="tag">🔬 fair test</span> You changed just one thing, so you know what made the difference.`:""}
${goalList(run.goals)}${tips.map(t=>`<p>💡 ${esc(t)}</p>`).join("")}${facts}</div>
<div class="row end"><button type="button" class="g" id="replay">↻ Watch again</button><button type="button" class="${cur.won?"g":""}" id="redo">🔧 Change design</button>${cur.won?`<button type="button" id="fin">Mission questions →</button>`:""}</div>`;
  $("redo").onclick=design;$("replay").onclick=()=>{$("res").innerHTML="";fly(run,()=>showResult(run,false));};
  if($("fin"))$("fin").onclick=postQs;
  ($("fin")||$("redo")).focus();
  side();say((ok?"Goal met. ":"Not yet. ")+L.sum+". "+tips.join(" "));
}

/* ---------- docking mission ---------- */
function dockDesign(){
  stopAnim();const part=cur.part;cur.phase=part==="push"?"spacewalk":"docking";
  const groups=part==="push"?[["force","Push strength","How hard the astronaut shoves the bag.",DOCK.force],["time","Push time","How long the hands stay on the bag.",DOCK.time]]
    :[["speed","Approach speed","How fast the capsule is moving when it touches the station.",DOCK.speed],["ring","Docking ring","What touches first and stops the capsule.",DOCK.ring]];
  $("stage").innerHTML=hud()+(part==="push"?`<h2>🧑‍🚀 Part 1: Spacewalk push</h2><p>Send the 40 kg cargo bag to the robot arm 20 m away. The arm can catch it at 0.4 to 0.6 m/s. The push sends the astronaut floating backward too, toward the station wall 3 m behind them. Drifting back faster than 0.3 m/s means a hard bump into the station.</p>`
    :`<h2>🛰️ Part 2: Dock the capsule</h2><p>The latches need the capsule to touch at 0.05 m/s or faster to snap shut, and the capsule must not bounce off. The docking port breaks if the push on it goes over 1,000 N.</p>`)+
  `<div id="cats">${groups.map(([k,t,tip,o])=>`<div class="cat"><h3>${t}</h3><p class="k">${tip}</p><div class="opts2" role="group" aria-label="${t}">${o.map(x=>`<button type="button" data-k="${k}" data-id="${x.id}" aria-pressed="${cur.d[k]===x.id}"><b>${esc(x.n)}</b><small>${esc(x.d)}</small></button>`).join("")}</div></div>`).join("")}</div>
${logTable()}
<div class="row end"><button type="button" class="g" id="endm">End mission</button>${part==="push"&&cur.pushOk?`<button type="button" class="g" id="tod">Part 2: Docking →</button>`:""}${cur.dockOk&&cur.pushOk?`<button type="button" id="fin">Mission questions →</button>`:""}<button type="button" id="go">${part==="push"?"🫸 Push!":"🛰️ Dock!"}</button></div>`;
  $("cats").onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;cur.d[b.dataset.k]=b.dataset.id;$("cats").querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x=>x.setAttribute("aria-pressed",x===b));say(b.querySelector("b").textContent+" chosen.");};
  $("go").onclick=part==="push"?doPush:doDock;$("endm").onclick=endMission;
  if($("tod"))$("tod").onclick=()=>{cur.part="dock";dockDesign();};if($("fin"))$("fin").onclick=postQs;
  side();
}
function dockScene(){return `<svg class="scene" id="sc" viewBox="0 0 320 170" role="img" aria-label="Space scene" style="max-height:none;max-width:640px"><rect width="320" height="170" fill="#070c22"/>${Array.from({length:40},(_,i)=>`<circle cx="${(i*73)%320}" cy="${(i*41)%170}" r="${i%5?0.7:1.2}" fill="#fff" opacity=".7"/>`).join("")}<defs>${["#e8701a","#2f6fde"].map((c,i)=>`<marker id="dk${i}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker>`).join("")}</defs><g id="dyn"></g></svg>`;}
function doPush(){
  const r=rlPush(cur.d),okBag=r.vBag>=0.4-1e-9&&r.vBag<=0.6+1e-9,okT=r.vAstro<=0.3+1e-9;
  const sum=`Bag ${r.vBag.toFixed(2)} m/s, astronaut ${r.vAstro.toFixed(2)} m/s`;
  addLog({d:{force:cur.d.force,time:cur.d.time},goals:[{k:"push",ok:okBag},{k:"tether",ok:okT}],sum},"push");
  GS.answer("",okBag&&okT);
  const first=okBag&&okT&&!cur.pushOk;if(okBag&&okT){if(!cur.pushOk)cur.pushFirst=cur.log.filter(L=>L.part==="push").length===1;cur.pushOk=true;}
  $("stage").innerHTML=hud()+`<h2>🫸 Push ${cur.log.filter(L=>L.part==="push").length}</h2>${dockScene()}<div class="read" style="margin-top:8px"><div>Time<b id="rt">0 s</b></div><div>Push on bag / on astronaut<b id="rf">-</b></div><div>Bag speed<b id="rb">0</b></div><div>Astronaut speed<b id="ra">0</b></div></div><div id="res"></div>`;
  side();
  const px=m=>22+m*11,F=+cur.d.force,tP=+cur.d.time,tArm=20/r.vBag,tTether=2.4/r.vAstro;
  const tEnd=Math.min(tArm,240),total=6;
  const draw=D=>{
    const pushD=1.2,real=D<pushD?D/pushD*tP:tP+(D-pushD)/(total-pushD)*(tEnd-tP);
    const inPush=real<tP,s=Math.max(0,real-tP);
    const bagX=Math.min(25,5.6+r.vBag*s),astX=Math.max(2.6,5-r.vAstro*s);
    const tethered=astX<=2.6+1e-6;
    $("dyn").innerHTML=`<rect x="0" y="40" width="44" height="90" fill="#9aa3b8"/><text x="22" y="36" font-size="10" fill="#cfd6ea" text-anchor="middle" font-family="Lexend,sans-serif">station</text>
<path d="M44 90 Q${(44+px(astX))/2} 104 ${px(astX)-4} 92" stroke="#f2b632" stroke-width="1.5" fill="none"/>
<g transform="translate(${px(astX)},86)"><circle cx="0" cy="-14" r="6" fill="#fff" stroke="#556"/><rect x="-6" y="-8" width="12" height="18" rx="3" fill="#fff" stroke="#556"/><rect x="5" y="-5" width="${inPush?7:4}" height="3" fill="#fff" stroke="#556"/></g>
<g transform="translate(${px(bagX)+10},86)"><rect x="-8" y="-8" width="16" height="16" rx="3" fill="#e8701a"/><text x="0" y="3" font-size="7" text-anchor="middle" fill="#fff" font-family="Lexend,sans-serif">40 kg</text></g>
<path d="M300 40 V70 L${px(25)+18} 82" stroke="#cfd6ea" stroke-width="4" fill="none"/><text x="316" y="34" font-size="10" fill="#cfd6ea" text-anchor="end" font-family="Lexend,sans-serif">robot arm</text>
${inPush?`<line x1="${px(bagX)+4}" y1="70" x2="${px(bagX)+34}" y2="70" stroke="#e8701a" stroke-width="3" marker-end="url(#dk0)"/><text x="${px(bagX)+19}" y="64" font-size="10" fill="#ffd19a" text-anchor="middle" font-family="Lexend,sans-serif">${F} N on bag</text><line x1="${px(astX)-4}" y1="70" x2="${px(astX)-34}" y2="70" stroke="#2f6fde" stroke-width="3" marker-end="url(#dk1)"/><text x="${px(astX)-19}" y="64" font-size="10" fill="#a9c6ff" text-anchor="middle" font-family="Lexend,sans-serif">${F} N on astronaut</text>`:""}
<text x="160" y="160" font-size="10" fill="#cfd6ea" text-anchor="middle" font-family="Lexend,sans-serif">20 m from the bag to the arm</text>`;
    $("rt").textContent=real<10?real.toFixed(1)+" s":Math.round(real)+" s";$("rf").textContent=inPush?`${F} N / ${F} N`:"0 N";
    $("rb").textContent=(inPush?r.vBag*real/tP:r.vBag).toFixed(2)+" m/s";$("ra").textContent=(inPush?r.vAstro*real/tP:tethered?0:r.vAstro).toFixed(2)+" m/s";
  };
  const done=()=>{
    const tips=[];
    tips.push(`Push × time = ${F} N × ${tP} s = ${r.J.toFixed(0)} N·s on each of them, in opposite directions. The bag has a third of the astronaut's mass, so it moves 3 times as fast.`);
    if(r.vBag>0.6)tips.push(`The bag flew at ${r.vBag.toFixed(2)} m/s, too fast for the arm to catch. Push for less time or more gently.`);
    if(r.vBag<0.4)tips.push(`The bag only drifted at ${r.vBag.toFixed(2)} m/s. It would take ${Math.round(tArm)} seconds to arrive. Push harder or longer.`);
    if(r.vAstro>0.3)tips.push(`The astronaut floated back at ${r.vAstro.toFixed(2)} m/s and bumped hard into the station after ${tTether.toFixed(0)} s.`);
    else tips.push(`The astronaut floated gently back at ${r.vAstro.toFixed(2)} m/s, and the safety tether keeps them close.`);
    const ok=okBag&&okT;
    $("res").innerHTML=`<div class="fb ${ok?"ok":"no"}"><b class="${ok?"okt":"not"}">${ok?(first?"🎉 Spacewalk goal met!":"✅ Goal met again!"):"Not yet."}</b> ${esc(sum)}.${cur.log[cur.log.length-1].fair?` <span class="tag">🔬 fair test</span>`:""}
<ul class="goals"><li class="${okBag?"ok":"no"}">${okBag?"✅":"❌"} Cargo reaches the arm at 0.4–0.6 m/s</li><li class="${okT?"ok":"no"}">${okT?"✅":"❌"} Astronaut drifts back at 0.3 m/s or less</li></ul>${tips.map(t=>`<p>💡 ${esc(t)}</p>`).join("")}</div>
<div class="row end"><button type="button" class="g" id="redo">🔧 Change push</button>${cur.pushOk?`<button type="button" id="tod">Part 2: Docking →</button>`:""}</div>`;
    $("redo").onclick=dockDesign;if($("tod"))$("tod").onclick=()=>{cur.part="dock";dockDesign();};($("tod")||$("redo")).focus();side();say((ok?"Goal met. ":"Not yet. ")+sum+". "+tips.join(" "));
  };
  animDock(draw,total,done);
}
function doDock(){
  const r=rlDock(cur.d),ok=r.latch;
  const sum=r.slow?"Too slow to latch":r.bounce?`Bounced off (${Math.round(r.F).toLocaleString()} N)`:r.tooHard?`${Math.round(r.F).toLocaleString()} N, port broke`:`Latched with ${Math.round(r.F).toLocaleString()} N`;
  addLog({d:{speed:cur.d.speed,ring:cur.d.ring},goals:[{k:"dock",ok}],sum},"dock");
  GS.answer("",ok);
  const first=ok&&!cur.dockOk;if(ok){if(!cur.dockOk)cur.dockFirst=cur.log.filter(L=>L.part==="dock").length===1;cur.dockOk=true;}
  if(cur.pushOk&&cur.dockOk){if(!cur.won)cur.wonAt=cur.log.length;cur.won=true;}
  $("stage").innerHTML=hud()+`<h2>🛰️ Docking try ${cur.log.filter(L=>L.part==="dock").length}</h2>${dockScene()}<div class="read" style="margin-top:8px"><div>Capsule speed<b id="rb">-</b></div><div>Push on port / on capsule<b id="rf">0 N</b></div><div>Stopping time<b id="rt">-</b></div><div>Station speed change<b id="ra">0</b></div></div><div id="res"></div>`;
  side();
  const total=6,sq=r.ring.dist*220;/* drawn squash in px */
  const draw=D=>{
    let cx,squash=0,F=0,vNow=r.v,phase;
    if(D<2.5){phase="approach";cx=240-(D/2.5)*120;}
    else if(D<4){phase="contact";const u=(D-2.5)/1.5;squash=sq*Math.sin(Math.min(1,u)*Math.PI/(r.bounce?1:2));F=r.F*Math.sin(Math.min(1,u)*Math.PI);cx=120-squash;vNow=r.bounce?r.v*Math.cos(u*Math.PI)*(u<0.5?1:0.8):r.v*(1-u);}
    else{phase="after";const u=(D-4)/2;squash=r.bounce?0:sq;cx=r.bounce||r.slow?120+u*(r.bounce?70:12):120-sq;vNow=r.bounce?-0.8*r.v:r.slow?-0.01:0;}
    if(r.slow&&phase!=="approach"){squash=Math.min(squash,sq*0.3);}
    const ringCol=r.ring.id==="metal"?"#bfc6d6":r.ring.id==="foam"?"#f2b632":"#8fd3ff";
    $("dyn").innerHTML=`<rect x="0" y="45" width="100" height="80" fill="#9aa3b8" stroke="#5b6478"/><rect x="-40" y="72" width="160" height="10" fill="#2f4fb8"/><rect x="100" y="70" width="10" height="30" fill="#5b6478"/><text x="50" y="38" font-size="10" fill="#cfd6ea" text-anchor="middle" font-family="Lexend,sans-serif">station 420,000 kg</text>
<g transform="translate(${cx},85)"><rect x="${-10+squash}" y="-12" width="${Math.max(3,10-squash)}" height="24" fill="${ringCol}"/><path d="M0 -18 L40 -26 L70 -26 L70 26 L40 26 L0 18 Z" fill="#e6e9f2" stroke="#556"/><rect x="70" y="-10" width="28" height="20" fill="#2f4fb8"/><text x="38" y="4" font-size="10" text-anchor="middle" fill="#14203a" font-family="Lexend,sans-serif">9,000 kg</text></g>
${F>0?`<line x1="${cx+10}" y1="125" x2="${cx+10+clamp(F/40,10,60)}" y2="125" stroke="#e8701a" stroke-width="3" marker-end="url(#dk0)"/><text x="${cx+12}" y="142" font-size="10" fill="#ffd19a" font-family="Lexend,sans-serif">on capsule ${Math.round(F)} N</text><line x1="${cx-12}" y1="125" x2="${cx-12-clamp(F/40,10,60)}" y2="125" stroke="#2f6fde" stroke-width="3" marker-end="url(#dk1)"/><text x="${cx-14}" y="142" font-size="10" fill="#a9c6ff" text-anchor="end" font-family="Lexend,sans-serif">on station ${Math.round(F)} N</text>`:""}
${phase==="after"?`<text x="160" y="22" font-size="12" text-anchor="middle" font-weight="700" fill="${ok?"#8fffb0":"#ff9b9b"}" font-family="Fredoka,Lexend,sans-serif">${ok?"Latched! Docking complete":r.slow?"Too slow: the latches didn't catch":r.bounce?"Bounced off!":"Too hard: the docking port broke"}</text>`:""}`;
    $("rb").textContent=Math.abs(vNow).toFixed(2)+" m/s";$("rf").textContent=F>0?`${Math.round(F)} N / ${Math.round(F)} N`:"0 N";
    $("rt").textContent=phase==="approach"?"-":r.tStop.toFixed(1)+" s";$("ra").textContent=phase==="approach"?"0":(r.vStation*1000).toFixed(1)+" mm/s";
  };
  const done=()=>{
    const tips=[`Stopping ${DOCK.cap.toLocaleString()} kg from ${r.v} m/s over ${Math.round(r.ring.dist*100)} cm takes about ${r.tStop.toFixed(1)} s and an average push of ${Math.round(r.F).toLocaleString()} N, on the station and on the capsule (equal and opposite). The station's speed changed by only ${(r.vStation*1000).toFixed(1)} mm/s because it is so massive.`];
    if(r.slow)tips.push("At 0.03 m/s the capsule didn't push hard enough to snap the latches shut. Come in a little faster.");
    if(r.bounce)tips.push(r.ring.id==="metal"?"Hard metal stops the capsule in a tiny distance, so the force is huge, and it springs back.":"Springs store the energy and push the capsule back out. Something has to soak up the energy instead.");
    if(r.tooHard&&!r.bounce)tips.push(`${Math.round(r.F).toLocaleString()} N is over the 1,000 N limit. A slower approach or a longer, softer stop lowers the force.`);
    $("sc").setAttribute("aria-label",`Docking try: ${sum}.`);
    $("res").innerHTML=`<div class="fb ${ok?"ok":"no"}"><b class="${ok?"okt":"not"}">${ok?(first?"🎉 Docked!":"✅ Docked again!"):"Not yet."}</b> ${esc(sum)}.${cur.log[cur.log.length-1].fair?` <span class="tag">🔬 fair test</span>`:""}${tips.map(t=>`<p>💡 ${esc(t)}</p>`).join("")}</div>
<div class="row end"><button type="button" class="g" id="redo">🔧 Change docking plan</button>${cur.pushOk?"":`<button type="button" class="g" id="top">Part 1: Spacewalk</button>`}${cur.won?`<button type="button" id="fin">Mission questions →</button>`:""}</div>`;
    $("redo").onclick=dockDesign;if($("top"))$("top").onclick=()=>{cur.part="push";dockDesign();};if($("fin"))$("fin").onclick=postQs;($("fin")||$("redo")).focus();side();say((ok?"Docked. ":"Not yet. ")+sum+". "+tips.join(" "));
  };
  animDock(draw,total,done);
}
function animDock(draw,total,done){
  stopAnim();
  if(RM){draw(total);done();return;}
  const t0=performance.now();const tick=now=>{const D=(now-t0)/1000;draw(Math.min(D,total));if(D<total)anim=requestAnimationFrame(tick);else{anim=null;done();}};
  anim=requestAnimationFrame(tick);
  const sk=document.createElement("button");sk.type="button";sk.className="g";sk.textContent="Skip to results";$("res").appendChild(sk);sk.onclick=()=>{stopAnim();draw(total);done();};
}

/* ---------- questions after the mission, report ---------- */
function postQs(){stopAnim();cur.phase="questions";cur.focusQ=true;askAll(MISSIONS[cur.m].post,"post",endMission);}
function endMission(){
  stopAnim();
  const M=MISSIONS[cur.m],pct=cur.qn?Math.round(100*cur.qc/cur.qn):0;
  const firstTry=M.kind==="dock"?(cur.pushFirst&&cur.dockFirst):cur.wonAt===1;
  const s2=cur.won&&(cur.fair||firstTry);
  const s=(cur.won?1:0)+(s2?1:0)+(cur.qn&&pct>=70?1:0);
  cur.phase="mission report";
  if(s>(P.stars[cur.m]||0))P.stars[cur.m]=s;saveP();
  GS.run(`${M.t}: ${cur.won?"goal met on try "+cur.wonAt:"goal not met"} (${cur.log.length} tries${cur.fair?", fair test":""}), ${pct}% first try`);
  const nx=cur.m+1<MISSIONS.length?cur.m+1:null;
  $("stage").innerHTML=hud()+`<h2>📋 Mission report: ${esc(M.t)}</h2><p class="big stars" aria-label="${s} of 3 stars">${ST_(s)}</p>
<ul><li>${cur.won?"⭐":"☆"} ${cur.won?`Met the mission goal on try ${cur.wonAt}.`:"The mission goal isn't met yet."}</li>
<li>${s2?"⭐":"☆"} ${firstTry&&cur.won?"Got it right on the first try.":cur.fair?"Ran a fair test: changed just one thing between two tries.":"No fair test yet. Next time, change just one thing between tries."}</li>
<li>${cur.qn&&pct>=70?"⭐":"☆"} ${cur.qc} of ${cur.qn} questions right on the first try (${pct}%).</li></ul>
${logTable()}
<h3>Engineer's log</h3><label for="lg" class="k">Which change made the biggest difference, and why? Use Newton's third law or your flight numbers.</label>
<textarea id="lg" maxlength="600">${esc(P.logs[cur.m]||"")}</textarea>
<div class="row end"><button type="button" class="g" id="slog">Save log</button><button type="button" class="g" id="again">Fly this mission again</button><button type="button" class="g" id="mm">Missions</button>${nx!==null?`<button type="button" id="nx">Next: ${esc(MISSIONS[nx].t)} →</button>`:""}</div><div id="lfb"></div>`;
  const keep=()=>{const v=$("lg").value.trim();if(v){P.logs[cur.m]=v;saveP();}return v;};
  $("slog").onclick=()=>{const v=keep();$("lfb").innerHTML=v?`<div class="fb ok">Log saved${GS.student()?" for Mr. Walker":""}.</div>`:`<div class="fb no">Write a sentence or two first.</div>`;if(v)GS.run(`${M.t}: engineer's log written`);};
  const m=cur.m;$("again").onclick=()=>{keep();start(m);};$("mm").onclick=()=>{keep();menu();};if(nx!==null)$("nx").onclick=()=>{keep();start(nx);};
  side();say(`Mission report. ${s} of 3 stars.`);$("stage").querySelector("h2").focus&&0;
}

menu();

/* Mars Colony game logic. Data (FACTS, BRIEF, SITES, SITEQ, ITEMS, BUILDS, ACTS, EVENTS, CYCLE) is in index.html. */
const MONTHS=24,CREW=6;
const LV=["Off","Low","High"];
const KW={heat:[0,6,12],light:[0,3,6],oxy:[0,5,10],drill:[0,4,8]};
const OXY=[0,70,140],DRILL=[0,80,160];
const O2_PP=25,H2O_PP=90,BASE_KW=6;

let S=null;
let P={best:0,runs:0,wins:0,game:null};try{P=Object.assign(P,JSON.parse(localStorage.getItem("marsColony1"))||{});}catch(e){}
function saveP(){try{P.game=S&&S.phase!=="end"?S:null;localStorage.setItem("marsColony1",JSON.stringify(P));}catch(e){}}
const GS=MWGame({name:"Mars Colony",key:"mcol",area:"sci",site:"Science Lab",where:()=>!S?"Menu":S.m?`Month ${S.m} of ${MONTHS}`:({brief:"Mission briefing",site:"Landing site",cargo:"Packing cargo"}[S.phase]||"Planning")});
GS.box($("save"));
const ST_=s=>"★".repeat(s)+"☆".repeat(3-s);
const site=()=>SITES.find(x=>x.id===S.site)||SITES[0];
const hurt=(s,n)=>s.b&&s.b.med?Math.round(n/2):n;
const r0=n=>Math.round(n),fmt=n=>r0(n).toLocaleString();
const winter=m=>m>=7&&m<=11;

/* ---------- grading ---------- */
function grade(tag,ok,std){
  if(S.first[tag]!==undefined)return false;S.first[tag]=ok;S.tot++;if(ok)S.right++;
  GS.answer(std,ok);return true;
}
/* a multiple-choice question; retry until right; done(firstTryRight) after Next */
function qUI(q,tag,done,head,nextLabel){
  const order=shuffle(q.o.map((_,i)=>i));
  $("stage").innerHTML=hud()+(head||"")+`<p><b>${esc(q.q)}</b></p><div class="opts" id="opts">${order.map(i=>`<button type="button" data-o="${i}">${esc(q.o[i])}</button>`).join("")}</div><div id="qfb"></div>`;
  $("opts").onclick=e=>{const b=e.target.closest("button[data-o]");if(!b||b.disabled)return;const i=+b.dataset.o,ok=i===q.a;
    grade(tag,ok,q.std);saveP();
    if(!ok){b.classList.add("no","shake");b.disabled=true;$("qfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> Think about what you know about Mars and try another answer.</div>`;say("Not quite. Try another answer.");return;}
    b.classList.add("ok");$("opts").querySelectorAll("button").forEach(x=>x.disabled=true);
    $("qfb").innerHTML=`<div class="fb ok"><b class="okt">Yes!</b> ${esc(q.why)}</div><div class="row end"><button type="button" id="nq">${nextLabel||"Next →"}</button></div>`;
    say("Correct. "+q.why);$("nq").onclick=()=>done(S.first[tag]);$("nq").focus();};
}
function hud(){
  if(!S)return "";
  if(!S.m)return `<div class="hud"><span class="pill">🚀 Part 1: Start a colony</span><span class="pill">${{brief:"1. Mission briefing",site:"2. Landing site",cargo:"3. Pack the ship"}[S.phase]||""}</span></div>`;
  return `<div class="hud"><span class="pill">📅 Month ${Math.min(S.m,MONTHS)} of ${MONTHS}</span><span class="pill">👩‍🚀 Crew ${CREW}</span><span class="pill">😊 Spirits ${r0(S.morale)}</span><span class="pill">🧰 Parts ${S.parts}</span>${winter(S.m)?'<span class="pill">❄️ Winter</span>':""}</div>`;
}

/* ---------- menu ---------- */
function menu(){
  S=P.game&&P.game.v===1?P.game:null;
  const cont=S&&S.phase!=="end";
  $("stage").innerHTML=`<h2>Can you build a home on Mars?</h2>
<p>Six colonists are going to Mars. The next ship can't come for about <b>2 years</b>, so everything they need has to come with them or be made on Mars.</p>
<div class="sites" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">
<div class="fb"><b>Part 1: Start a colony</b><br><span class="k">Learn what Mars is like, pick a landing site with water and sunlight, and pack 100 tons of cargo.</span></div>
<div class="fb"><b>Part 2: Keep it going</b><br><span class="k">For 24 months, balance oxygen, water, food, power and heat. Grow crops, recycle, and survive dust storms and solar flares.</span></div></div>
${P.best?`<p class="k">Your best colony: <span class="stars">${ST_(P.best)}</span> · Colonies finished: ${P.wins}</p>`:""}
<p class="k">🚀 Want to land a rover first? Try the <a href="/virtual-labs/mars-rover/">Mars Rover Mission</a> game.</p>
<div class="row">${cont?`<button type="button" id="cont">▶ Continue your colony (${S.m?`month ${Math.min(S.m,MONTHS)}`:"planning"})</button><button type="button" class="g" id="new">Start a new colony</button>`:`<button type="button" id="new">🚀 Start the mission</button>`}</div>`;
  if(cont)$("cont").onclick=resume;
  $("new").onclick=()=>{if(cont&&!confirmNew())return;newGame();};
  side();
}
let _confirm=false;
function confirmNew(){if(_confirm)return true;_confirm=true;$("new").textContent="Tap again to erase your colony and start over";return false;}
function newGame(){
  _confirm=false;P.runs++;
  S={v:1,phase:"brief",bi:0,site:null,cargo:{hab:1},m:0,first:{},right:0,tot:0,rew:0,log:[],used:[],hist:[],grown:0,eaten:0,made:{o2:0,h2o:0}};
  saveP();brief();
}
function resume(){
  if(S.phase==="brief")brief();else if(S.phase==="site")sitePick();else if(S.phase==="cargo")cargo();
  else if(S.phase==="fail")fail(S.failWhy||[]);else if(S.phase==="plan")plan();else monthStart();
}

/* ---------- Part 1: briefing ---------- */
function brief(){
  S.phase="brief";saveP();side();
  if(S.bi===0&&!S.readFacts){
    $("stage").innerHTML=hud()+`<h2>📋 Mission briefing</h2><p>Before you can plan a colony, you need to know the planet. Read the data, then answer 5 questions from mission control.</p>
<div class="tw"><table class="dt"><thead><tr><th scope="col"></th><th scope="col">🌍 Earth</th><th scope="col">🔴 Mars</th></tr></thead><tbody>${FACTS.map(f=>`<tr><td>${esc(f[0])}</td><td>${esc(f[1])}</td><td>${esc(f[2])}</td></tr>`).join("")}</tbody></table></div>
<div class="row end"><button type="button" id="go">I'm ready →</button></div>`;
    $("go").onclick=()=>{S.readFacts=1;brief();};return;}
  if(S.bi>=BRIEF.length){sitePick();return;}
  const q=BRIEF[S.bi];
  qUI(q,"b"+S.bi,()=>{S.bi++;saveP();brief();},`<h2>📋 Briefing question ${S.bi+1} of ${BRIEF.length}</h2><p class="k">The Mars data is in the side panel.</p>`);
}

/* ---------- Part 1: landing site ---------- */
/* Graphics: Fancy painted Mars for the site map (only changes how it looks). */
const mcFancy=()=>!!(window.WLGfx&&WLGfx.q.fancy);let mcMars=null;
function mcPaint(){if(mcMars)return mcMars;const W=800,H=360,sc=2,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),G=WLGfx,img=x.createImageData(W,H),d=img.data;
  for(let py=0;py<H;py++)for(let px=0;px<W;px++){const X=px/sc,Y=py/sc,n=G.fbm(X/40,Y/40,4),big=G.fbm(X/110+3,Y/110,3);
    let c0=[184+n*30,86+n*20,44+n*10];if(big<.44){const t=Math.min(1,(.44-big)/.08);c0=c0.map((v,i)=>v+([98,48,30][i]-v)*t*.8);}
    const e=G.fbm((X+1)/18,(Y+1)/18,3)-G.fbm((X-1)/18,(Y-1)/18,3),k=-e*70;const i=(py*W+px)*4;d[i]=c0[0]+k;d[i+1]=c0[1]+k*.8;d[i+2]=c0[2]+k*.6;d[i+3]=255;}
  x.putImageData(img,0,0);x.scale(sc,sc);
  const rnd=G.rng?G.rng(7):Math.random;
  /* craters */
  for(let i=0;i<46;i++){const cx=rnd()*400,cy=14+rnd()*152,r=1.5+Math.pow(rnd(),2)*9;
    let g=x.createRadialGradient(cx-r*.3,cy-r*.3,r*.1,cx,cy,r);g.addColorStop(0,"rgba(60,20,8,.55)");g.addColorStop(.75,"rgba(90,35,15,.35)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
    x.strokeStyle="rgba(255,190,150,.35)";x.lineWidth=Math.max(.6,r*.18);x.beginPath();x.arc(cx,cy,r*.9,Math.PI*.15,Math.PI*1.1);x.stroke();}
  /* Olympus Mons */
  let g=x.createRadialGradient(78,66,2,85,74,26);g.addColorStop(0,"rgba(230,150,100,.85)");g.addColorStop(.6,"rgba(170,80,40,.6)");g.addColorStop(1,"rgba(120,50,25,0)");x.fillStyle=g;x.beginPath();x.arc(85,74,26,0,7);x.fill();
  x.fillStyle="rgba(80,28,10,.75)";x.beginPath();x.ellipse(85,74,6,5,0,0,7);x.fill();x.strokeStyle="rgba(90,30,12,.5)";x.lineWidth=1.2;x.beginPath();x.arc(85,74,22,Math.PI*.1,Math.PI*.9);x.stroke();
  /* Valles Marineris */
  x.lineCap="round";x.strokeStyle="rgba(60,18,6,.85)";x.lineWidth=6;x.beginPath();x.moveTo(170,112);x.quadraticCurveTo(250,104,330,114);x.stroke();
  x.strokeStyle="rgba(255,180,130,.45)";x.lineWidth=1.4;x.beginPath();x.moveTo(172,108.6);x.quadraticCurveTo(250,100.6,328,110.6);x.stroke();
  x.strokeStyle="rgba(40,10,4,.5)";x.lineWidth=1.2;for(let i=0;i<9;i++){const t=i/8,px=170+t*160,py=112-Math.sin(t*Math.PI)*4;x.beginPath();x.moveTo(px,py);x.lineTo(px+(rnd()-.5)*10,py+5+rnd()*6);x.stroke();}
  /* Tharsis rise and dust streaks */
  x.fillStyle="rgba(255,200,150,.08)";for(let i=0;i<10;i++){x.beginPath();x.ellipse(rnd()*400,20+rnd()*140,20+rnd()*40,3+rnd()*4,-.15,0,7);x.fill();}
  /* polar caps */
  [[260,4,120,18],[200,182,150,14]].forEach(([cx,cy,rx,ry])=>{for(let k=0;k<5;k++){x.fillStyle=`rgba(250,246,240,${.18+k*.14})`;x.beginPath();x.ellipse(cx,cy,rx*(1-k*.12)+(rnd()-.5)*6,ry*(1-k*.1),0,0,7);x.fill();}});
  /* soft shading toward the edges of the globe */
  g=x.createRadialGradient(200,90,60,200,90,240);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(40,8,0,.45)");x.fillStyle=g;x.fillRect(0,0,400,180);
  return mcMars=c.toDataURL("image/jpeg",.9);}
function mapSVG(sel){
  return `<svg class="map" viewBox="0 0 400 180" role="group" aria-label="Map of Mars with five landing sites">
${mcFancy()?`<image href="${mcPaint()}" width="400" height="180" preserveAspectRatio="none"/><circle cx="330" cy="74" r="11" fill="none" stroke="#5a1f0e" stroke-width="2" opacity=".7"/>`:`<rect width="400" height="180" fill="#8a3a1c"/><ellipse cx="260" cy="4" rx="120" ry="18" fill="#f4efe9"/><ellipse cx="200" cy="182" rx="150" ry="14" fill="#e9e1d9"/>
<path d="M0 44 Q100 36 200 48 T400 42" stroke="#a24a26" stroke-width="18" fill="none" opacity=".7"/><path d="M170 112 Q250 104 330 114" stroke="#5a1f0e" stroke-width="7" fill="none"/>
<circle cx="85" cy="74" r="20" fill="#a8502a"/><circle cx="85" cy="74" r="7" fill="#6e2a12"/><circle cx="330" cy="74" r="11" fill="none" stroke="#5a1f0e" stroke-width="3"/>`}
<line x1="0" y1="90" x2="400" y2="90" stroke="#ffffff55" stroke-dasharray="4 5"/><text x="8" y="104" style="font-size:10px">equator</text>
${SITES.map(s=>`<g class="pin${s.id===sel?" on":""}" data-s="${s.id}" tabindex="-1"><circle cx="${s.x}" cy="${s.y}" r="8" fill="#2f6fde"/><text x="${s.x}" y="${s.y<40?s.y+22:s.y-13}" text-anchor="middle" style="paint-order:stroke;stroke:#5a1f0e;stroke-width:3px">${esc(s.n)}</text></g>`).join("")}</svg>`;
}
function sitePick(){
  S.phase="site";saveP();side();
  const sel=S.site;
  $("stage").innerHTML=hud()+`<h2>📍 Pick your landing site</h2><p>Your colony needs <b>water</b> (buried ice), <b>sunlight</b> for solar power, and a <b>safe landing</b>. No site has everything. Compare the data, then choose.</p>
${mapSVG(sel)}
<div class="sites" id="sites">${SITES.map(s=>`<button type="button" data-s="${s.id}" aria-pressed="${s.id===sel}"><span class="big" aria-hidden="true">${s.e}</span><b>${esc(s.n)}</b><small>${esc(s.lat)} · ${esc(s.d)}</small>
<span class="rate">${Object.entries(s.r).map(([k,v])=>`<span>${k}</span><span>${esc(v)}</span>`).join("")}</span></button>`).join("")}</div>
<div id="sfb"></div><div class="row end"><button type="button" id="land" ${sel?"":"disabled"}>Choose this site →</button></div>`;
  const pick=id=>{S.site=id;saveP();sitePick();$("land").focus();};
  $("sites").onclick=e=>{const b=e.target.closest("button[data-s]");if(b)pick(b.dataset.s);};
  document.querySelectorAll("svg.map .pin").forEach(g=>g.onclick=()=>pick(g.dataset.s));
  if(sel){const s=site();
    const note=s.id==="arcadia"?"Great balance of ice, sunlight and a safe landing. Many NASA scientists like this kind of site.":
      s.id==="jezero"?"Lots of sunlight and great science, but your drill will get less water from the deeper ice.":
      s.id==="valles"?"Best sunlight, but almost no ice near the surface, and the rough landing may damage cargo.":
      s.id==="polar"?"Plenty of ice, but solar panels make about half power and winters are extra cold. Expect a hard game.":
      "The air is too thin for parachutes up here, and there is almost no ice. This is the hardest site.";
    $("sfb").innerHTML=`<div class="fb ${s.id==="arcadia"?"ok":s.id==="olympus"?"no":"warn"}"><b>${esc(s.n)}:</b> ${esc(note)} Solar ${r0(s.sun*100)}% · Ice ${r0(s.ice*100)}%</div>`;}
  $("land").onclick=()=>{
    S.siteRight=["arcadia","jezero"].includes(S.site);
    qUI(SITEQ,"site",()=>{cargo();},`<h2>📍 ${esc(site().n)}</h2>`,"Pack the ship →");};
}

/* ---------- Part 1: cargo ---------- */
const mass=()=>ITEMS.reduce((a,it)=>a+(S.cargo[it.id]||0)*it.m,0);
function covered(){const c={};ITEMS.forEach(it=>{if(S.cargo[it.id])it.need.forEach(n=>c[n]=1);});return c;}
function cargoEst(){
  const c=S.cargo,s=site();
  const kw=(c.solar||0)*12*s.sun+(c.nuke?10:0),storm=(c.solar||0)*12*s.sun*.3+(c.nuke?10:0);
  const o2=200+300*(c.tank||0),h2o=300+1000*(c.tank||0),food=12*(c.food||0);
  return {kw,storm,o2,h2o,food};
}
function cargo(){
  S.phase="cargo";saveP();side();
  const m=mass(),cov=covered(),E=cargoEst();
  const over=m>CAP;
  $("stage").innerHTML=hud()+`<h2>📦 Pack the ship</h2><p>Your rocket can carry <b>${CAP} metric tons</b> to Mars. Cover all six needs, and remember: everything must last <b>24 months</b>.</p>
<div class="mass"><div class="pbar"><div class="l"><span><b>Cargo: ${m} of ${CAP} t</b></span><span class="${over?"not":""}" style="color:${over?"var(--no)":"var(--mut)"}">${over?`⚠ ${m-CAP} t too heavy!`:`${CAP-m} t left`}</span></div>
<div class="bar" style="--p:${Math.min(100,m)}%;--c:${over?"#c92a2a":"#c4471b"}"><i></i></div></div>
<div class="needs" aria-label="Colony needs covered">${NEEDS.map(([k,n])=>`<span class="${cov[k]?"y":"n"}">${cov[k]?"✓":"✗"} ${n}</span>`).join("")}</div></div>
<div class="cargo" id="cargo">${ITEMS.map(it=>{const n=S.cargo[it.id]||0;return `<div class="it${it.min?" req":""}"><span class="e" aria-hidden="true">${it.e}</span><div><b>${esc(it.n)}</b> <span class="k">${it.m} t each${it.max>1?`, up to ${it.max}`:""}</span><small>${esc(it.d)}</small></div>
<div class="ctl"><button type="button" data-d="-1" data-i="${it.id}" aria-label="Remove one ${esc(it.n)}" ${n<=(it.min||0)?"disabled":""}>−</button><output aria-live="polite" aria-label="${esc(it.n)} count">${n}</output><button type="button" data-d="1" data-i="${it.id}" aria-label="Add one ${esc(it.n)}" ${n>=it.max?"disabled":""}>+</button></div></div>`;}).join("")}</div>
<h3>What this cargo gives you on Day 1</h3>
<div class="res">
<div class="r"><span class="t">⚡ Power</span><b>${r0(E.kw)} kW</b><small>${r0(E.storm)} kW in a dust storm. Everything on High needs about ${BASE_KW+12+(S.cargo.gh||0)*6+(S.cargo.oxy?10:0)+(S.cargo.drill?8:0)} kW.</small></div>
<div class="r"><span class="t">🫧 Oxygen</span><b>${fmt(E.o2)} kg</b><small>6 people breathe ${CREW*O2_PP} kg a month.</small></div>
<div class="r"><span class="t">💧 Water</span><b>${fmt(E.h2o)} L</b><small>About ${r0(CREW*H2O_PP*.15)} L a month is lost even with recycling, plus 15 L per greenhouse.</small></div>
<div class="r"><span class="t">🥫 Food</span><b>${E.food} packs</b><small>Lasts ${r0(E.food/CREW)} months. 24 months needs ${CREW*MONTHS}, so grow the rest.</small></div></div>
<div id="cfb"></div><div class="row end"><button type="button" class="g" id="back">← Landing site</button><button type="button" id="launch" ${over?"disabled":""}>🚀 Launch!</button></div>`;
  $("cargo").onclick=e=>{const b=e.target.closest("button[data-i]");if(!b||b.disabled)return;const id=b.dataset.i;S.warned=0;S.cargo[id]=Math.max(0,(S.cargo[id]||0)+ +b.dataset.d);
    const y=window.scrollY;cargo();window.scrollTo(0,y);const nb=document.querySelector(`#cargo button[data-i="${id}"][data-d="${b.dataset.d}"]`);(nb&&!nb.disabled?nb:document.querySelector(`#cargo button[data-i="${id}"]:not([disabled])`)||$("launch")).focus();};
  $("back").onclick=sitePick;
  $("launch").onclick=()=>{
    const w=cargoWarn();
    if(w.length&&!S.warned){S.warned=1;$("cfb").innerHTML=`<div class="fb warn"><b class="wt">Mission control is worried:</b><ul class="log">${w.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>Change your cargo, or tap Launch again to go anyway.</div>`;$("cfb").scrollIntoView({block:"nearest"});say("Mission control is worried. "+w.join(" "));return;}
    land();};
}
function cargoWarn(){
  const c=S.cargo,cov=covered(),E=cargoEst(),w=[];
  if(!c.oxy)w.push(c.gh?"There is no oxygen maker. Young plants make only a little oxygen, so the air may run out.":"There is no way to make oxygen. The air will run out in a few months.");
  if(!c.drill)w.push("There is no ice drill. All your water has to come from the tanks and recycling.");
  if(!cov.power||E.kw<25)w.push(`Only ${r0(E.kw)} kW of power. Heaters, life support and the oxygen maker need much more.`);
  if(!c.gh)w.push("No greenhouse. Stored food is all the crew will have.");
  else if(E.food<36)w.push("Very little stored food. Plants take 3 months before the first harvest.");
  if(!c.nuke&&!c.batt)w.push("No nuclear unit and no batteries. A dust storm could leave the colony dark and cold.");
  return w;
}

/* ---------- landing ---------- */
function land(){
  const c=S.cargo,s=site();
  Object.assign(S,{phase:"land",m:1,o2:200+300*(c.tank||0),water:300+1000*(c.tank||0),food:12*(c.food||0),parts:10*(c.parts||0),solar:c.solar||0,
    b:{nuke:c.nuke||0,oxy:c.oxy||0,drill:c.drill||0,recy:c.recy||0,printer:c.printer||0,med:c.med||0,rover:c.rover||0,ins:0,compost:0,robot:0,batt:c.batt||0},
    gh:Array.from({length:c.gh||0},()=>({age:0})),dust:1,morale:80,iceBonus:0,broken:0,tired:0,
    sw:{heat:2,light:c.gh?2:0,oxy:c.oxy?2:0,drill:c.drill?1:0},ev:null,mod:null,act:null});
  S.battCap=5+10*S.b.batt;S.batt=S.battCap;
  let msg="Touchdown! The crew steps out onto the red dust.";
  if(s.land==="rough"){if(S.solar>0){S.solar--;msg="A rough landing on the canyon floor! One solar array was smashed.";}else{S.parts=Math.max(0,S.parts-5);msg="A rough landing on the canyon floor! Some spare parts were lost.";}}
  if(s.land==="thin"){if(S.gh.length){S.gh.pop();msg="The air is so thin that the parachutes barely worked. A greenhouse kit was crushed in the hard landing.";}else if(S.solar>0){S.solar--;msg="The air is so thin that the parachutes barely worked. A solar array was crushed in the hard landing.";}else{S.morale-=15;msg="The air is so thin that the parachutes barely worked. Everyone is shaken.";}}
  S.log.push({m:1,t:`🚀 Landed at ${s.n}. ${msg}`});saveP();
  $("stage").innerHTML=hud()+`<div class="rise"><p class="big" style="text-align:center">🚀</p><h2>Landing at ${esc(s.n)}</h2><p>${esc(msg)}</p>
<p>That was <b>what it takes to start a colony</b>. Now comes the hard part: <b>keeping it going</b> for 24 months until the next ship arrives.</p>
<div class="fb"><b>Each month you will:</b><ol class="log"><li>Deal with whatever Mars throws at you.</li><li>Set the power switches for heat, grow lights, the oxygen maker and the ice drill.</li><li>Build one thing or do one job.</li><li>See what your colony made and used.</li></ol></div></div>
<div class="row end"><button type="button" id="go">Start month 1 →</button></div>`;
  $("go").onclick=monthStart;$("go").focus();side();
}

/* ---------- the colony model ---------- */
function calc(sw,mod,act){
  const s=site(),b=S.b,ngh=S.gh.length;mod=mod||{solarX:1,ghX:1,drillX:1,heatNeed:0};
  const dust=act==="clean"||b.robot?1:S.dust;
  const solarKW=S.solar*12*s.sun*dust*(winter(S.m)?.8:1)*mod.solarX,nukeKW=b.nuke?10:0,gen=solarKW+nukeKW;
  const want={heat:KW.heat[sw.heat],light:ngh?KW.light[sw.light]*ngh:0,oxy:b.oxy?KW.oxy[sw.oxy]:0,drill:b.drill&&!S.broken?KW.drill[sw.drill]:0};
  const demand=BASE_KW+want.heat+want.light+want.oxy+want.drill;
  const f={heat:1,light:1,oxy:1,drill:1},cut=[];let batt=S.batt,bal=gen-demand;
  if(bal>=0)batt=Math.min(S.battCap,batt+bal);
  else if(batt>=-bal)batt+=bal;
  else{let short=-bal-batt;batt=0;
    for(const k of ["light","drill","oxy","heat"]){if(short<=0)break;if(!want[k])continue;const take=Math.min(want[k],short);f[k]=1-take/want[k];short-=take;cut.push(k);}
    if(short>0)cut.push("base");}
  const heatKW=want.heat*f.heat,heatNeed=Math.max(2,10+s.cold+(winter(S.m)?4:0)+mod.heatNeed-3*b.ins),gap=heatNeed-heatKW;
  const cold=gap>.01,freeze=gap>=6;
  const lightF=.3+[0,.35,.7][sw.light]*f.light;
  const F=lightF*mod.ghX*(freeze?0:cold?.5:1)*(b.compost?1.25:1);
  let foodMade=0,o2gh=0;S.gh.forEach(g=>{if(g.age>=3){foodMade+=2*F;o2gh+=25*F;}else o2gh+=8*F;});
  const o2Made=(b.oxy?OXY[sw.oxy]*f.oxy:0)+o2gh,o2Use=CREW*O2_PP;
  const h2oMade=b.drill&&!S.broken?DRILL[sw.drill]*f.drill*Math.min(1.5,s.ice+S.iceBonus)*mod.drillX:0;
  const h2oUse=CREW*H2O_PP*(1-(b.recy?.95:.85))+15*ngh;
  const foodUse=CREW;
  let mor=0;if(freeze)mor-=15;else if(cold)mor-=8;if(foodMade>0)mor+=2;else if(S.m>4)mor-=3;if(cut.includes("base"))mor-=10;
  return {solarKW,nukeKW,gen,demand,want,f,cut,batt,heatKW,heatNeed,cold,freeze,lightF,F,foodMade,o2Made,o2Use,h2oMade,h2oUse,foodUse,mor,dust};
}

/* ---------- Part 2: each month ---------- */
function pickEvent(){
  const m=S.m,ok=e=>!S.used.includes(e.id)&&m>=e.min&&(!e.max||m<=e.max)&&(!e.need||e.need(S));
  const forced=[["soil",2],["dust",16],["cold",9],["leak",5]].find(([id,at])=>m>=at&&ok(EVENTS.find(e=>e.id===id))&&(id!=="soil"||m===2));
  if(forced)return forced[0];
  if(m<2||Math.random()>.7)return null;
  const el=EVENTS.filter(e=>ok(e)&&!["dust","cold"].includes(e.id)||(e.id==="dust"&&ok(e)&&m>=12)||(e.id==="cold"&&ok(e)));
  return el.length?el[Math.floor(Math.random()*el.length)].id:null;
}
function monthStart(){
  S.phase="month";S.act=null;
  if(S.evFor!==S.m){S.evFor=S.m;S.ev=pickEvent();S.evDone=0;S.evMsg="";S.mod={solarX:1,ghX:1,drillX:1,heatNeed:0};if(S.ev)S.used.push(S.ev);}
  saveP();side();
  if(!S.ev||S.evDone){plan();return;}
  const E=EVENTS.find(e=>e.id===S.ev);
  qUI(E.q,"e"+E.id,first=>{
    S.evMsg=(first?E.ok:E.no)(S,S.mod);S.evOk=first;S.evDone=1;S.morale=Math.max(0,Math.min(100,S.morale));S.o2=Math.max(0,S.o2);S.water=Math.max(0,S.water);S.parts=Math.max(0,S.parts);
    S.log.push({m:S.m,t:`${E.e} ${E.t}: ${S.evMsg}`});saveP();
    $("stage").innerHTML=hud()+`<div class="ev"><span class="big" aria-hidden="true">${E.e}</span><div><h2>${esc(E.t)}</h2><div class="fb ${first?"ok":"warn"}">${first?"<b class=\"okt\">You knew the science!</b>":"<b class=\"wt\">You got it on a later try.</b>"} ${esc(S.evMsg)}</div></div></div><div class="row end"><button type="button" id="go">Plan month ${S.m} →</button></div>`;
    $("go").onclick=plan;$("go").focus();say(S.evMsg);
  },`<div class="ev"><span class="big" aria-hidden="true">${E.e}</span><div><h2>Month ${S.m}: ${esc(E.t)}</h2><p>${esc(E.txt)}</p><p class="k">Answer right on the first try for the best outcome.</p></div></div>`);
}
function resCard(icon,name,val,unit,d,cls){
  const dd=r0(d),lasts=d<0?Math.floor(val/-d):null;
  const low=d<0&&lasts<3;
  return `<div class="r${low?" low":""}"><span class="t">${icon} ${name}</span><b>${fmt(val)} ${unit}</b><span class="d ${dd>0?"up":dd<0?"dn":""}">${dd>0?"+":""}${fmt(dd)} ${unit} this month</span><small>${d<0?(lasts<1?"⚠ Runs out this month!":`Lasts about ${lasts} month${lasts===1?"":"s"}`):"Holding steady or growing"}</small></div>`;
}
function plan(){
  S.phase="plan";
  if(!S.snap||S.snap.m!==S.m){const c=JSON.parse(JSON.stringify(S));delete c.snap;S.snap=c;}
  saveP();side();
  const C=calc(S.sw,S.mod,S.act),b=S.b;
  const tired=S.tired;
  const swRow=(k,icon,name,note,dis)=>`<div class="swr"><div><b>${icon} ${name}</b><small>${note}</small></div><div class="seg" role="group" aria-label="${name}">${LV.map((l,i)=>`<button type="button" data-k="${k}" data-v="${i}" aria-pressed="${S.sw[k]===i}" ${dis?"disabled":""}>${l}</button>`).join("")}</div></div>`;
  const heatNote=`Uses ${KW.heat[S.sw.heat]} kW. Needs ${r0(C.heatNeed)} kW to stay warm this month${b.ins?` (soil cover saves ${3*b.ins} kW)`:""}.`;
  const used=C.demand,pct=Math.min(100,used/Math.max(1,C.gen)*100);
  const can=x=>{const n=x.id==="gh"?S.gh.length:x.id==="solar"?S.solar:x.id==="ins"?b.ins:x.id==="batt"?b.batt:b[x.id]||0;
    if(x.id==="fix")return S.broken?"":"Nothing is broken";if(n>=x.max)return "Already built";if(x.id==="recy"&&b.recy)return "Already built";
    const cost=bCost(x);if(S.parts<cost)return `Needs ${cost} parts`;if(tired)return "Crew too tired";return "";};
  $("stage").innerHTML=hud()+`<h2>Month ${S.m}: plan the colony</h2>${S.evMsg?`<p class="k">${esc(EVENTS.find(e=>e.id===S.ev).e)} ${esc(S.evMsg)}</p>`:""}
<h3>Supplies (if you run the month this way)</h3>
<div class="res">${resCard("🫧","Oxygen",S.o2,"kg",C.o2Made-C.o2Use)}${resCard("💧","Water",S.water,"L",C.h2oMade-C.h2oUse)}${resCard("🥫","Food",S.food,"packs",C.foodMade-C.foodUse)}
<div class="r${C.batt<=0&&C.cut.length?" low":""}"><span class="t">🔋 Battery</span><b>${r0(S.batt)} / ${S.battCap}</b><span class="d ${C.batt>S.batt?"up":C.batt<S.batt?"dn":""}">${C.batt>=S.batt?"+":""}${r0(C.batt-S.batt)} this month</span><small>${C.cut.length?"⚠ Not enough power! Some systems will shut off.":"Stores extra power"}</small></div></div>
${C.freeze?`<div class="fb no"><b class="not">❄️ Dangerously cold!</b> The heaters give ${r0(C.heatKW)} kW but the habitat needs ${r0(C.heatNeed)} kW. Plants will freeze and the crew will suffer.</div>`:C.cold?`<div class="fb warn"><b class="wt">🥶 Too cold.</b> Heaters give ${r0(C.heatKW)} kW, but the habitat needs ${r0(C.heatNeed)} kW. Plants grow half as much and spirits drop.</div>`:""}
<h3>⚡ Power switches</h3>
<div class="pbar"><div class="l"><span>Making <b>${r0(C.gen)} kW</b> (☀️ ${r0(C.solarKW)}${b.nuke?` + ⚛️ ${C.nukeKW}`:""})${C.dust<.99?` · panels ${r0(C.dust*100)}% clean`:""}</span><span>Using <b>${r0(used)} kW</b></span></div><div class="bar" style="--p:${pct}%;--c:${used>C.gen?"#c92a2a":"#d99a00"}"><i></i></div><span class="k">Life support always uses ${BASE_KW} kW. ${used>C.gen?(C.cut.length?`Short on power: ${C.cut.filter(x=>x!=="base").map(x=>({light:"grow lights",drill:"ice drill",oxy:"oxygen maker",heat:"heaters"}[x])).join(", ")} will be cut.`:"Using more than you make, so the battery drains."):"Extra power charges the battery."}</span></div>
<div class="sw" id="sw">
${swRow("heat","🔥","Heaters",heatNote)}
${swRow("light","💡","Grow lights",S.gh.length?`Uses ${KW.light[S.sw.light]} kW per greenhouse (${S.gh.length}). Plants get ${r0(C.lightF*100)}% of the light they need.`:"No greenhouses yet.",!S.gh.length)}
${swRow("oxy","🫧","Oxygen maker",b.oxy?`Uses ${KW.oxy[S.sw.oxy]} kW. Makes ${OXY[S.sw.oxy]} kg of oxygen from CO₂.`:"You didn't bring one.",!b.oxy)}
${swRow("drill","⛏️","Ice drill",!b.drill?"You didn't bring one.":S.broken?"Broken! Repair it below.":`Uses ${KW.drill[S.sw.drill]} kW. Digs up about ${r0(DRILL[S.sw.drill]*Math.min(1.5,site().ice+S.iceBonus)*S.mod.drillX)} L of water.`,!b.drill||S.broken)}
</div>
<h3>🛠️ One job this month</h3>${tired?`<p class="k">😩 Spirits are low, so the crew is too tired to build this month. Free jobs are still OK.</p>`:""}
<div class="builds" id="builds">${BUILDS.filter(x=>x.id!=="fix"||S.broken).map(x=>{const why=can(x);return `<button type="button" data-a="${x.id}" aria-pressed="${S.act===x.id}" ${why?"disabled":""}><b>${x.e} ${esc(x.n)}</b><small>🧰 ${bCost(x)} parts · ${esc(x.d)}${why?` <b>(${esc(why)})</b>`:""}</small></button>`;}).join("")}
${ACTS.map(x=>{const dis=x.id==="explore"&&!b.rover;return `<button type="button" data-a="${x.id}" aria-pressed="${S.act===x.id}" ${dis?"disabled":""}><b>${x.e} ${esc(x.n)}</b><small>${esc(x.d)}${dis?" <b>(Needs a rover)</b>":""}</small></button>`;}).join("")}</div>
<div class="row end"><span class="k">${S.act?`Job: ${esc((BUILDS.find(x=>x.id===S.act)||ACTS.find(x=>x.id===S.act)).n)}`:"No job picked"}</span><button type="button" id="run">▶ Run month ${S.m}</button></div>`;
  $("sw").onclick=e=>{const t=e.target.closest("button[data-k]");if(!t||t.disabled)return;S.sw[t.dataset.k]=+t.dataset.v;const k=t.dataset.k,v=t.dataset.v;keep(()=>plan(),`#sw button[data-k="${k}"][data-v="${v}"]`);};
  $("builds").onclick=e=>{const t=e.target.closest("button[data-a]");if(!t||t.disabled)return;S.act=S.act===t.dataset.a?null:t.dataset.a;const a=t.dataset.a;keep(()=>plan(),`#builds button[data-a="${a}"]`);};
  $("run").onclick=runMonth;
}
function keep(fn,sel){const y=window.scrollY;fn();window.scrollTo(0,y);const el=document.querySelector(sel);if(el)el.focus();}
const bCost=x=>x.id==="ins"&&S.b.printer?x.cp:x.c;

function runMonth(){
  const C=calc(S.sw,S.mod,S.act),b=S.b,lines=[],m=S.m;
  /* job */
  let job="";const B=BUILDS.find(x=>x.id===S.act);
  if(B){S.parts-=bCost(B);
    if(B.id==="gh"){S.gh.push({age:-1});job="🌱 A new greenhouse is up and planted. First harvest in 3 months.";}
    else if(B.id==="solar"){S.solar++;job="☀️ A new solar array is set up for next month.";}
    else if(B.id==="ins"){b.ins++;job=`🧱 Soil layer ${b.ins} is on the habitat. Heat loss and radiation go down.`;}
    else if(B.id==="compost"){b.compost=1;job="🪱 The compost bioreactor is running. Decomposers recycle waste into plant nutrients.";}
    else if(B.id==="recy"){b.recy=1;job="♻️ The water recycler now recycles 95% of used water.";}
    else if(B.id==="batt"){b.batt++;S.battCap+=10;job="🔋 Extra battery bank installed (+10 storage).";}
    else if(B.id==="robot"){b.robot=1;job="🤖 The dust-cleaning robot will keep the panels clean.";}
    else if(B.id==="fix"){S.broken=0;job="🔧 The ice drill is fixed.";}}
  else if(S.act==="clean"){S.dust=1;job="🧹 The crew scrubbed the solar panels clean.";}
  else if(S.act==="rest"){S.morale+=8;job="📞 Rest day and video calls home. Spirits go up.";}
  else if(S.act==="explore"){S.morale+=3;
    if(S.iceBonus<.4&&site().ice<1.2&&Math.random()<.5){S.iceBonus+=.2;job="🚙 The rover found a richer ice patch! The drill gets 20% more water from now on.";}
    else{S.parts+=3;job="🚙 The rover found iron-rich rocks for the 3D printer. +3 spare parts.";}}
  /* supplies */
  S.batt=C.batt;S.o2+=C.o2Made-C.o2Use;S.water+=C.h2oMade-C.h2oUse;S.food+=C.foodMade-C.foodUse;
  S.grown+=C.foodMade;S.eaten+=C.foodUse;S.made.o2+=C.o2Made;S.made.h2o+=C.h2oMade;
  S.morale=Math.max(0,Math.min(100,S.morale+C.mor));
  if(b.printer){S.parts+=2;}
  if(!b.robot&&S.act!=="clean")S.dust=Math.max(.6,S.dust-.05);
  /* greenhouses grow; freezing kills mature plants */
  if(C.freeze)S.gh.forEach(g=>{if(g.age>0)g.age=0;});
  S.gh.forEach(g=>g.age++);
  /* report */
  lines.push(`⚡ Made ${r0(C.gen)} kW, used ${r0(C.demand)} kW.${C.cut.length?` Not enough power, so ${C.cut.filter(x=>x!=="base").map(x=>({light:"grow lights",drill:"the ice drill",oxy:"the oxygen maker",heat:"the heaters"}[x])).join(", ")} lost power.`:""}`);
  lines.push(`🫧 Oxygen: made ${r0(C.o2Made)} kg${S.gh.length?" (plants helped)":""}, the crew breathed ${C.o2Use} kg.`);
  lines.push(`💧 Water: dug up ${r0(C.h2oMade)} L, lost ${r0(C.h2oUse)} L after recycling.`);
  lines.push(`🥫 Food: harvested ${Math.round(C.foodMade*10)/10} packs, ate ${C.foodUse}.`);
  if(C.freeze)lines.push("❄️ It was far too cold. The plants froze and had to be replanted.");else if(C.cold)lines.push("🥶 The habitat was too cold. Plants grew slowly and the crew was miserable.");
  if(job)lines.push(job);
  if(b.printer)lines.push("🖨️ The 3D printer made 2 spare parts.");
  const H={m,o2:r0(S.o2),h2o:r0(S.water),food:Math.round(S.food*10)/10,mor:r0(S.morale),u:[C.o2Made,C.o2Use,C.h2oMade,C.h2oUse,C.foodMade,C.foodUse]};
  S.hist.push(H);S.last=H;
  /* fail? */
  const why=[];
  if(S.o2<0)why.push("o2");if(S.water<0)why.push("h2o");if(S.food<0)why.push("food");
  if(why.length){S.failWhy=why;S.phase="fail";S.log.push({m,t:"🚨 The colony ran out of "+why.map(w=>({o2:"oxygen",h2o:"water",food:"food"}[w])).join(" and ")+"."});GS.run(`Mars Colony: ran out of supplies in month ${m}`);saveP();fail(why,lines);return;}
  S.tired=S.morale<35?1:0;
  S.log.push({m,t:`📅 Month ${m} done.${job?" "+job:""}`});if(S.log.length>40)S.log=S.log.slice(-40);
  S.m++;S.snap=null;
  if(S.m>MONTHS){S.phase="end";saveP();end(lines);return;}
  S.phase="month";saveP();
  $("stage").innerHTML=hud().replace(`Month ${S.m} of`,`Month ${m} of`)+`<h2>Month ${m} report</h2><ul class="log">${lines.map(l=>`<li>${esc(l)}</li>`).join("")}</ul>
${S.tired?`<div class="fb warn"><b class="wt">😩 Spirits are low (${r0(S.morale)}).</b> The crew can only do free jobs next month. Try a rest day, fresh food from the greenhouse and a warm habitat.</div>`:""}
${m===12?`<div class="fb ok"><b class="okt">🎉 One Earth year on Mars!</b> Halfway to the next ship.</div>`:""}
<div class="row end"><button type="button" id="go">Month ${S.m} →</button></div>`;
  $("go").onclick=monthStart;$("go").focus();say(`Month ${m} done. `+lines.slice(0,4).join(" "));side();
}

function fail(why,lines){
  side();
  const W={o2:["🫧","oxygen","Each person breathes about 25 kg of oxygen a month, and Mars air has almost none. Keep the oxygen maker on High, and add greenhouses: photosynthesis turns the crew's CO₂ back into oxygen."],
    h2o:["💧","water","Water is lost every month even with recycling. Run the ice drill (it works best at a site with shallow ice), upgrade the recycler, and catch condensation."],
    food:["🥫","food","Stored food runs out. Plants need 3 months to grow, so build greenhouses early, keep the grow lights and heat on, and add compost."]};
  $("stage").innerHTML=hud()+`<h2>🚨 Emergency in month ${S.m}!</h2>${lines?`<ul class="log">${lines.map(l=>`<li>${esc(l)}</li>`).join("")}</ul>`:""}
${why.map(w=>`<div class="fb no"><b class="not">${W[w][0]} The colony ran out of ${W[w][1]}.</b> ${esc(W[w][2])}</div>`).join("")}
<p>Mission control orders the crew into the return capsule. That's how real missions learn: figure out what went wrong and try again.</p>
<div class="row"><button type="button" id="rw">⏪ Go back to the start of month ${S.m}</button><button type="button" class="g" id="nw">Start a new colony</button></div><p class="k">Going back counts as a rewind. Rewinds used: ${S.rew}</p>`;
  $("rw").onclick=()=>{const snap=S.snap;const keep_={first:S.first,right:S.right,tot:S.tot,rew:S.rew+1};S=Object.assign(JSON.parse(JSON.stringify(snap)),keep_);S.snap=snap;S.phase="plan";saveP();plan();};
  $("nw").onclick=newGame;$("rw").focus();say("Emergency. The colony ran out of "+why.map(w=>W[w][1]).join(" and "));
}

function end(lines){
  const six=S.hist.slice(-6),sum=i=>six.reduce((a,h)=>a+(h.u?h.u[i]:0),0);
  const SF={o2:sum(0)>=sum(1),h2o:sum(2)>=sum(3),food:sum(5)?sum(4)/sum(5):0};
  const sur=1,self=SF.o2&&SF.h2o&&SF.food>=.75?1:0,sci=S.tot&&S.right/S.tot>=.8?1:0,st=sur+self+sci;
  P.best=Math.max(P.best||0,st);P.wins=(P.wins||0)+1;
  GS.run(`Mars Colony: survived ${MONTHS} months, ${st}/3 stars`);
  saveP();side();
  const grownPct=S.eaten?r0(100*S.grown/S.eaten):0;
  $("stage").innerHTML=`<div class="rise"><p class="big" style="text-align:center">🛸</p><h2>The next ship has landed!</h2>
<p>Your six colonists kept the colony alive for <b>24 months</b> at ${esc(site().n)}. Six new colonists are stepping off the ship.</p>
<p class="stars" style="font-size:34px;text-align:center" aria-label="${st} of 3 stars">${ST_(st)}</p>
<ul class="log">
<li>${sur?"⭐":"☆"} <b>Survivor:</b> kept the crew alive for 24 months${S.rew?` (with ${S.rew} rewind${S.rew>1?"s":""})`:""}.</li>
<li>${self?"⭐":"☆"} <b>Self-sufficient:</b> over the last 6 months the colony made all its own oxygen and water and grew at least 75% of its food. (Oxygen ${SF.o2?"✓":"✗"}, water ${SF.h2o?"✓":"✗"}, food ${r0(SF.food*100)}%)</li>
<li>${sci?"⭐":"☆"} <b>Mars scientist:</b> answered 80% of questions right on the first try (${S.right} of ${S.tot}).</li></ul>
<h3>Your colony by the numbers</h3><ul class="log"><li>🥔 Grew ${r0(S.grown)} meal packs, ${grownPct}% of all food eaten.</li><li>🫧 Made ${fmt(S.made.o2)} kg of oxygen.</li><li>💧 Dug up ${fmt(S.made.h2o)} L of water.</li><li>🌱 ${S.gh.length} greenhouse${S.gh.length===1?"":"s"}, ☀️ ${S.solar} solar array${S.solar===1?"":"s"}${S.b.nuke?", ⚛️ nuclear unit":""}, 🧱 ${S.b.ins} soil layer${S.b.ins===1?"":"s"}.</li></ul>
<div class="fb"><b>What it takes to keep a colony going:</b> a closed loop. The crew breathes out CO₂, plants use it with water and light to make food and oxygen, decomposers return waste to the soil, and recyclers clean the water. Every loop you close means less has to come from Earth.</div></div>
<p class="k">🚀 Next: design and drive a rover in the <a href="/virtual-labs/mars-rover/">Mars Rover Mission</a> game.</p>
<div class="row"><button type="button" id="again">🚀 Start a new colony</button><button type="button" class="g" id="m">Menu</button></div>`;
  $("again").onclick=newGame;$("m").onclick=()=>{P.game=null;S=null;saveP();menu();};$("again").focus();
}

/* ---------- side panel ---------- */
function side(){
  const s=$("side");
  const teach=`<details><summary>For teachers</summary>
<p><b>8.ESS1.3</b> (scale properties of solar system objects) and <b>8.ESS1.2</b>: the briefing data, sunlight, air, radiation, radio delay. <b>7.ESS3.1</b>: resources are unevenly spread (ice by latitude, landing site). <b>7.LS1.6 / 7.LS1.7</b>: photosynthesis and respiration in the greenhouse loop. <b>5.LS2.1 / 5.LS1.1 / 5.PS3.1</b>: matter cycling with decomposers, where plant mass and food energy come from. <b>6.PS3.3</b>: heaters and insulation. Also 6.ESS2.4, 7.PS1.5, 7.ESS3.3, 8.PS2.4 in events.</p>
<p>Part 1 takes about 15 minutes. Part 2 is about 20 to 30 minutes and saves on the device, so students can finish next class. Scores save to your results sheet when students are signed in.</p></details>`;
  if(!S||!S.phase){s.innerHTML=`<h3>What a colony needs</h3><ul class="log"><li>🫧 <b>Air</b> to breathe</li><li>💧 <b>Water</b> to drink and grow plants</li><li>🥫 <b>Food</b></li><li>⚡ <b>Power</b> for everything</li><li>🏠 <b>Shelter</b> from thin air and radiation</li><li>🔥 <b>Heat</b> on a frozen planet</li></ul>
<p class="k">Starting a colony means bringing all of this. Keeping it going means making it on Mars.</p>${teach}`;return;}
  if(S.phase==="brief"&&S.readFacts){s.innerHTML=`<h3>🔴 Mars data</h3><ul class="log">${FACTS.map(f=>`<li><b>${esc(f[0])}:</b> ${esc(f[2])}</li>`).join("")}</ul>`;return;}
  if(S.phase==="brief"){s.innerHTML=`<h3>Why the briefing?</h3><p class="k">Every plan for Mars starts with how Mars is different from Earth: farther from the Sun, colder, thin air, weaker gravity, and very far away.</p>${teach}`;return;}
  if(S.phase==="site"){s.innerHTML=`<h3>Choosing a site</h3><ul class="log"><li><b>Ice</b> lasts where it stays cold: away from the equator and under the soil.</li><li><b>Sunlight</b> is strongest near the equator.</li><li><b>Landing:</b> low, flat ground has a bit more air for parachutes.</li></ul><p class="k">Real NASA teams weigh the same trade-offs.</p>`;return;}
  if(S.phase==="cargo"){s.innerHTML=`<h3>Each month, 6 colonists use</h3><ul class="log"><li>🫧 ${CREW*O2_PP} kg of oxygen</li><li>💧 ${CREW*H2O_PP} L of water (most is recycled)</li><li>🥫 ${CREW} meal packs</li><li>⚡ ${BASE_KW} kW for life support, plus heaters</li></ul><p class="k">Heavy things cost cargo space that could have been food. Things that <b>make</b> supplies (an oxygen maker, an ice drill, greenhouses) pay off over 24 months.</p><p class="k">📍 ${esc(site().n)}: solar ${r0(site().sun*100)}%, ice ${r0(site().ice*100)}%.</p>`;return;}
  const b=S.b||{};
  const mo=Array.from({length:MONTHS},(_,i)=>`<i class="${i+1<S.m?"d":i+1===S.m?"c":""}" title="Month ${i+1}"></i>`).join("");
  s.innerHTML=`<h3>📍 ${esc(site().n)}</h3><div class="months" aria-label="Month ${Math.min(S.m,MONTHS)} of ${MONTHS}">${mo}</div>
<h3 style="margin-top:8px">Your colony's loops</h3>${CYCLE}
<p class="k">🌱 ${S.gh.length} greenhouse${S.gh.length===1?"":"s"}${S.gh.length?` (${S.gh.filter(g=>g.age>=3).length} growing food)`:""} · ☀️ ${S.solar} solar${b.nuke?" · ⚛️ nuclear":""} · 🔋 ${b.batt} batter${b.batt===1?"y":"ies"}${b.ins?` · 🧱 ${b.ins} soil layer${b.ins>1?"s":""}`:""}${b.compost?" · 🪱 compost":""}${b.recy?" · ♻️ 95% recycler":""}${b.robot?" · 🤖 robot":""}${b.printer?" · 🖨️ printer":""}${b.med?" · 🩺 medical bay":""}${b.rover?" · 🚙 rover":""}</p>
<details><summary>Colony log</summary><ul class="log">${S.log.slice(-10).reverse().map(l=>`<li>${esc(l.t)}</li>`).join("")}</ul></details>
<details><summary>Tips</summary><ul class="log"><li>Each greenhouse feeds 2 people and makes 25 kg of oxygen a month once it is grown.</li><li>Winter (months 7 to 11) is colder and darker. Soil cover cuts the heat you need.</li><li>A battery helps you get through busy months and dust storms.</li><li>Dust builds up on panels. Clean them or build a robot.</li></ul></details>${teach}`;
}

menu();

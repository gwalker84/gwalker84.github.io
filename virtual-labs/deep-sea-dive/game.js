/* Deep Sea Dive game logic. Data (ZONES, HULLS, A, D, CHART) is in data.js. */
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const say=t=>{$("say").textContent="";setTimeout(()=>{$("say").textContent=t;},30);};
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt=n=>Math.round(n).toLocaleString("en-US");
const ST_=s=>"★".repeat(s)+"☆".repeat(3-s);
const ZN=Object.fromEntries(ZONES.map(z=>[z.id,z]));
const DI=Object.fromEntries(D.map((d,i)=>[d.id,i]));

let P={stars:{},logs:{},guide:{},chart:false};try{P=Object.assign(P,JSON.parse(localStorage.getItem("deepSeaDive1"))||{});}catch(e){}
function saveP(){try{localStorage.setItem("deepSeaDive1",JSON.stringify(P));}catch(e){}}
let cur=null;
const GS=MWGame({name:"Deep Sea Dive",key:"dsd",area:"sci",site:"Science Lab",
  where:()=>cur?`${D[cur.di].n}, ${cur.phase==="dive"?fmt(stop().d)+" m":cur.phase}`:"Dive menu",
  notes:()=>Object.keys(P.logs).filter(k=>P.logs[k]).map(k=>`Captain's log, ${D[DI[k]].n}: ${P.logs[k]}`).join("\n")});
GS.box($("save"));
const totalStars=()=>Object.values(P.stars).reduce((a,b)=>a+b,0);

/* ---------- ocean physics ---------- */
const pressure=d=>1+d/10;
const lightPct=d=>100*Math.exp(-0.023*d);
function lightTxt(d){const p=lightPct(d);
  if(d>=1000)return "0% (no sunlight)";if(p>=10)return Math.round(p)+"%";if(p>=1)return p.toFixed(1)+"%";if(p>=0.01)return p.toFixed(2)+"%";return "under 0.01% (faint blue)";}
const COLORS=[["Red","#e03131",15],["Orange","#f08c00",50],["Yellow","#f2c200",100],["Green","#2f9e44",200],["Blue","#1c7ed6",1000]];
const SURF={sun:25,twi:15,mid:27,vent:26,aby:22,had:29};
function tempAt(d){const s=SURF[D[cur.di].id];if(d<=50)return s;if(d<=1000)return 4.5+(s-4.5)*Math.exp(-(d-50)/250);return 4.5-2.5*(1-Math.exp(-(d-1000)/2000));}
const psi=atm=>fmt(atm*14.7);
function lightestSafe(goal){return HULLS.find(h=>h.r>=goal).id;}
const BG=[[0,[94,196,239]],[20,[58,166,221]],[60,[35,132,196]],[120,[23,103,166]],[200,[15,79,138]],[400,[10,54,104]],[700,[6,34,74]],[1000,[2,13,34]],[2000,[1,6,15]]];
function bgAt(d){for(let i=1;i<BG.length;i++){if(d<=BG[i][0]){const [d0,c0]=BG[i-1],[d1,c1]=BG[i],t=(d-d0)/(d1-d0);return "rgb("+c0.map((v,k)=>Math.round(v+(c1[k]-v)*t)).join(",")+")";}}return "rgb(1,6,15)";}
function tint(hex,d){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;
  const f=[Math.exp(-d/12),Math.exp(-d/90),Math.exp(-d/250)].map(x=>.12+.88*x);
  return "rgb("+[r*f[0],g*f[1],b*f[2]].map(v=>Math.round(v)).join(",")+")";}

/* ---------- animal drawings (local box about -60..60 by -40..40, facing left) ---------- */
const eye=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x-r*.3}" cy="${y}" r="${r*.55}" fill="#111"/>`;
const fish=(c,h,len)=>`<path d="M${-len} 0 Q${-len*.4} ${-h} ${len*.6} -2 L${len} ${-h*.75} L${len*.88} 0 L${len} ${h*.75} L${len*.6} 2 Q${-len*.4} ${h} ${-len} 0Z" fill="${c}"/>`;
const glowDot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c||"#7df9ff"}" filter="url(#gl)"/>`;
function art(id,c,mode){const G=mode==="glow";switch(A[id].art){
 case "phyto":{let s="";[[-40,-10],[-20,8],[0,-14],[18,6],[36,-6],[-8,20],[28,22],[-30,22],[44,14],[8,-28]].forEach(([x,y],i)=>{s+=i%2?`<circle cx="${x}" cy="${y}" r="5" fill="${c}" opacity=".85"/>`:`<rect x="${x-7}" y="${y-3}" width="14" height="6" rx="3" fill="${c}" opacity=".85" transform="rotate(${i*37} ${x} ${y})"/>`;});return s;}
 case "copepod":{let s="";[[-34,-8],[-6,10],[22,-12],[40,12],[-24,20]].forEach(([x,y])=>{s+=`<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="${c}"/><path d="M${x-6} ${y-2} l-10 -8 M${x-6} ${y+1} l-10 8" stroke="${c}" stroke-width="1.5"/>`;});return s;}
 case "turtle":return `<ellipse cx="6" cy="0" rx="36" ry="22" fill="${c}"/><path d="M-12 -10 L6 -18 L24 -10 L24 10 L6 18 L-12 10Z" fill="none" stroke="#2f3f1f" stroke-width="2" opacity=".6"/><circle cx="-38" cy="-2" r="11" fill="#8a9a5a"/>${eye(-42,-5,3)}<ellipse cx="-10" cy="-24" rx="18" ry="6" fill="#8a9a5a" transform="rotate(-25 -10 -24)"/><ellipse cx="-10" cy="24" rx="18" ry="6" fill="#8a9a5a" transform="rotate(25 -10 24)"/><ellipse cx="38" cy="16" rx="10" ry="5" fill="#8a9a5a"/>`;
 case "tuna":return `${fish(c,20,55)}<path d="M-55 0 Q-20 18 33 2 Z" fill="#c9d1d9"/><path d="M-5 -16 L8 -30 L14 -14Z" fill="#f2c200"/>${eye(-44,-3,3.5)}`;
 case "moonjelly":return `<path d="M-34 6 Q-34 -34 0 -34 Q34 -34 34 6 Q0 0 -34 6Z" fill="${c}" opacity=".55" stroke="#fff" stroke-opacity=".7"/>${[-14,-4,6,16].map(x=>`<circle cx="${x}" cy="-12" r="5" fill="none" stroke="#b197fc" stroke-width="2.5"/>`).join("")}<path d="M-30 6 q2 14 -2 26 M-12 4 q2 16 -2 28 M6 4 q-2 16 2 28 M24 5 q2 14 -2 26" stroke="#fff" stroke-opacity=".6" fill="none"/>`;
 case "hatchet":{const dots=[-28,-18,-8,2,12,22].map(x=>G?glowDot(x,16,3,"#74c0fc"):`<circle cx="${x}" cy="16" r="2.5" fill="#74c0fc"/>`).join("");
  return G?dots:`<path d="M-34 -6 Q-20 -30 10 -24 L30 -6 L44 -14 L40 2 L44 16 L28 8 Q0 26 -34 6Z" fill="${c}"/>${dots}${eye(-24,-8,6)}`;}
 case "lantern":{const pts=[[-34,2],[-24,6],[-14,8],[-4,7],[6,6],[16,4],[-20,-4],[0,-2],[22,-1]];
  return (G?"":`${fish(c,13,40)}${eye(-32,-3,4)}`)+pts.map(([x,y])=>G?glowDot(x,y,2.6,"#9ff7ff"):`<circle cx="${x}" cy="${y}" r="2" fill="#9ff7ff"/>`).join("");}
 case "snowclump":{let s="";[[-40,-20],[-22,4],[-4,-26],[10,14],[28,-10],[44,20],[-36,22],[18,-30],[0,30],[38,-28]].forEach(([x,y],i)=>{s+=`<path d="M${x} ${y} l4 -3 l3 4 l-2 4 l-5 -1Z" fill="${c}" opacity=".9" transform="rotate(${i*40} ${x} ${y})"/>`;});return s;}
 case "barreleye":return `${fish(c,14,44)}<ellipse cx="-26" cy="-14" rx="16" ry="12" fill="#cfe8ff" fill-opacity=".18" stroke="#cfe8ff" stroke-opacity=".8"/><rect x="-33" y="-20" width="6" height="11" rx="3" fill="#69db7c"/><rect x="-23" y="-20" width="6" height="11" rx="3" fill="#69db7c"/>`;
 case "shrimp":return `<path d="M-30 -6 Q-10 -24 16 -12 Q34 -2 30 18 Q22 6 8 4 Q-10 2 -30 6Z" fill="${c}"/>${[-18,-8,2,12].map(x=>`<path d="M${x} 4 l-3 12" stroke="${c}" stroke-width="2"/>`).join("")}<path d="M-30 -4 Q-60 -26 -70 -34 M-30 -2 Q-58 -14 -72 -14" stroke="${c}" stroke-width="1.5" fill="none"/>${eye(-24,-6,3)}`;
 case "sword":return `${fish(c,16,55)}<path d="M-55 -1 L-100 -3 L-55 2Z" fill="${c}"/><path d="M-20 -12 L-8 -36 L4 -12Z" fill="${c}"/><path d="M-55 2 Q-20 14 30 2Z" fill="#9aa3ad"/>${eye(-44,-3,4)}`;
 case "atolla":{const ring=[...Array(12)].map((_,i)=>{const a=i*Math.PI/6,x=Math.cos(a)*30,y=Math.sin(a)*8;return G?glowDot(x,y,3.6,"#4dabf7"):`<circle cx="${x}" cy="${y}" r="2.5" fill="#4dabf7"/>`;}).join("");
  return G?ring:`<ellipse cx="0" cy="0" rx="34" ry="10" fill="${c}" opacity=".9"/><path d="M-22 -2 Q0 -26 22 -2Z" fill="${c}"/>${ring}<path d="M-30 6 q-4 18 -12 28 M30 6 q4 18 12 28" stroke="${c}" fill="none" stroke-width="2"/>`;}
 case "whale":return `<path d="M-90 -30 Q-96 -30 -96 -18 L-96 16 Q-96 30 -80 30 L20 24 Q70 16 120 0 L120 -4 Q70 -26 20 -34 Z" fill="${c}"/><path d="M-96 18 L-40 18" stroke="#33373d" stroke-width="3"/>${eye(-30,4,3)}`;
 case "angler":{const lure=G?glowDot(-46,-36,6,"#a5f3fc")+glowDot(-46,-36,2.5,"#fff"):`<circle cx="-46" cy="-36" r="5" fill="#a5f3fc"/>`;
  return G?lure:`<path d="M-30 0 Q-30 -30 4 -28 Q34 -24 36 0 Q34 24 4 28 Q-30 30 -30 0Z" fill="${c}"/><path d="M34 0 L54 -16 L50 0 L54 16Z" fill="${c}"/><path d="M-30 -6 L-10 4 L-30 12Z" fill="#111"/>${[-27,-22,-17,-12].map(x=>`<path d="M${x} -4 l2 6 l2 -6" fill="#fff"/>`).join("")}<path d="M-14 -26 Q-30 -48 -46 -36" stroke="${c}" stroke-width="2.5" fill="none"/>${lure}${eye(-8,-12,3)}`;}
 case "gulper":return `<path d="M-30 -24 L-58 2 L-30 22 L-10 4 Q20 0 60 6 Q90 10 110 2 Q90 14 60 12 Q20 10 -10 10Z" fill="${c}" stroke="#55504b"/><path d="M-30 -24 L-10 4" stroke="#55504b"/>${eye(-16,-4,2)}`;
 case "fangtooth":return `<path d="M-34 -4 Q-30 -28 0 -24 Q26 -18 34 -2 L52 -14 L48 2 L52 16 L32 6 Q20 20 -6 20 Q-30 18 -34 -4Z" fill="${c}"/><path d="M-34 0 L-14 4" stroke="#111" stroke-width="3"/>${[-30,-24,-19].map(x=>`<path d="M${x} -1 l2 13 l2 -13" fill="#fff"/><path d="M${x+1} 4 l2 -12 l2 12" fill="#fff"/>`).join("")}${eye(-18,-10,3.5)}`;
 case "vampire":return `<path d="M-6 -10 Q20 -36 44 -14 Q50 0 44 12 Q20 30 -6 12Z" fill="${c}"/><path d="M-6 -12 Q-40 -30 -56 -6 Q-48 4 -56 14 Q-40 34 -6 14Z" fill="#3b0f17"/><path d="M40 -12 l10 -10 M40 10 l10 10" stroke="${c}" stroke-width="5"/>${eye(4,-2,6).replace('fill="#fff"','fill="#74c0fc"')}`;
 case "tubeworm":{let s="";[-40,-24,-8,8,24,40].forEach((x,i)=>{const h=48+(i%3)*14;s+=`<rect x="${x-4}" y="${38-h}" width="8" height="${h}" rx="3" fill="#f1ede3"/><path d="M${x} ${38-h} q-12 -8 -6 -20 q6 6 6 0 q0 6 6 0 q6 12 -6 20" fill="${c}"/>`;});return s;}
 case "crab":return `<ellipse cx="0" cy="0" rx="22" ry="14" fill="${c}"/>${[-14,-6,6,14].map(x=>`<path d="M${x} 8 l${x>0?10:-10} 14 M${x} 8 l${x>0?4:-4} 16" stroke="${c}" stroke-width="3"/>`).join("")}<path d="M-18 -6 Q-40 -20 -44 -6 Q-40 2 -30 -2 M18 -6 Q40 -20 44 -6 Q40 2 30 -2" stroke="${c}" stroke-width="5" fill="none"/>${eye(-6,-10,2.5)}${eye(6,-10,2.5)}`;
 case "pompeii":{let s=`<rect x="-50" y="-10" width="100" height="50" fill="#4a3b33" rx="6"/>`;[-36,-14,8,30].forEach(x=>{s+=`<rect x="${x-5}" y="-22" width="10" height="26" rx="4" fill="#cfc6b8"/><path d="M${x-6} -22 q-4 -10 6 -14 q10 4 6 14Z" fill="${c}" stroke="#fff" stroke-dasharray="2 2"/>`;});return s;}
 case "mat":return `<path d="M-60 30 Q-50 10 -20 16 Q0 4 24 14 Q50 8 60 30Z" fill="${c}" opacity=".95"/><path d="M-30 30 Q-20 20 0 24 Q20 18 34 30Z" fill="#fff8e1"/>`;
 case "seapig":return `<path d="M-40 10 Q-40 -18 0 -20 Q40 -18 42 8 Q20 20 -40 10Z" fill="${c}" opacity=".85"/>${[-24,-6,12,28].map(x=>`<path d="M${x} 12 l-2 12" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`).join("")}<path d="M-4 -18 l-6 -16 M8 -18 l4 -16" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
 case "tripod":return `${fish(c,12,44)}<path d="M-8 6 L-14 46 M10 6 L16 46 M40 2 L54 44" stroke="${c}" stroke-width="2.5"/>${eye(-34,-3,3)}`;
 case "dumbo":return `<path d="M-26 0 Q-26 -36 0 -36 Q26 -36 26 0 Q30 24 0 26 Q-30 24 -26 0Z" fill="${c}"/><ellipse cx="-30" cy="-22" rx="14" ry="8" fill="${c}" transform="rotate(-30 -30 -22)"/><ellipse cx="30" cy="-22" rx="14" ry="8" fill="${c}" transform="rotate(30 30 -22)"/><path d="M-24 20 Q-40 36 -30 44 M0 24 Q0 40 0 46 M24 20 Q40 36 30 44" stroke="${c}" stroke-width="5" fill="none"/>${eye(-10,-6,4)}${eye(10,-6,4)}`;
 case "hagfish":return `<path d="M-60 0 Q-30 -12 0 0 Q30 12 60 0 Q30 18 0 6 Q-30 -6 -60 6Z" fill="${c}"/><path d="M-60 2 l-8 -4 M-60 4 l-8 4" stroke="${c}" stroke-width="2"/>`;
 case "osedax":{let s=`<rect x="-60" y="14" width="120" height="14" rx="7" fill="#e9e1cc"/>`;[-40,-20,0,20,40].forEach(x=>{s+=`<path d="M${x} 14 q-8 -14 0 -22 q8 8 0 22 M${x} 14 q-14 -8 -10 -18 M${x} 14 q14 -8 10 -18" stroke="${c}" stroke-width="3" fill="none"/>`;});return s;}
 case "snailfish":return `<path d="M-40 0 Q-40 -20 -14 -18 Q20 -14 56 -2 Q60 2 56 4 Q20 16 -14 18 Q-40 20 -40 0Z" fill="${c}" opacity=".9"/><path d="M-10 -16 Q20 -22 56 -2 M-10 16 Q20 22 56 4" stroke="#fff" stroke-opacity=".6" fill="none"/>${eye(-28,-6,3)}`;
 case "amphipod":{let s="";[[-30,-6],[14,8],[40,-14]].forEach(([x,y])=>{s+=`<path d="M${x-16} ${y} Q${x} ${y-14} ${x+16} ${y-2} Q${x+20} ${y+8} ${x+12} ${y+10} Q${x} ${y+4} ${x-16} ${y+4}Z" fill="${c}"/><path d="M${x-16} ${y} l-10 -8" stroke="${c}" stroke-width="1.5"/>`;});return s;}
 case "xeno":return `<path d="M-30 30 Q-40 4 -22 -6 Q-18 -24 0 -18 Q16 -30 26 -10 Q44 0 34 30Z" fill="${c}"/><path d="M-18 6 q8 -6 14 2 M6 -4 q8 4 4 14 M-6 20 q10 -4 18 4" stroke="#8c7553" fill="none" stroke-width="2"/>`;
 default:return `<text font-size="40" text-anchor="middle" y="14">${A[id].e}</text>`;}}
const SCALE={whale:1,tubeworm:1.1,phyto:1.1,snowclump:1.4,copepod:1,mat:1.2,osedax:1,pompeii:1};

/* ---------- state ---------- */
const stop=()=>D[cur.di].stops[cur.si];
const isDark=d=>d>=200;
function seen(id,s){const a=A[id];if(a.see==="any"||!isDark(s.d))return a.see==="glow"?!cur.lights:true;if(a.see==="lights")return cur.lights;return !cur.lights;}
function needDone(s){
  if(s.chk&&!cur.done["c"+cur.si])return "c";
  if(s.sonar&&!cur.done["s"+cur.si])return "s";
  if(s.search&&!cur.done["f"+cur.si])return "f";
  return "";}
function grade(tag,ok,std){if(cur.first[tag]!==undefined)return;cur.first[tag]=ok;GS.answer(std||"",ok);cur.qn++;if(ok)cur.qc++;}
function spend(n){cur.bat=Math.max(0,cur.bat-n-(cur.lights?4:0));}

/* ---------- question block (inline) ---------- */
function ask(box,q,tag,onRight,head){
  const order=shuffle(q.o.map((_,i)=>i));
  box.innerHTML=(head||"")+`<p><b>${esc(q.q)}</b></p><div class="opts" id="opts">${order.map(i=>`<button type="button" data-o="${i}">${esc(q.o[i])}</button>`).join("")}</div><div id="qfb"></div>`;
  box.querySelector("#opts").onclick=e=>{const b=e.target.closest("button[data-o]");if(!b||b.disabled)return;const ok=+b.dataset.o===0;
    grade(tag,ok,q.s);
    if(!ok){b.classList.add("no");if(!RM)b.classList.add("shake");b.disabled=true;box.querySelector("#qfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> Think it through and try another answer.</div>`;say("Not quite. Try another answer.");return;}
    b.classList.add("ok");box.querySelectorAll("#opts button").forEach(x=>x.disabled=true);
    box.querySelector("#qfb").innerHTML=`<div class="fb ok"><b class="okt">Yes!</b> ${esc(q.w)}</div><div class="row end"><button type="button" class="qn">Next →</button></div>`;
    say("Correct. "+q.w);const n=box.querySelector(".qn");n.onclick=onRight;n.focus();};
  const f=box.querySelector("#opts button");if(f&&box.dataset.focus!=="no")f.focus();
}
function pressureQ(d,lead){const ans=pressure(d);
  return {q:`${lead} Every 10 m of seawater adds about 1 atmosphere (atm) of pressure, and the air above the ocean adds 1 more. About how much pressure is that?`,
   o:[`${fmt(ans)} atm`,`${fmt(d)} atm`,`${fmt(Math.round(d/100)+1)} atm`,`${fmt(ans*2)} atm`],
   w:`${fmt(d)} ÷ 10 = ${fmt(d/10)}, plus 1 for the air = ${fmt(ans)} atm. That's about ${psi(ans)} pounds pushing on every square inch of the sub.`,s:""};}
function sonarQ(e,extra){const ans=1500*e/2;
  return {q:`The echo came back after ${e} seconds. Sound travels about 1,500 m every second in seawater, and it has to go down to the floor AND back up. How far below you is the seafloor?`,
   o:[`${fmt(ans)} m`,`${fmt(ans*2)} m`,`${fmt(ans/2)} m`,`${fmt(ans*4)} m`],
   w:`1,500 × ${e} = ${fmt(ans*2)} m is the whole trip down and back. Half of that is ${fmt(ans)} m. The seafloor reflected the sound back to you. ${extra||""}`,s:"6.PS4.2"};}

/* ---------- menu ---------- */
function menu(){
  cur=null;
  const next=D.findIndex(d=>!P.stars[d.id]);
  $("stage").innerHTML=`<h2>Choose a dive</h2><p>Pilot a research submarine down through the ocean zones. Watch the light fade, feel the pressure build, and log the animals that live at each depth.</p>
   <div class="chaps">${D.map((d,i)=>`<button type="button" data-d="${i}" class="${i===next?"next":""}"><span class="e">${d.e}</span><b>${i+1}. ${esc(d.n)}</b><small>${esc(d.where)}. Goal: ${fmt(d.goal)} m</small><span class="stars" aria-label="${P.stars[d.id]||0} of 3 stars">${ST_(P.stars[d.id]||0)}</span></button>`).join("")}
   <button type="button" data-d="chart" class="${next<0&&!P.chart?"next":""}"><span class="e">🗺️</span><b>Ocean Zone Chart</b><small>Put ten animals in the zone where they live, using their traits as clues.</small><span class="stars">${P.chart?"✅ Done":"Best after your dives"}</span></button></div>`;
  $("stage").querySelector(".chaps").onclick=e=>{const b=e.target.closest("button[data-d]");if(!b)return;b.dataset.d==="chart"?chart():brief(+b.dataset.d);};
  side();
}

/* ---------- briefing and hull ---------- */
function brief(di,keep){
  if(!keep||!cur||cur.di!==di)cur={di,first:{},qn:0,qc:0,pq:false,tries:0};
  Object.assign(cur,{phase:"briefing",hull:null,si:0,lights:false,bat:100,done:{},logged:{},pings:{},view:null});
  const d=D[di],zs=ZONES.filter(z=>z.top<d.goal);
  $("stage").innerHTML=`<div class="hud"><button type="button" class="g" id="back">← Dives</button><span class="pill">${d.e} Dive ${di+1}: ${esc(d.n)}</span></div>
   <h2>Mission briefing</h2><p class="k">📍 ${esc(d.where)}</p><p>${esc(d.brief)}</p>
   <p><b>Goal:</b> reach ${fmt(d.goal)} m, finish every science check, and log the animals you meet. Zones you'll pass through: ${zs.map(z=>`<span class="zt" style="--z:${z.c}">${z.n}</span>`).join(" ")}</p>
   ${cur.fail?`<div class="fb no">${esc(cur.fail)}</div>`:""}
   <div id="pbox"></div><div id="hbox"></div>`;
  $("back").onclick=menu;
  const hulls=()=>{
    $("hbox").innerHTML=`<h3>Pick your hull</h3><p class="k">A hull must be rated deeper than your deepest stop. Stronger hulls are heavier and cost more to build, so engineers pick the lightest one that is safe.</p>
     <div class="opts2" id="hl">${HULLS.map(h=>`<button type="button" data-h="${h.id}" aria-pressed="${cur.hull===h.id}"><b>${esc(h.n)}</b><span class="nums">Safe to ${fmt(h.r)} m · $${h.c} million</span><small>${esc(h.t)}</small></button>`).join("")}</div>
     <div class="row end"><button type="button" id="go" disabled>Start the dive ⬇</button></div>`;
    $("hl").onclick=e=>{const b=e.target.closest("button[data-h]");if(!b)return;cur.hull=b.dataset.h;$("hl").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));$("go").disabled=false;};
    $("go").onclick=()=>{cur.phase="dive";cur.fail=null;cur.tries++;dive();};
  };
  if(cur.pq){$("pbox").innerHTML=`<p class="k">Pressure at ${fmt(d.goal)} m: about ${fmt(pressure(d.goal))} atm.</p>`;hulls();}
  else ask($("pbox"),pressureQ(d.goal,`Your deepest stop on this dive is ${fmt(d.goal)} m.`),"brief",()=>{cur.pq=true;$("pbox").innerHTML=`<p class="k">Pressure at ${fmt(d.goal)} m: about ${fmt(pressure(d.goal))} atm.</p>`;hulls();$("hl").querySelector("button").focus();},`<h3>Pressure check</h3>`);
  side();
}

/* ---------- the scene ---------- */
const SLOTS=[[340,120],[470,200],[220,215]],FSLOTS=[[330,230],[480,250],[200,255]];
function scene(dShow){
  const s=stop(),d=dShow==null?s.d:dShow,dark=isDark(d),moving=dShow!=null;
  let g=`<svg viewBox="0 0 600 320" role="img" aria-label="${esc(moving?"Sinking":sceneLabel())}"><defs><filter id="gl" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
   <linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="#fff6d5" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d5" stop-opacity="0"/></linearGradient></defs>
   <rect id="bgr" width="600" height="320" fill="${bgAt(d)}"/>`;
  if(d<150){const o=(1-d/150)*.35;g+=[60,170,300,430,540].map((x,i)=>`<path d="M${x} 0 L${x+40} 0 L${x+10+i*8} 320 L${x-30+i*6} 320Z" fill="#fff" opacity="${o.toFixed(2)}"/>`).join("");}
  let seed=(s.d+7)*13;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
  const nsnow=dark?(s.a.includes("snow")?60:24):10;for(let i=0;i<nsnow;i++)g+=`<circle cx="${(rnd()*600).toFixed(0)}" cy="${(rnd()*320).toFixed(0)}" r="${(1+rnd()*1.6).toFixed(1)}" fill="#fff" opacity="${dark&&!cur.lights?.12:.35}"/>`;
  if(!moving&&s.floor)g+=`<path d="M0 300 Q120 270 260 290 Q400 305 600 280 L600 320 L0 320Z" fill="${dark&&!cur.lights?"#141414":"#6b6257"}"/>`;
  if(!moving&&s.prop==="smoker")g+=`<path d="M520 300 L536 150 L556 150 L574 300Z" fill="#2c2420"/><path d="M546 150 q-30 -40 -10 -80 q20 -30 -10 -70" stroke="#111" stroke-width="34" fill="none" opacity=".85" stroke-linecap="round"/>`;
  if(!moving&&s.prop==="bones")g+=`<g opacity="${cur.lights?1:.15}"><path d="M120 290 L520 286" stroke="#e9e1cc" stroke-width="12" stroke-linecap="round"/>${[160,200,240,280,320,360,400,440].map(x=>`<path d="M${x} 288 q-10 -40 10 -60" stroke="#e9e1cc" stroke-width="6" fill="none"/>`).join("")}<ellipse cx="540" cy="282" rx="40" ry="16" fill="#e9e1cc"/></g>`;
  if(cur.lights)g+=`<path d="M108 150 L600 40 L600 270Z" fill="url(#beam)"/>`;
  if(!moving){const sl=s.floor?FSLOTS:SLOTS;s.a.forEach((id,i)=>{const a=A[id],[x,y]=sl[i]||sl[0],vis=seen(id,s);if(!vis)return;
    const glowMode=a.see==="glow"&&!cur.lights&&dark;const col=cur.lights||d<1?a.col:tint(a.col,d);
    const sc=(SCALE[a.art]||1)*(innerWidth<560?1.15:1);
    g+=`<g class="an" data-a="${id}" transform="translate(${x} ${y}) scale(${sc})">${art(id,col,glowMode?"glow":"full")}</g>`;});}
  /* sub */
  g+=`<g transform="translate(64 150)"><ellipse cx="0" cy="0" rx="46" ry="26" fill="#f2b632" stroke="#7a5600" stroke-width="2"/><circle cx="20" cy="-4" r="11" fill="#9fd3ff" stroke="#7a5600" stroke-width="3"/><rect x="-20" y="-38" width="22" height="14" rx="4" fill="#f2b632" stroke="#7a5600" stroke-width="2"/><path d="M-46 0 l-12 -10 v20Z" fill="#7a5600"/>${cur.lights?`<circle cx="44" cy="0" r="5" fill="#fff"/>`:`<circle cx="44" cy="0" r="4" fill="#555"/>`}</g>`;
  return g+`</svg>`;
}
function sceneLabel(){const s=stop();const v=s.a.filter(id=>seen(id,s)&&!(A[id].see==="glow"&&isDark(s.d)&&!cur.lights));const gl=s.a.filter(id=>seen(id,s)&&A[id].see==="glow"&&isDark(s.d)&&!cur.lights);
  return `View outside the sub at ${fmt(s.d)} m, lights ${cur.lights?"on":"off"}. ${v.length?"You can see: "+v.map(id=>A[id].n).join(", ")+".":""}${gl.length?" Glowing lights are moving in the dark.":""}`;}
function gauges(d){const s=stop(),vent=s.prop==="smoker";
  const t=vent?`2 °C (350 °C at the chimney)`:`${Math.round(tempAt(d))} °C`;
  return `<div class="gauges"><div><span>Depth</span><b id="gd">${fmt(d)} m</b></div><div><span>Pressure</span><b>${fmt(pressure(d))} atm</b></div><div><span>Sunlight</span><b>${lightTxt(d)}</b></div>
   <div><span>Water</span><b>${t}</b></div><div><span>Colors of sunlight left</span><b class="cols">${COLORS.map(([n,c,m])=>`<i title="${n}" style="--c:${c}" class="${d<m?"":"gone"}"><span class="sr">${n} ${d<m?"left":"gone"}</span></i>`).join("")}</b></div>
   <div><span>Battery</span><b><span class="bat"><i class="${cur.bat<=25?"low":""}" style="width:${cur.bat}%"></i></span> ${Math.round(cur.bat)}%</b></div></div>`;}

/* ---------- dive ---------- */
function dive(){
  const d=D[cur.di],s=stop(),h=HULLS.find(x=>x.id===cur.hull),last=cur.si===d.stops.length-1,need=needDone(s),z=ZONES.find(z=>s.d>=z.top&&s.d<z.bot)||ZONES[4];
  const nx=last?null:d.stops[cur.si+1];
  const todo=s.a.filter(id=>!cur.logged[id]);
  const vis=todo.filter(id=>seen(id,s)),hidL=todo.filter(id=>!seen(id,s)&&A[id].see==="lights"),hidG=todo.filter(id=>!seen(id,s)&&A[id].see==="glow");
  const glowName=id=>A[id].see==="glow"&&isDark(s.d)&&!cur.lights;
  $("stage").innerHTML=`<div class="hud stick"><span class="pill">${d.e} ${esc(d.n)}</span><span class="pill zone" style="--z:${z.c}">📍 ${z.n}: ${fmt(z.top)} to ${fmt(z.bot)} m</span><span class="pill">🛡️ Hull safe to ${fmt(h.r)} m</span>${cur.bat<=25?`<span class="pill warn">Battery low</span>`:""}</div>
   <div class="view" id="view">${scene()}</div>${gauges(s.d)}
   <p class="nar">${esc(s.txt)}</p>
   <div class="ctl" id="ctl"></div>
   <div id="panel"></div>
   <div id="logs">${vis.map(id=>`<button type="button" class="logb" data-a="${id}">📷 Log ${glowName(id)?"the glowing animal":"the "+esc(A[id].n.toLowerCase())}</button>`).join("")}</div>
   <div id="hints">${hidL.length?`<p class="hint">🔦 Something is moving out there, but it's too dark to see. Try your lights.</p>`:""}${hidG.length?`<p class="hint">✨ Your bright lights may be scaring something away. Many deep-sea animals avoid bright light. Try turning them off.</p>`:""}${s.a.length&&!todo.length?`<p class="hint ok">✅ Every animal at this stop is in your field guide.</p>`:""}</div>`;
  /* controls */
  let c=``;
  if(last)c+=`<button type="button" id="up" ${need?"disabled":""}>⬆ Drop the weights and surface</button>`;
  else if(nx.d>h.r)c+=`<button type="button" id="limit" class="danger">⚠ Next stop ${fmt(nx.d)} m: past your hull's limit</button>`;
  else c+=`<button type="button" id="dn" ${need?"disabled":""}>⬇ ${esc(nx.move||"Dive to "+fmt(nx.d)+" m")}</button>`;
  c+=`<button type="button" class="g" id="lt" aria-pressed="${cur.lights}">💡 Lights ${cur.lights?"on":"off"}</button>`;
  if(!last)c+=`<button type="button" class="g" id="ab">Surface early</button>`;
  $("ctl").innerHTML=c;
  $("lt").onclick=()=>{cur.lights=!cur.lights;say("Lights "+(cur.lights?"on":"off"));dive();$("lt").focus();};
  if($("ab"))$("ab").onclick=()=>{cur.fail="You surfaced early. The dive didn't count. Pick a hull and try again when you're ready.";brief(cur.di,true);};
  if($("dn"))$("dn").onclick=()=>descend();
  if($("up"))$("up").onclick=()=>finish();
  if($("limit"))$("limit").onclick=()=>{
    $("panel").innerHTML=`<div class="fb no"><b class="not">Stop!</b> The hull creaks. Your ${esc(h.n.toLowerCase())} is only safe to ${fmt(h.r)} m, and the next stop is ${fmt(nx.d)} m, where the pressure is about ${fmt(pressure(nx.d))} atm. Going deeper could crush it. Surface and pick a hull rated for this dive.</div><div class="row end"><button type="button" id="sf">⬆ Surface and change hulls</button></div>`;
    say("Stop. Your hull is not safe that deep.");$("sf").onclick=()=>{cur.fail=`Your ${h.n.toLowerCase()} wasn't rated deep enough for ${fmt(d.goal)} m. Pick a hull rated deeper than your deepest stop.`;brief(cur.di,true);};$("sf").focus();};
  $("logs").onclick=e=>{const b=e.target.closest("button[data-a]");if(b)logA(b.dataset.a);};
  $("view").onclick=e=>{const g=e.target.closest("g.an");if(g&&!cur.logged[g.dataset.a])logA(g.dataset.a);};
  /* required work at this stop */
  if(need==="c"){const q=s.chk==="P"?pressureQ(s.d,`You're at ${fmt(s.d)} m.`):s.chk;
    ask($("panel"),q,"c"+cur.si,()=>{cur.done["c"+cur.si]=1;dive();},`<h3>🔬 Science check</h3>`);}
  else if(need==="s")sonarUI(s);
  else if(need==="f")searchUI(s);
  else if(last)$("panel").innerHTML=`<div class="fb ok">🎯 You made it to ${fmt(s.d)} m! ${todo.length?`Log the animals here, or drop the weights to head home.`:`Drop the weights to float back to the surface.`}</div>`;
  side();
}
function sonarUI(s){
  $("panel").innerHTML=`<h3>📡 Sonar</h3><p>Your sonar sends a sound pulse down and listens for the echo off the seafloor.</p><div class="row"><button type="button" id="ping">📡 Ping the seafloor</button></div>`;
  $("ping").onclick=()=>{spend(1);cur.pings["s"+cur.si]=1;
    const box=$("panel");box.innerHTML="";const e=s.sonar.echo;
    ask(box,sonarQ(e,s.sonar.txt),"s"+cur.si,()=>{cur.done["s"+cur.si]=1;dive();},`<h3>📡 Sonar</h3><p class="echo">Ping… <b>echo after ${e} s</b></p>`);
    refreshGauges();};
  $("ping").focus();
}
function searchUI(s){
  if(!cur.search){const dirs=shuffle(["North","East","West"]);cur.search={near:dirs[0],e:{[dirs[0]]:0.2,[dirs[1]]:1.2,[dirs[2]]:0.8}};}
  const S=cur.search,got=Object.keys(cur.pings).filter(k=>k.startsWith("f:")).map(k=>k.slice(2));
  const box=$("panel");
  if(got.length<3){box.innerHTML=`<h3>📡 Find the vent</h3><p>Sound bounces off the tall chimney. The shorter the echo time, the closer it is. Ping all three directions.</p>
    <div class="row">${["North","East","West"].map(dr=>`<button type="button" class="${got.includes(dr)?"g":""}" data-p="${dr}" ${got.includes(dr)?"disabled":""}>📡 ${dr}${got.includes(dr)?`: echo ${S.e[dr]} s`:""}</button>`).join("")}</div>`;
    box.onclick=e=>{const b=e.target.closest("button[data-p]");if(!b)return;spend(1);cur.pings["f:"+b.dataset.p]=1;say(`${b.dataset.p}: echo after ${S.e[b.dataset.p]} seconds`);box.onclick=null;searchUI(s);refreshGauges();const nb=box.querySelector("button[data-p]:not([disabled])");if(nb)nb.focus();};
    return;}
  box.onclick=null;
  const tbl=`<p class="echo">${["North","East","West"].map(dr=>`${dr}: <b>${S.e[dr]} s</b>`).join(" · ")}</p>`;
  const q1={q:"Which direction is the vent chimney closest?",o:[S.near,...["North","East","West"].filter(x=>x!==S.near)],w:`The ${S.near} echo came back fastest (0.2 s), so the sound had the shortest trip there and back.`,s:"6.PS4.2"};
  const q2={q:`The ${S.near} echo took 0.2 s. Sound travels 1,500 m per second in seawater. How far away is the chimney?`,o:["150 m","300 m","75 m","1,500 m"],w:"1,500 × 0.2 = 300 m there and back, so the chimney is 150 m away.",s:"6.PS4.2"};
  ask(box,q1,"f1",()=>ask(box,q2,"f2",()=>{cur.done["f"+cur.si]=1;dive();},`<h3>📡 Find the vent</h3>${tbl}`),`<h3>📡 Find the vent</h3>${tbl}`);
}
function refreshGauges(){const g=document.querySelector(".gauges");if(g)g.outerHTML=gauges(stop().d);}
function logA(id){
  const s=stop();if(cur.logged[id]||!seen(id,s))return;spend(1);
  const a=A[id],glow=a.see==="glow"&&isDark(s.d)&&!cur.lights;
  ask($("panel"),a.q,"a:"+id,()=>{cur.logged[id]=1;P.guide[id]=1;saveP();dive();say(a.n+" added to your field guide.");},
   `<h3>📷 ${glow?"Glowing animal: ":""}${a.e} ${esc(a.n)}</h3><p class="k">${esc(a.f)}</p>`);
  refreshGauges();
  if(cur.bat<=0)return empty();
  $("panel").scrollIntoView({block:"nearest",behavior:RM?"auto":"smooth"});
}
function descend(){
  const d=D[cur.di],from=stop().d,to=d.stops[cur.si+1].d;spend(1+Math.ceil((to-from)/300));
  if(cur.bat<=0)return empty();
  document.querySelectorAll("#ctl button,#logs button").forEach(b=>b.disabled=true);
  const end=()=>{cur.si++;dive();const b=$("dn")||$("up")||$("limit");if(document.querySelector("#panel .opts button"))document.querySelector("#panel .opts button").focus();else if(b)b.focus();say(`${fmt(to)} meters. ${stop().txt}`);};
  if(RM||to-from<20)return end();
  const t0=performance.now(),dur=1100;
  $("view").innerHTML=scene(from);
  const step=now=>{const t=Math.min(1,(now-t0)/dur),dd=from+(to-from)*(t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2);
    const r=$("bgr");if(r)r.setAttribute("fill",bgAt(dd));const gd=$("gd");if(gd)gd.textContent=fmt(dd)+" m";
    if(t<1)requestAnimationFrame(step);else end();};
  requestAnimationFrame(step);
}
function empty(){
  $("stage").innerHTML=`<h2>🔋 Battery empty!</h2><p>Your sub's power ran out at ${fmt(stop().d)} m. It drops its steel weights and floats safely back to the surface, but the dive is over.</p><p><b>Tip:</b> lights use the most power. Turn them off when you don't need them, like in the sunlight zone or after you've logged the animals at a stop.</p><div class="row end"><button type="button" id="rt">Try the dive again</button></div>`;
  $("rt").onclick=()=>{cur.fail=null;brief(cur.di,true);};$("rt").focus();say("Battery empty. The dive is over.");
}

/* ---------- finish ---------- */
function finish(){
  const d=D[cur.di],h=cur.hull,all=D[cur.di].stops.flatMap(s=>s.a),uniq=[...new Set(all)];
  const st=[true,h===lightestSafe(d.goal),uniq.every(id=>cur.logged[id])];
  const n=st.filter(Boolean).length;P.stars[d.id]=Math.max(P.stars[d.id]||0,n);saveP();
  GS.run(`${d.n}: ${n} of 3 stars`);
  cur.phase="done";
  const nextI=cur.di+1<D.length?cur.di+1:null;
  const best=HULLS.find(x=>x.id===lightestSafe(d.goal));
  $("stage").innerHTML=`<h2>${d.e} Dive complete!</h2><p>You dropped the steel weights and floated up from ${fmt(d.goal)} m. The trip down took about ${fmt(d.goal/30)} minutes at 30 m per minute.</p>
   <p class="big stars" aria-label="${n} of 3 stars">${ST_(n)}</p>
   <ul class="stl"><li>${st[0]?"⭐":"☆"} Safe dive: reached ${fmt(d.goal)} m and came home</li>
   <li>${st[1]?"⭐":"☆"} Smart engineer: picked the lightest safe hull${st[1]?"":` (that was the ${esc(best.n.toLowerCase())}, safe to ${fmt(best.r)} m)`}</li>
   <li>${st[2]?"⭐":"☆"} Field scientist: logged every animal (${uniq.filter(id=>cur.logged[id]).length} of ${uniq.length})</li></ul>
   <p class="k">First-try answers this dive: ${cur.qc} of ${cur.qn}</p>
   <h3>Captain's log</h3><label for="clog" class="k">Pick one animal you found. Explain how one of its traits helps it survive at its depth.</label>
   <textarea id="clog" maxlength="600">${esc(P.logs[d.id]||"")}</textarea>
   <div class="row end"><button type="button" class="g" id="mn">← All dives</button><button type="button" class="g" id="ag">Dive again</button>${nextI!=null?`<button type="button" id="nx">Next: ${esc(D[nextI].n)} →</button>`:`<button type="button" id="nx">Ocean Zone Chart →</button>`}</div>`;
  $("clog").oninput=e=>{P.logs[d.id]=e.target.value.slice(0,600);saveP();};
  $("clog").onchange=()=>GS.run(`${d.n}: captain's log written`);
  $("mn").onclick=menu;$("ag").onclick=()=>brief(cur.di);$("nx").onclick=()=>nextI!=null?brief(nextI):chart();
  say(`Dive complete. ${n} of 3 stars.`);side();$("stage").scrollIntoView({block:"start",behavior:RM?"auto":"smooth"});
}

/* ---------- ocean zone chart ---------- */
function chart(){
  cur={di:0,first:{},qn:0,qc:0,phase:"chart",chart:{}};
  const rows=shuffle(CHART);
  $("stage").innerHTML=`<div class="hud"><button type="button" class="g" id="back">← Dives</button><span class="pill">🗺️ Ocean Zone Chart</span></div>
   <h2>Ocean Zone Chart</h2><p>Use each animal's traits to decide which zone it lives in. Then check your chart.</p>
   <div class="zchart">${rows.map(([id,clue])=>`<div class="zr" data-a="${id}"><span class="e" aria-hidden="true">${A[id].e}</span><div><b>${esc(A[id].n)}</b><small>${esc(clue)}</small></div>
    <select aria-label="Zone for ${esc(A[id].n)}"><option value="">Choose a zone…</option>${ZONES.map(z=>`<option value="${z.id}">${z.n}</option>`).join("")}</select><span class="mk" aria-live="polite"></span></div>`).join("")}</div>
   <div class="row end"><button type="button" id="chk">Check my chart</button></div><div id="cfb"></div>`;
  $("back").onclick=menu;
  $("chk").onclick=()=>{let right=0,blank=0;
    document.querySelectorAll(".zr").forEach(r=>{const id=r.dataset.a,v=r.querySelector("select").value,ans=CHART.find(x=>x[0]===id)[2],mk=r.querySelector(".mk");
      if(!v){blank++;mk.textContent="";r.className="zr";return;}
      const ok=v===ans;grade("z:"+id,ok,"8.LS4.4");if(ok)right++;r.className="zr "+(ok?"ok":"no");mk.textContent=ok?"✅ Right":"❌ Try again";});
    if(blank){$("cfb").innerHTML=`<div class="fb">Pick a zone for every animal first (${blank} left).</div>`;return;}
    if(right===CHART.length){P.chart=true;saveP();GS.run("Ocean Zone Chart: all 10 right");
      $("cfb").innerHTML=`<div class="fb ok"><b class="okt">Your chart is perfect!</b> Each animal's traits match the light, pressure and food where it lives. First-try right: ${cur.qc} of ${cur.qn}.</div><div class="row end"><button type="button" id="mn2">← All dives</button></div>`;
      $("mn2").onclick=menu;say("Your chart is perfect.");}
    else{$("cfb").innerHTML=`<div class="fb no">${right} of ${CHART.length} are right. Fix the ones marked ❌. Think about how much light and food each zone has.</div>`;say(`${right} of ${CHART.length} right.`);}
    side();};
  side();
}

/* ---------- side panel ---------- */
function depthBar(){
  const H=300,band=H/ZONES.length,y=d=>{const z=ZONES.findIndex(z=>d<z.bot);const i=z<0?ZONES.length-1:z,Z=ZONES[i];return band*i+band*Math.min(1,(d-Z.top)/(Z.bot-Z.top));};
  const here=cur&&cur.phase==="dive"?stop().d:null,goal=cur&&D[cur.di]&&cur.phase!=="chart"?D[cur.di].goal:null;
  return `<svg viewBox="0 0 280 ${H+4}" class="dbar" role="img" aria-label="Ocean zones from the surface to 11,000 m${here!=null?`. You are at ${fmt(here)} m`:""}">${ZONES.map((z,i)=>`<rect x="0" y="${band*i}" width="186" height="${band}" fill="${z.c}"/><text x="8" y="${band*i+22}" fill="#fff" font-size="15" font-weight="600">${z.n}</text><text x="8" y="${band*i+40}" fill="#ffffffcc" font-size="12">${fmt(z.top)} to ${fmt(z.bot)} m</text>`).join("")}
   ${goal!=null?`<line x1="0" x2="196" y1="${y(goal)}" y2="${y(goal)}" stroke="#f2b632" stroke-width="2" stroke-dasharray="5 4"/><text x="180" y="${y(goal)-4}" font-size="12" fill="#f2b632" font-weight="700" text-anchor="end">goal ${fmt(goal)} m</text>`:""}
   ${here!=null?`<g transform="translate(208 ${y(here)})"><ellipse rx="14" ry="8" fill="#f2b632" stroke="#7a5600" stroke-width="2"/><text x="-14" y="24" font-size="12" fill="currentColor" font-weight="700">${fmt(here)} m</text></g>`:""}</svg>`;
}
function side(){
  const g=Object.keys(P.guide).filter(k=>A[k]),tot=Object.keys(A).length;
  $("side").innerHTML=`<h3>Ocean zones</h3>${depthBar()}
   <p class="k">⭐ ${totalStars()} of ${D.length*3} stars · 📗 ${g.length} of ${tot} in your field guide</p>
   <details ${cur&&cur.phase==="dive"?"":"open"}><summary>How to play</summary><ul>
    <li>Pick a hull that is safe for your deepest stop. The lightest safe hull earns a star.</li>
    <li>At each stop, read the gauges and answer the science check before you dive deeper.</li>
    <li>Below 200 m it's dark. Turn on your lights to see most animals. Turn them off to spot animals that glow.</li>
    <li>Lights use extra battery each time you act. If the battery runs out, the dive ends.</li>
    <li>Sonar: depth = 1,500 m per second × echo time ÷ 2.</li></ul></details>
   <details><summary>📗 Field guide (${g.length})</summary>${g.length?`<ul class="fg">${g.map(k=>`<li><b>${A[k].e} ${esc(A[k].n)}</b><br>${esc(A[k].f)}</li>`).join("")}</ul>`:`<p class="k">Log animals on your dives to fill your field guide.</p>`}</details>
   <details><summary>Ocean facts</summary><table><tr><td>Pressure</td><td>+1 atm per 10 m</td></tr><tr><td>Sound in seawater</td><td>about 1,500 m/s</td></tr><tr><td>First color absorbed</td><td>Red</td></tr><tr><td>Last color left</td><td>Blue</td></tr><tr><td>Deepest point</td><td>about 10,900 m</td></tr></table></details>`;
}
menu();

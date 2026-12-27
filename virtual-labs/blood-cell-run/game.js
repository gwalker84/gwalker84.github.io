/* Blood Cell Run game logic. Data (PLACES, STEPS, ORDERS, MISSIONS, ORGAN_CHOICES, BOOK, BOOK_ORDER) is in data.js. */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const say=t=>{const l=$("live");if(l){l.textContent="";setTimeout(()=>{l.textContent=t;},30);}};
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const CAP=8;
const ST=s=>"★".repeat(s)+"☆".repeat(3-s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

let cur=null; /* the mission being played */
let SW=null;  /* the swim (canvas) part being played */
const GS=MWGame({name:"Blood Cell Run",key:"bcrun",area:"sci",site:"Science Lab",where:()=>!cur?"Menu":cur.free?"Free Swim":cur.m.t+(SW?" · "+(SW.type==="lungs"?"lungs":PLACES[cur.m.organ].t):"")});
GS.box($("save"));
let P={stars:{},book:{},free:0,calm:RM,played:{}};
try{const s=JSON.parse(localStorage.getItem("bloodCellRun1"));if(s)P=Object.assign(P,s);}catch(e){}
function saveP(){try{localStorage.setItem("bloodCellRun1",JSON.stringify(P));}catch(e){}}
const totalStars=()=>Object.values(P.stars).reduce((a,b)=>a+b,0);

/* only the first try at each thing counts */
function grade(tag,ok,std,bucket){
  if(cur.first[tag]!==undefined)return;cur.first[tag]=ok;
  if(std)GS.answer(std,ok);const b=cur.sc[bucket]||(cur.sc[bucket]=[0,0]);b[1]++;if(ok)b[0]++;
}

/* ---------- art ---------- */
function rubiSVG(cls,o2frac,label){
  const c=mixHex("#6e1022","#e5303f",o2frac==null?1:o2frac);
  return`<svg class="${cls||"rubi"}" viewBox="0 0 220 170" role="img" aria-label="${esc(label||"Rubi, a red blood cell with a happy face")}">
  <defs><radialGradient id="rg${cls}" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="${shadeHex(c,.78)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shadeHex(c,1.25)}"/></radialGradient></defs>
  <ellipse cx="110" cy="152" rx="70" ry="9" fill="#0002"/>
  <ellipse cx="110" cy="82" rx="92" ry="64" fill="url(#rg${cls})" stroke="${shadeHex(c,.6)}" stroke-width="3"/>
  <ellipse cx="110" cy="86" rx="48" ry="30" fill="${shadeHex(c,.82)}" opacity=".7"/>
  <path d="M48 52Q70 30 104 28" stroke="#fff" stroke-opacity=".55" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="88" cy="78" rx="11" ry="14" fill="#fff"/><ellipse cx="132" cy="78" rx="11" ry="14" fill="#fff"/>
  <circle cx="91" cy="81" r="6" fill="#241015"/><circle cx="135" cy="81" r="6" fill="#241015"/>
  <circle cx="93" cy="78" r="2" fill="#fff"/><circle cx="137" cy="78" r="2" fill="#fff"/>
  <path d="M96 104Q110 116 124 104" stroke="#241015" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`;
}
function hexRGB(h){h=h.replace("#","");return[0,2,4].map(i=>parseInt(h.substr(i,2),16));}
function rgbHex(c){return"#"+c.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,"0")).join("");}
function mixHex(a,b,t){const A=hexRGB(a),B=hexRGB(b);return rgbHex(A.map((v,i)=>v+(B[i]-v)*t));}
function shadeHex(h,f){const c=hexRGB(h);return rgbHex(c.map(v=>f>=1?v+(255-v)*(f-1):v*f));}

/* circulation map */
function mapSVG(at,goal){
  const RICH="#e0283a",POOR="#7b1a35",pt=k=>PLACES[k];
  const org=["arm","legs","gut","knee"],oi={arm:"💪",legs:"🦵",gut:"🍎",knee:"🩹",peak:"🦵",brain:"🧠"};
  const goalK=goal==="peak"?"legs":goal;
  let s=`<svg class="map" viewBox="0 0 400 400" role="img" aria-label="Map of the circulatory system. Rubi is at the ${esc(PLACES[at]?PLACES[at].t:"heart")}.">`;
  s+=`<rect x="0" y="0" width="400" height="400" rx="18" fill="light-dark(#fff6f5,#1d1115)" />`;
  /* lungs */
  s+=`<g opacity=".95"><path d="M190 36C160 18 118 28 112 64C106 96 122 108 150 104C176 100 190 84 190 64Z" fill="light-dark(#f7c2c8,#5a2a35)" stroke="light-dark(#d98b96,#8a4a58)" stroke-width="2"/>`+
     `<path d="M210 36C240 18 282 28 288 64C294 96 278 108 250 104C224 100 210 84 210 64Z" fill="light-dark(#f7c2c8,#5a2a35)" stroke="light-dark(#d98b96,#8a4a58)" stroke-width="2"/>`+
     `<path d="M200 14V44M200 44L190 60M200 44L210 60" stroke="light-dark(#c98a94,#9a6a74)" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
  s+=`<text x="200" y="124" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">Lungs</text>`;
  /* body capillary band */
  s+=`<defs><linearGradient id="band" gradientUnits="userSpaceOnUse" x1="340" y1="0" x2="60" y2="0"><stop offset="0" stop-color="${RICH}"/><stop offset="1" stop-color="${POOR}"/></linearGradient></defs>`;
  s+=`<path d="M60 300H340" stroke="url(#band)" stroke-width="10" stroke-linecap="round"/>`;
  s+=`<text x="200" y="292" text-anchor="middle" font-size="12" fill="currentColor">body capillaries</text>`;
  /* vessels: poor (vena cava up to RA; RV up to lungs), rich (lungs down to LA; aorta out) */
  s+=`<path d="M62 300C46 300 46 170 70 170H146" stroke="${POOR}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  s+=`<path d="M184 150C182 128 168 112 150 104" stroke="${POOR}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  s+=`<path d="M250 104C262 130 256 150 238 160" stroke="${RICH}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  s+=`<path d="M212 150C214 118 262 122 302 130C340 138 346 180 344 300" stroke="${RICH}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  s+=`<path d="M330 142C334 110 334 90 330 76" stroke="${RICH}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  s+=`<text x="330" y="36" text-anchor="middle" font-size="26">🧠</text><text x="356" y="64" text-anchor="start" font-size="12" fill="currentColor"> </text>`;
  /* heart */
  s+=`<path d="M198 150C180 128 140 132 140 168C140 200 172 232 198 252C224 232 258 200 258 168C258 132 216 128 198 150Z" fill="light-dark(#f0a3aa,#6a2632)" stroke="light-dark(#b8414f,#c25a6a)" stroke-width="3"/>`;
  s+=`<path d="M198 152V246" stroke="light-dark(#b8414f,#c25a6a)" stroke-width="3"/>`;
  [["ra","RA"],["rv","RV"],["la","LA"],["lv","LV"]].forEach(([k,t])=>{const p=pt(k);s+=`<text x="${p.x}" y="${p.y+5}" text-anchor="middle" font-size="13" font-weight="700" fill="light-dark(#5a0f1f,#ffe3e6)">${t}</text>`;});
  s+=`<text x="60" y="158" text-anchor="start" font-size="11" fill="currentColor">vena cava</text>`;
  s+=`<text x="300" y="118" text-anchor="middle" font-size="11" fill="currentColor">aorta</text>`;
  /* organs */
  org.forEach(k=>{const p=pt(k);const hot=k===goalK;s+=`<g><circle cx="${p.x}" cy="${p.y-4}" r="19" fill="${hot?"#f2b632":"light-dark(#fbe3e3,#2f1b20)"}" stroke="${hot?"#a87200":"light-dark(#e0b5b8,#5a3a40)"}" stroke-width="2"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle" font-size="20">${oi[k]}</text><path d="M${p.x} ${p.y-24}V304" stroke="light-dark(#e2b5b9,#5a3a40)" stroke-width="3"/></g>`;});
  if(goalK==="brain")s+=`<circle cx="330" cy="28" r="22" fill="none" stroke="#f2b632" stroke-width="4"/>`;
  /* key */
  s+=`<g font-size="11" fill="currentColor"><rect x="12" y="378" width="18" height="8" rx="3" fill="${RICH}"/><text x="34" y="386">oxygen-rich (bright red)</text><rect x="196" y="378" width="18" height="8" rx="3" fill="${POOR}"/><text x="218" y="386">oxygen-poor (dark red)</text></g>`;
  /* Rubi marker */
  const p=pt(at)||pt("ra");
  s+=`<g><circle cx="${p.x}" cy="${p.y}" r="17" fill="none" stroke="#f2b632" stroke-width="4">${RM?"":`<animate attributeName="r" values="14;20;14" dur="1.4s" repeatCount="indefinite"/>`}</circle><ellipse cx="${p.x}" cy="${p.y}" rx="9" ry="6.5" fill="#e5303f" stroke="#5a0f1f" stroke-width="1.5"/></g>`;
  return s+`</svg>`;
}

/* ---------- menu ---------- */
function menu(){
  cur=null;stopSwim();
  const next=MISSIONS.find(m=>!P.stars[m.id]);
  const nBook=BOOK_ORDER.filter(k=>P.book[k]).length;
  $("app").innerHTML=`<section class="card hero"><div>
    <h2>Rubi needs a guide</h2>
    <p>Rubi is a red blood cell, one of about 25 trillion in your body. Her job: load oxygen in the lungs, carry it to cells that need it, and bring back carbon dioxide.</p>
    <p>Find the way through the four rooms of the heart, then steer Rubi through blood vessels. Watch out for germs. White blood cells are on your side.</p>
    <div class="row"><span class="pill gold">⭐ ${totalStars()} of ${MISSIONS.length*3} stars</span><span class="pill">📖 Body Book ${nBook} of ${BOOK_ORDER.length}</span></div>
    <div class="row"><button id="go">${next?(P.stars.m1?"▶ Next mission: ":"▶ Start: ")+esc(next.t):"▶ Free Swim"}</button><button class="g" id="free">🌊 Free Swim</button><button class="g" id="bk">📖 Body Book</button>
    <label class="pill" style="display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" id="calm" ${P.calm?"checked":""}> Calm speed</label></div>
  </div><div>${rubiSVG("rubi",1)}</div></section>
  <h2 class="sec">Missions</h2>
  <div class="chaps">${MISSIONS.map((m,i)=>`<button data-m="${i}" class="${next===m?"next":""}"><span class="e">${m.e}</span><b>${i+1}. ${esc(m.t)}</b><small>${esc(m.sub)}</small><span class="stars" aria-label="${P.stars[m.id]||0} of 3 stars">${ST(P.stars[m.id]||0)}</span></button>`).join("")}
  <button id="free2"><span class="e">🌊</span><b>Free Swim</b><small>Lap after lap, no questions. How much oxygen can you deliver before you stop? Best: ${P.free||0}</small></button></div>
  <details class="card teach"><summary>For teachers</summary>
   <p><b>Standards:</b> 6.LS1.3 (the body is a system of interacting subsystems: circulatory, respiratory, nervous, digestive, immune, integumentary, skeletal and urinary all show up), 6.LS1.2 (how a red blood cell's parts fit its job), 7.LS1.7 (cells use sugar and oxygen to release energy and give off carbon dioxide and water).</p>
   <ul><li>Each mission: route through the heart (tap the next room, or put the stops in order), a lungs swim (drop carbon dioxide at air sacs, load oxygen), a capillary swim (deliver oxygen to cells), and 3 check questions.</li>
   <li>Stars: 1 for meeting the oxygen goal (and plugging the scrape in Mission 5), 1 for no wrong turns in the heart, 1 for all check questions right on the first try. Only first tries are scored.</li>
   <li>Steering: arrow keys or W and S, mouse, finger drag, or the ▲ ▼ buttons. Space calls a white blood cell. P pauses. Calm speed slows the swim for anyone who needs it, and it is on by default when a device asks for reduced motion.</li>
   <li>Scores go to your results sheet as a lab row (same as the other Walker Labs games). Progress is kept on the device.</li>
   <li>Red blood cells are not "blue" in veins; the game shows oxygen-poor blood as dark red on purpose.</li></ul>
  </details>`;
  $("go").onclick=()=>next?startMission(MISSIONS.indexOf(next)):startFree();
  $("free").onclick=startFree;$("free2").onclick=startFree;$("bk").onclick=()=>openBook();
  $("calm").onchange=e=>{P.calm=e.target.checked;saveP();};
  document.querySelectorAll(".chaps [data-m]").forEach(b=>b.onclick=()=>startMission(+b.dataset.m));
}

/* ---------- Body Book ---------- */
function bookCard(k,lock){const b=BOOK[k];return lock?`<div class="bk lock"><span class="e">❔</span><div><b>Locked</b><p>Finish a mission to unlock this page.</p></div></div>`:`<div class="bk"><span class="e">${b[0]}</span><div><b>${esc(b[1])}</b><p>${esc(b[2])}</p></div></div>`;}
function openBook(){
  const d=$("dlg");
  d.innerHTML=`<div class="dh"><h2>📖 Body Book</h2><button class="g" id="dx">Close</button></div><div class="db"><p class="k">Pages unlock when you finish missions.</p><div class="book">${BOOK_ORDER.map(k=>bookCard(k,!P.book[k])).join("")}</div></div>`;
  $("dx").onclick=()=>d.close();d.showModal();
}

/* ---------- mission flow ---------- */
function buildSeq(m){
  const q=[];
  m.laps.forEach((L,li)=>{
    if(L.story)q.push({k:"story",t:L.story});
    if(L.heart==="pick")q.push({k:"step",id:"vc"},{k:"step",id:"ra"},{k:"step",id:"rv"});else q.push({k:"order",id:"toLungs"});
    q.push({k:"swim",type:"lungs",cfg:L.lungs,li,buddy:L.buddy});
    if(li===0)q.push({k:"q",i:0});
    if(L.heart==="pick")q.push({k:"step",id:"pv"},{k:"step",id:"la"},{k:"step",id:"lv"});else q.push({k:"order",id:"toBody"});
    q.push({k:"organ",li});
    q.push({k:"swim",type:"organ",cfg:L.organ,li,bpm:L.bpm,buddy:L.buddy});
    if(li===0)q.push({k:"q",i:1});
  });
  q.push({k:"q",i:2},{k:"finish"});
  return q;
}
function startMission(i){
  const m=MISSIONS[i];
  cur={m,mi:i,seq:buildSeq(m),pos:-1,first:{},sc:{},o2:0,co2:4,delivered:0,dropped:0,eaten:0,bumps:0,plugged:0,leaks:0,
    goal:m.laps.reduce((a,L)=>a+L.organ.goal,0),at:"vc"};
  P.played[m.id]=(P.played[m.id]||0)+1;saveP();
  showBrief();
}
function hudHTML(){
  const m=cur.m,lap=cur.seq[Math.max(0,cur.pos)];const nL=m.laps.length;const li=lap&&lap.li!=null?lap.li:null;
  return`<div class="hud"><span class="pill gold">${m.e} ${esc(m.t)}</span>${nL>1&&li!=null?`<span class="pill">Lap ${li+1} of ${nL}</span>`:""}<span class="pill" id="ho2">🫧 Oxygen ${cur.o2} of ${CAP}</span><span class="pill" id="hdl">📦 Delivered ${cur.delivered} of ${cur.goal}</span><span class="sp"></span><button class="g" id="bk2">📖 Book</button><button class="g" id="quit">✕ Missions</button></div>`;
}
function wireHud(){
  const b=$("bk2");if(b)b.onclick=()=>openBook();
  $("quit").onclick=()=>{if(!confirm("Leave this mission? Your progress in it will be lost."))return;menu();};
}
function showBrief(){
  const m=cur.m;
  $("app").innerHTML=hudHTML()+`<section class="card hero"><div><h2>${m.e} Mission ${cur.mi+1}: ${esc(m.t)}</h2><p>${esc(m.brief)}</p>
   <p class="k">Goal: deliver ${cur.goal} oxygen to the ${esc(PLACES[m.organ].t.toLowerCase())}${m.laps.some(L=>L.organ.leak)?" and plug the scrape with platelets":""}.</p>
   <div class="row"><button id="nx">▶ Let's go</button></div></div><div>${rubiSVG("rubi",0,"Rubi, dark red because she has no oxygen yet")}</div></section>`;
  wireHud();$("nx").onclick=nextStep;$("nx").focus();
}
function nextStep(){
  cur.pos++;const s=cur.seq[cur.pos];window.scrollTo(0,0);
  if(s.k==="step")return showStep(s);
  if(s.k==="order")return showOrder(s);
  if(s.k==="organ")return showOrgan(s);
  if(s.k==="swim")return showSwim(s);
  if(s.k==="q")return showQ(s);
  if(s.k==="story")return showStory(s);
  if(s.k==="finish")return finish();
}
function showStory(s){
  $("app").innerHTML=hudHTML()+`<section class="card hero"><div><h2>🦴 Help is on the way</h2><p>${esc(s.t)}</p><div class="row"><button id="nx">▶ Next lap</button></div></div><div>${rubiSVG("rubi",cur.o2/CAP)}</div></section>`;
  wireHud();$("nx").onclick=nextStep;$("nx").focus();
}

/* one heart step */
function showStep(s){
  const st=STEPS[s.id];cur.at=st.at;
  const opts=shuffle(st.c.map((c,i)=>({t:c[0],fb:c[1],ok:i===0})));
  $("app").innerHTML=hudHTML()+`<section class="mapgrid"><div class="card">${mapSVG(st.at,cur.m.organ)}</div><div class="card">
   <h2>🫀 ${esc(PLACES[st.at].t)}</h2><p>${esc(st.q)}</p><div class="opts" id="opts">${opts.map((o,i)=>`<button data-i="${i}">${esc(o.t)}</button>`).join("")}</div><div id="fb"></div></div></section>`;
  wireHud();
  const bs=[...document.querySelectorAll("#opts button")];
  bs.forEach(b=>b.onclick=()=>{
    const o=opts[+b.dataset.i];grade("step-"+s.id+"-"+cur.pos,o.ok,"6.LS1.3","route");
    if(o.ok){bs.forEach(x=>x.disabled=true);b.classList.add("ok");cur.at=st.to;
      $("fb").innerHTML=`<div class="fb ok">✅ ${esc(o.fb)}</div><div class="row end"><button id="nx">Continue ▶</button></div>`;say(o.fb);$("nx").onclick=nextStep;$("nx").focus();}
    else{b.classList.add("no");b.disabled=true;$("fb").innerHTML=`<div class="fb no">❌ ${esc(o.fb)} Try again.</div>`;say(o.fb+" Try again.");}
  });
  bs[0].focus();
}
/* put the stops in order */
function showOrder(s){
  const o=ORDERS[s.id];cur.at=o.seq[0];let k=0,miss=false;
  const all=shuffle(o.seq.concat([o.extra]));
  const draw=()=>{
    $("app").innerHTML=hudHTML()+`<section class="mapgrid"><div class="card" id="mapc">${mapSVG(k?o.seq[k-1]:(s.id==="toLungs"?"vc":"pv"),cur.m.organ)}</div><div class="card">
     <h2>🫀 Through the heart</h2><p>${esc(o.q)}</p><div class="order" id="ord">${all.map(p=>`<button data-p="${p}" ${o.seq.indexOf(p)>-1&&o.seq.indexOf(p)<k?"class=\"done\" disabled":""}>${esc(PLACES[p].t)}</button>`).join("")}</div>
     <p class="k">Rubi's path so far:</p><ol class="path">${o.seq.slice(0,k).map(p=>`<li>${esc(PLACES[p].t)}</li>`).join("")||"<li class='k'>(tap the first stop)</li>"}</ol><div id="fb"></div></div></section>`;
    wireHud();
    document.querySelectorAll("#ord button").forEach(b=>b.onclick=()=>{
      const p=b.dataset.p;
      if(p===o.seq[k]){k++;if(k===o.seq.length){grade("order-"+s.id+"-"+cur.pos,!miss,"6.LS1.3","route");cur.at=o.seq[k-1];draw();
          document.querySelectorAll("#ord button").forEach(x=>x.disabled=true);
          $("fb").innerHTML=`<div class="fb ok">✅ ${s.id==="toLungs"?"That's the path to the lungs: the right side of the heart pumps oxygen-poor blood to load up.":"That's the path to the body: the left side of the heart pumps oxygen-rich blood out through the aorta."}</div><div class="row end"><button id="nx">Continue ▶</button></div>`;
          say("Path complete.");$("nx").onclick=nextStep;$("nx").focus();return;}
        draw();say(PLACES[p].t+". Next stop?");const nb=document.querySelector("#ord button:not([disabled])");if(nb)nb.focus();}
      else{miss=true;const prev=k?PLACES[o.seq[k-1]].t:(s.id==="toLungs"?"the body":"the lungs");
        const why=p===o.extra?(p==="lv"?"The left ventricle pumps oxygen-rich blood to the body. Rubi has no oxygen yet.":"The right atrium takes in blood from the body. Rubi just came from the lungs."):`Not yet. Where does blood go right after ${prev}?`;
        $("fb").innerHTML=`<div class="fb no">❌ ${esc(why)}</div>`;say(why);b.classList.add("no");}
    });
  };
  draw();const fb=document.querySelector("#ord button");if(fb)fb.focus();
}
/* choose the artery to the organ */
function showOrgan(s){
  const m=cur.m,goal=m.organ==="peak"?"legs":m.organ;cur.at="ao";
  const others=shuffle(ORGAN_CHOICES.filter(k=>k!==goal)).slice(0,2);
  const opts=shuffle([goal].concat(others));
  $("app").innerHTML=hudHTML()+`<section class="mapgrid"><div class="card">${mapSVG("ao",m.organ)}</div><div class="card">
   <h2>🔀 The aorta branches</h2><p>Rubi is in the aorta with ${cur.o2} oxygen. Which artery should she take?</p>
   <div class="opts" id="opts">${opts.map(k=>`<button data-k="${k}">Artery to the ${esc(PLACES[k].t.toLowerCase())}</button>`).join("")}</div><div id="fb"></div></div></section>`;
  wireHud();
  const bs=[...document.querySelectorAll("#opts button")];
  bs.forEach(b=>b.onclick=()=>{
    if(b.dataset.k===goal){bs.forEach(x=>x.disabled=true);b.classList.add("ok");cur.at=m.organ;$("fb").innerHTML=`<div class="fb ok">✅ Off to the ${esc(PLACES[m.organ].t.toLowerCase())}. Arteries get smaller and smaller until they become capillaries.</div><div class="row end"><button id="nx">Into the capillaries ▶</button></div>`;$("nx").onclick=nextStep;$("nx").focus();}
    else{b.classList.add("no");b.disabled=true;$("fb").innerHTML=`<div class="fb no">❌ ${esc(ORGAN_FB)}</div>`;say(ORGAN_FB);}
  });
  bs[0].focus();
}
/* check question */
function showQ(s){
  const q=cur.m.q[s.i];const opts=shuffle(q.c.map((c,i)=>({t:c,ok:i===0})));
  $("app").innerHTML=hudHTML()+`<section class="card"><p class="k">Check question ${s.i+1} of 3 · ${q.std}</p><h2>${esc(q.q)}</h2><div class="opts" id="opts">${opts.map((o,i)=>`<button data-i="${i}">${esc(o.t)}</button>`).join("")}</div><div id="fb"></div></section>`;
  wireHud();
  const bs=[...document.querySelectorAll("#opts button")];
  bs.forEach(b=>b.onclick=()=>{
    const o=opts[+b.dataset.i];grade("q"+s.i,o.ok,q.std,"q");
    if(o.ok){bs.forEach(x=>x.disabled=true);b.classList.add("ok");$("fb").innerHTML=`<div class="fb ok">✅ ${esc(q.ex)}</div><div class="row end"><button id="nx">Continue ▶</button></div>`;say("Correct. "+q.ex);$("nx").onclick=nextStep;$("nx").focus();}
    else{b.classList.add("no");b.disabled=true;$("fb").innerHTML=`<div class="fb no">❌ Not that one. Try again.</div>`;say("Not that one. Try again.");}
  });
  bs[0].focus();
}
function finish(){
  const m=cur.m,r=cur.sc.route||[0,0],q=cur.sc.q||[0,0];
  const leakOK=!cur.leaks||cur.plugged>=cur.leaks;
  const s1=cur.delivered>=cur.goal&&leakOK,s2=r[0]===r[1],s3=q[0]===q[1];const n=(s1?1:0)+(s2?1:0)+(s3?1:0);
  const was=P.stars[m.id]||0;P.stars[m.id]=Math.max(was,n);
  const fresh=m.book.filter(k=>!P.book[k]);m.book.forEach(k=>P.book[k]=1);saveP();
  GS.run(`${m.t}: ${n} star${n===1?"":"s"}, ${cur.delivered}/${cur.goal} oxygen`);
  const nextM=MISSIONS[cur.mi+1];
  $("app").innerHTML=`<section class="card"><div class="fgrid"><div>${rubiSVG("rubi",.4,"Rubi, smiling after the mission")}</div><div>
   <p class="k">Mission ${cur.mi+1} complete</p><h2>${m.e} ${esc(m.t)}</h2><div class="big stars" aria-label="${n} of 3 stars">${ST(n)}</div>
   <ul class="starlist"><li>${s1?"⭐":"☆"} Delivered ${cur.delivered} oxygen (goal ${cur.goal})${cur.leaks?` and plugged ${cur.plugged} of ${cur.leaks} leaks`:""}</li>
   <li>${s2?"⭐":"☆"} Heart path: ${r[0]} of ${r[1]} right on the first try</li><li>${s3?"⭐":"☆"} Check questions: ${q[0]} of ${q[1]} right on the first try</li></ul>
   <p class="k">Carbon dioxide dropped at the lungs: ${cur.dropped} · Germs eaten by white blood cells: ${cur.eaten} · Germ bumps: ${cur.bumps}</p>
   ${n>was&&was?`<p class="okt">New best for this mission!</p>`:""}
  </div></div>
  ${m.id==="m6"?`<div class="coach" style="margin-top:12px"><b>Rubi's whole life.</b> A red blood cell makes about 170,000 trips around your body in its life of about 120 days. When Rubi gets old and stiff, the spleen will take her apart and save her iron, and the bone marrow will make new cells to take her place.</div>`:""}
  ${fresh.length?`<h3>📖 New Body Book pages</h3><div class="newcards">${fresh.map(k=>bookCard(k)).join("")}</div>`:""}
  <div class="row end"><button class="g" id="again">↻ Play again</button><button class="g" id="mm">Missions</button>${nextM?`<button id="nm">Next: ${esc(nextM.t)} ▶</button>`:`<button id="fs">🌊 Free Swim ▶</button>`}</div></section>`;
  $("again").onclick=()=>startMission(cur.mi);$("mm").onclick=menu;
  if(nextM)$("nm").onclick=()=>startMission(cur.mi+1);else $("fs").onclick=startFree;
  say(`Mission complete. ${n} of 3 stars.`);
}

/* ---------- Free Swim ---------- */
function startFree(){
  cur={free:true,m:{t:"Free Swim",e:"🌊",organ:"legs",laps:[]},first:{},sc:{},o2:0,co2:4,delivered:0,dropped:0,eaten:0,bumps:0,plugged:0,leaks:0,goal:0,lap:0};
  freeNext("lungs");
}
function freeNext(type){
  const lap=cur.lap,kinds=["arm","legs","brain","gut","knee"];
  if(type==="organ")cur.m.organ=kinds[Math.floor(Math.random()*kinds.length)];
  const cfg=type==="lungs"?{o2:1,germs:lap>1?1:0}:{goal:0,germs:Math.min(2,1+Math.floor(lap/2)),need:1+(lap>0?1:0),narrow:cur.m.organ==="brain",sugar:cur.m.organ==="gut"};
  $("app").innerHTML=`<div class="hud"><span class="pill gold">🌊 Free Swim</span><span class="pill">Lap ${lap+1}</span><span class="pill">📦 Delivered ${cur.delivered}</span><span class="pill">Best ${P.free||0}</span><span class="sp"></span><button class="g" id="end">End swim</button></div><div id="swimbox"></div>`;
  $("end").onclick=endFree;
  runSwim($("swimbox"),type,cfg,{speedUp:1+lap*0.06,free:true},()=>{if(type==="organ")cur.lap++;freeNext(type==="lungs"?"organ":"lungs");});
}
function endFree(){
  stopSwim();const best=cur.delivered>(P.free||0);if(best){P.free=cur.delivered;saveP();}
  if(cur.delivered)GS.run(`Free Swim: ${cur.delivered} oxygen in ${cur.lap} laps`);
  $("app").innerHTML=`<section class="card"><div class="fgrid"><div>${rubiSVG("rubi",.5)}</div><div><h2>🌊 Free Swim over</h2><div class="big">${cur.delivered} oxygen</div><p>delivered in ${cur.lap} lap${cur.lap===1?"":"s"}. ${best?"That's a new best!":"Best: "+(P.free||0)}</p>
   <p class="k">Germs eaten by white blood cells: ${cur.eaten} · Carbon dioxide dropped at the lungs: ${cur.dropped}</p>
   <div class="row"><button id="again">↻ Swim again</button><button class="g" id="mm">Missions</button></div></div></div></section>`;
  $("again").onclick=startFree;$("mm").onclick=menu;
}

/* ---------- swim ---------- */
function showSwim(s){
  const m=cur.m,type=s.type,place=type==="lungs"?"Lungs":PLACES[m.organ].t;
  $("app").innerHTML=hudHTML()+`<div id="swimbox"></div>`;wireHud();
  runSwim($("swimbox"),type,s.cfg,{bpm:s.bpm,buddy:s.buddy,place},()=>nextStep());
}
function stopSwim(){if(SW){SW.alive=false;cancelAnimationFrame(SW.raf);removeEventListener("keydown",SW.kd);removeEventListener("keyup",SW.ku);removeEventListener("resize",SW.rs);document.removeEventListener("visibilitychange",SW.vis);SW=null;}}

function runSwim(box,type,cfg,opt,done){
  stopSwim();
  const lungs=type==="lungs",narrow=!lungs&&cfg.narrow,sugarMode=!lungs&&cfg.sugar,leakMode=!lungs&&cfg.leak;
  const organName=opt.place||(lungs?"Lungs":PLACES[cur.m.organ].t);
  const howTo=lungs?"Steer Rubi next to the air sacs on the walls to drop off carbon dioxide, and touch the oxygen bubbles to load up. She can carry 8."
    :sugarMode?"Pass close to cells on the walls to hand them oxygen. Cells need sugar too. The plasma brings sugar (yellow hexagons), so hand oxygen to cells that have sugar. Cells marked \"wait\" are still waiting for theirs."
    :leakMode?"Bump platelets (small yellow plates) so they follow Rubi, then swim low past the scrape to plug it. Hand oxygen to the skin cells. Press Space or 🛡️ to call a white blood cell."
    :narrow?"These brain capillaries are tiny, so Rubi goes single file and bends to fit. Pass close to the brain cells to hand them oxygen."
    :"Pass close to the muscle cells on the walls to hand them oxygen. Each delivery gives Rubi a carbon dioxide to take back.";
  box.innerHTML=`<div class="coach swimcoach"><b>${lungs?"🫁":"🫀"} ${esc(organName)}.</b> ${esc(howTo)}</div>
   <div class="swim"><canvas id="cv" tabindex="0" aria-label="Blood vessel. Use the up and down arrow keys to steer Rubi."></canvas><div class="over" id="ov"></div></div>
   <div class="ctl"><span class="pill" id="st"></span><button class="g" id="pz">⏸ Pause</button>${cfg.germs||leakMode?`<button class="g" id="wbcb">🛡️ Call white blood cell</button>`:""}<span class="sp"></span><button class="g arrow" id="up" aria-label="Steer up">▲</button><button class="g arrow" id="dn" aria-label="Steer down">▼</button></div>
   <p class="keys">Keys: ↑ ↓ or W S to steer${cfg.germs||leakMode?", Space to call a white blood cell":""}, P to pause. Mouse or finger: point where Rubi should go.</p>`;
  const cv=$("cv"),ctx=cv.getContext("2d");
  const S=SW={alive:true,type,raf:0,paused:true,started:false,ended:false};
  const VH=400;let VW=800,scale=1,dpr=1;
  function size(){const w=cv.parentElement.clientWidth;const h=clamp(Math.round(w*.52),250,440);dpr=Math.min(2,devicePixelRatio||1);cv.style.height=h+"px";cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);scale=h/VH;VW=w/scale;}
  size();
  const base=150*(P.calm?0.68:1)*(opt.speedUp||1)*(opt.bpm?clamp(opt.bpm/125,1,1.3):1);
  const dur=lungs?24:30;const L=base*dur;
  const RX=()=>Math.max(110,VW*.24);
  const top=()=>narrow?128:34,bot=()=>narrow?272:366;
  const wave=(wx,side)=>narrow?4*Math.sin(wx/60+side):10*Math.sin(wx/95+side*2);
  const wallY=(wx,side)=>side<0?top()+wave(wx,1):bot()-wave(wx,2);
  const R={y:VH/2,ty:VH/2,inv:0,squash:0};
  const buddy=opt.buddy?(cur.buddy||(cur.buddy={o2:0,co2:3})):null;if(buddy)buddy.y=VH/2+60;
  let d=0,keyDir=0,btnDir=0,ptr=null,wbcCD=0;
  const fixed=[],mov=[],fx=[];
  /* plan the fixed things along the vessel */
  if(lungs){for(let wx=VW*.5,i=0;wx<L+VW;wx+=140+Math.random()*60,i++)fixed.push({k:"alv",wx,side:i%2?1:-1,done:false,emitted:false});}
  else{
    for(let wx=VW*.55,i=0;wx<L+VW*.2;wx+=150+Math.random()*50,i++){const side=i%2?1:-1;
      fixed.push({k:"cell",wx,side,need:cfg.need||1,sugar:!sugarMode||Math.random()<.55,glow:0,cd:0});}
    if(leakMode){[.25,.5,.75].forEach(f=>{const wx=L*f+VW*.4;
      fixed.push({k:"leak",wx,side:1,plugs:0,gt:0});cur.leaks++;
      for(let j=0;j<4;j++)fixed.push({k:"pltspawn",wx:wx-520+j*110,y:110+Math.random()*180,used:false});});
      /* no tissue cell right on top of a leak */
      for(let i=fixed.length-1;i>=0;i--){const c=fixed[i];if(c.k==="cell"&&c.side===1&&fixed.some(l=>l.k==="leak"&&Math.abs(l.wx-c.wx)<90))fixed.splice(i,1);}
    }
  }
  /* background cells for a sense of flow */
  const deco=[];for(let i=0;i<(RM?6:14);i++)deco.push({x:Math.random()*VW,y:top()+20+Math.random()*(bot()-top()-40),s:.4+Math.random()*.5,r:10+Math.random()*8,a:Math.random()*6,pl:Math.random()<.25});
  let germT=2.5,wbcT=6,sugarT=1;
  const stats={o2in:0,dropped:0,delivered:0};

  function setStat(){const a=$("ho2"),b=$("hdl");if(a)a.textContent=`🫧 Oxygen ${cur.o2} of ${CAP}`;if(b)b.textContent=`📦 Delivered ${cur.delivered} of ${cur.goal}`;const e=$("st");if(!e)return;
    e.textContent=lungs?`🫧 Oxygen ${cur.o2} of ${CAP} · CO₂ ${cur.co2}`:`🫧 ${cur.o2} left · 📦 ${cur.delivered}${cur.goal?" of "+cur.goal:""}${leakMode?` · 🩹 ${cur.plugged} of ${cur.leaks}`:""}`;}
  setStat();
  function pop(x,y,t,c){fx.push({k:"txt",x,y,t,c,life:1.1});}
  function puff(x,y,c,n){if(RM)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=Math.random()*6.28,v=40+Math.random()*80;fx.push({k:"dot",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,life:.6+Math.random()*.4,r:3+Math.random()*3});}}

  function spawnGerm(x,y,fromLeak){mov.push({k:"germ",x:x==null?VW+30:x,y:y==null?top()+40+Math.random()*(bot()-top()-80):y,r:15,ph:Math.random()*6,vx:fromLeak?-20:0,vy:fromLeak?-80:0});}
  function spawnWBC(called){mov.push({k:"wbc",x:called?-40:VW+50,y:called?R.y:top()+50+Math.random()*(bot()-top()-100),r:30,called,ph:Math.random()*6,eat:0});}

  function step(dt){
    const spd=base;d+=spd*dt;
    /* steer */
    const dir=keyDir||btnDir;
    if(dir){R.ty=clamp(R.ty+dir*290*dt,top()+20,bot()-20);}
    else if(ptr!=null)R.ty=clamp(ptr,top()+20,bot()-20);
    R.y+=(R.ty-R.y)*Math.min(1,dt*(dir?14:7));R.y=clamp(R.y,top()+18,bot()-18);
    if(R.inv>0)R.inv-=dt;if(wbcCD>0)wbcCD-=dt;
    if(buddy){/* the teammate steers itself toward the next thing it can use */
      const bx=RX()+80;let t=null;
      if(lungs){const o=buddy.o2<CAP&&mov.filter(m=>m.k==="o2"&&m.x>bx-5&&m.x<bx+260).sort((a,b)=>a.x-b.x)[0];if(o)t=o.y;}
      else{const c=buddy.o2>0&&fixed.filter(f=>f.k==="cell"&&f.need>0&&f.sugar&&f.wx-d>bx-10&&f.wx-d<bx+300).sort((a,b)=>a.wx-b.wx)[0];if(c)t=wallY(c.wx,c.side)-c.side*44;}
      if(t==null)t=R.y+(R.y<VH/2?62:-62);t=clamp(t,top()+18,bot()-18);buddy.y+=(t-buddy.y)*Math.min(1,dt*4);}
    const rx=RX();
    /* fixed things */
    fixed.forEach(f=>{const sx=f.wx-d;
      if(f.k==="alv"){
        if(!f.emitted&&sx<VW+30){f.emitted=true;const o=(cfg.o2||1)*2.3;let n=Math.floor(o)+(Math.random()<o%1?1:0);
          for(let j=0;j<n;j++){const wy=wallY(f.wx,f.side);mov.push({k:"o2",x:sx+(j-n/2)*22,y:wy-f.side*(26+Math.random()*10),vy:-f.side*(cfg.o2<.8?14:28+Math.random()*30),r:11,life:99});}}
        const wy=wallY(f.wx,f.side);
        [[rx,R],[rx+80,buddy]].forEach(([bx,who])=>{if(!who)return;const co2=who===R?cur.co2:who.co2;
          if(co2>0&&Math.abs(sx-bx)<52&&Math.abs(who.y-wy)<78){puff(bx,who.y,"#b8a6c9",6);
            if(who===R){cur.dropped+=cur.co2;stats.dropped+=cur.co2;pop(bx,who.y-30,`CO₂ out ×${cur.co2}`,"#e8defa");say(`Dropped ${cur.co2} carbon dioxide at an air sac.`);cur.co2=0;setStat();}else who.co2=0;}});
      }
      if(f.k==="cell"){if(f.cd>0)f.cd-=dt;if(f.glow>0)f.glow-=dt;
        const wy=wallY(f.wx,f.side),edge=wy-f.side*30;
        [[rx,R],[rx+80,buddy]].forEach(([bx,who])=>{if(!who||f.need<=0||!f.sugar||f.cd>0)return;const o2=who===R?cur.o2:who.o2;
          if(o2>0&&Math.abs(sx-bx)<46&&Math.abs(who.y-edge)<58){f.need--;f.cd=.25;
            if(who===R){cur.o2--;cur.co2++;}else{who.o2--;who.co2++;}
            cur.delivered++;stats.delivered++;fx.push({k:"fly",x:bx,y:who.y,tx:sx,ty:wy-f.side*18,life:.4,c:"#bfefff"});
            if(f.need<=0){f.glow=1.2;pop(sx,wy-f.side*60,sugarMode?"⚡ energy! CO₂ + water":"⚡ +1 O₂",sugarMode?"#ffe27a":"#d6ffe0");}else pop(sx,wy-f.side*60,"+1 O₂","#d6ffe0");
            if(cur.goal&&cur.delivered===cur.goal)say(`Goal met! ${cur.delivered} oxygen delivered.`);
            if(cur.o2===0&&who===R)say("Rubi is out of oxygen.");setStat();}});
      }
      if(f.k==="leak"){const plugged=f.plugs>=2;
        if(!plugged&&sx>-60&&sx<VW+40){f.gt-=dt;if(f.gt<=0){f.gt=1.4;spawnGerm(sx+Math.random()*40-20,bot()-6,true);}}
        const fol=mov.filter(m=>m.k==="plt"&&m.fol);
        if(!plugged&&fol.length&&Math.abs(sx-rx)<70&&R.y>bot()-120){const n=Math.min(fol.length,2-f.plugs);
          for(let j=0;j<n;j++){fol[j].fol=false;fol[j].plug=f;}f.plugs+=n;
          if(f.plugs>=2){cur.plugged++;pop(sx,bot()-70,"🩹 Leak plugged!","#ffe9a8");say(`Leak plugged. ${cur.plugged} of ${cur.leaks}.`);setStat();}}
      }
      if(f.k==="pltspawn"&&!f.used&&sx<VW+30){f.used=true;mov.push({k:"plt",x:sx,y:f.y,r:10,ph:Math.random()*6,fol:false});}
    });
    /* timers */
    if(cfg.germs){germT-=dt;if(germT<=0){germT=cfg.germs>1?2.4+Math.random()*1.5:4.5+Math.random()*2.5;spawnGerm();}
      wbcT-=dt;if(wbcT<=0){wbcT=7+Math.random()*4;spawnWBC(false);}}
    if(sugarMode){sugarT-=dt;if(sugarT<=0){sugarT=.9+Math.random()*.8;const t=fixed.find(f=>f.k==="cell"&&!f.sugar&&f.wx-d>VW*.35&&f.wx-d<VW+60&&!f.sg);
      if(t){t.sg=1;const tx=t.wx-d,ty=wallY(t.wx,t.side)-t.side*16;mov.push({k:"sug",x:tx+160,y:VH/2+(Math.random()-.5)*80,tgt:t,r:8});}}}
    /* moving things */
    for(let i=mov.length-1;i>=0;i--){const m=mov[i];
      if(m.k==="o2"){m.x-=spd*dt*.86;m.y+=m.vy*dt;m.vy*=Math.pow(.25,dt);m.life-=dt;
        [[rx,R],[rx+80,buddy]].some(([bx,who])=>{if(!who)return false;const o2=who===R?cur.o2:who.o2;
          if(o2<CAP&&Math.hypot(m.x-bx,m.y-who.y)<m.r+26){if(who===R){cur.o2++;stats.o2in++;if(cur.o2===CAP){pop(bx,R.y-34,"Full! 8 O₂","#bfefff");say("Rubi is full: 8 oxygen.");}setStat();}else who.o2++;
            puff(m.x,m.y,"#bfefff",4);m.dead=1;return true;}return false;});
        if(m.life<=0||m.x<-30)m.dead=1;}
      else if(m.k==="germ"){m.ph+=dt*5;m.x-=spd*dt*.8-m.vx*dt;m.vy*=Math.pow(.2,dt);m.y+=(m.vy+(R.y-m.y)*.35)*dt+(RM?0:Math.sin(m.ph)*14*dt);
        m.y=clamp(m.y,top()+12,bot()-12);
        if(R.inv<=0&&Math.hypot(m.x-rx,m.y-R.y)<m.r+22){R.inv=1.3;cur.bumps++;puff(rx,R.y,"#7ddc6a",6);
          if(cur.o2>0){cur.o2--;pop(rx,R.y-32,"Bump! −1 O₂","#ffb3b3");say("A germ bumped Rubi and she dropped an oxygen.");}else{pop(rx,R.y-32,"Bump!","#ffb3b3");}setStat();}
        if(m.x<-40)m.dead=1;}
      else if(m.k==="wbc"){m.ph+=dt*2;
        const g=mov.filter(o=>o.k==="germ"&&!o.dead).sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0];
        const near=g&&Math.hypot(g.x-m.x,g.y-m.y)<(m.called?VW:230);
        if(near){const dx=g.x-m.x,dy=g.y-m.y,dd=Math.hypot(dx,dy)||1,v=m.called?330:170;m.x+=dx/dd*v*dt-spd*dt*(m.called?0:.3);m.y+=dy/dd*v*dt;
          if(dd<m.r+g.r){g.dead=1;m.eat=.5;cur.eaten++;pop(m.x,m.y-40,"Gulp!","#e6dcff");}}
        else{m.x-=spd*dt*(m.called?-1.2:.55);m.y+=Math.sin(m.ph)*10*dt;}
        if(m.eat>0)m.eat-=dt;if(m.x<-60||m.x>VW+80)m.dead=1;}
      else if(m.k==="plt"){m.ph+=dt*3;
        if(m.plug){const sx=m.plug.wx-d;m.x+=((sx+(m.ph%1)*30-15)-m.x)*Math.min(1,dt*5);m.y+=((bot()-4)-m.y)*Math.min(1,dt*5);if(sx<-80)m.dead=1;}
        else if(m.fol){const idx=mov.filter(o=>o.k==="plt"&&o.fol).indexOf(m);const tx=rx-34-idx*20,ty=R.y+(idx%2?10:-10);m.x+=(tx-m.x)*Math.min(1,dt*6);m.y+=(ty-m.y)*Math.min(1,dt*6);}
        else{m.x-=spd*dt*.9;m.y+=RM?0:Math.sin(m.ph)*8*dt;
          if(Math.hypot(m.x-rx,m.y-R.y)<m.r+26&&mov.filter(o=>o.k==="plt"&&o.fol).length<4){m.fol=true;pop(rx,R.y-34,"Platelet following","#ffe9a8");}
          if(m.x<-30)m.dead=1;}}
      else if(m.k==="sug"){const t=m.tgt,tx=t.wx-d,ty=wallY(t.wx,t.side)-t.side*16;m.x+=(tx-m.x)*Math.min(1,dt*2.4)-spd*dt*.2;m.y+=(ty-m.y)*Math.min(1,dt*2.4);
        if(Math.hypot(tx-m.x,ty-m.y)<14){t.sugar=true;m.dead=1;puff(tx,ty,"#ffd34d",4);}if(tx<-40)m.dead=1;}
      if(m.dead)mov.splice(i,1);}
    for(let i=fx.length-1;i>=0;i--){const e=fx[i];e.life-=dt;if(e.k==="dot"){e.x+=e.vx*dt;e.y+=e.vy*dt;}if(e.k==="txt")e.y-=26*dt;if(e.k==="fly"){e.x+=(e.tx-e.x)*Math.min(1,dt*10);e.y+=(e.ty-e.y)*Math.min(1,dt*10);}if(e.life<=0)fx.splice(i,1);}
    deco.forEach(o=>{o.x-=base*dt*o.s;o.a+=dt;if(o.x<-30){o.x=VW+30;o.y=top()+20+Math.random()*(bot()-top()-40);}});
    if(d>=L)end();
  }

  /* ---- drawing ---- */
  const dark=()=>{const t=document.documentElement.dataset.wlTheme;return t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);};
  /* ---- fancy art (Graphics: Fancy). Only changes how things look. ---- */
  const FX=()=>!!(window.WLGfx&&WLGfx.q.fancy);
  const ART={};const trail=[];let tLast=0,bgKey="";
  function artCv(w,h){const c=document.createElement("canvas");c.width=Math.max(2,Math.round(w));c.height=Math.max(2,Math.round(h));return c;}
  function seeded(n){let sd=n;return()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};}
  /* wall tissue tile for one side, with the depth shading baked in */
  function tissue(dk,side){const r=Math.min(2.5,dpr*scale),y0=side<0?0:bot()-16,TH=side<0?top()+16:VH-y0,k="t"+dk+side+r.toFixed(2)+TH;if(ART[k])return ART[k];
    const TW=256,w=Math.round(TW*r),h=Math.round(TH*r),c=artCv(w,h),x=c.getContext("2d"),img=x.createImageData(w,h),D=img.data;
    const base=lungs?(dk?[92,42,64]:[232,160,178]):(dk?[108,36,42]:[214,128,114]);
    const rnd=seeded(side<0?7:19),P2=[],n=Math.max(6,Math.round(TH/128*22));for(let i=0;i<n;i++)P2.push([rnd()*TW,rnd()*TH]);
    for(let py=0;py<h;py++){const Y=py/r,dep=side<0?1-Y/TH:Y/TH,sh=1-Math.max(0,dep-.15)*(dk?.6:.42);
      for(let px=0;px<w;px++){const X=px/r;let d1=1e9,d2=1e9;
      for(const p of P2)for(let ox=-TW;ox<=TW;ox+=TW){const dx=X-p[0]-ox,dy=Y-p[1],dd=dx*dx+dy*dy;if(dd<d1){d2=d1;d1=dd;}else if(dd<d2)d2=dd;}
      const s1=Math.sqrt(d1),e=Math.sqrt(d2)-s1,nuc=s1<4.2,edge=e<2.2;let f=(1-(s1/40)*.12)*sh;
      if(edge)f*=dk?1.35:.84;if(nuc)f*=dk?1.5:.74;const i=(py*w+px)*4;
      D[i]=Math.min(255,base[0]*f);D[i+1]=Math.min(255,base[1]*f);D[i+2]=Math.min(255,base[2]*f+(nuc?18:0));D[i+3]=255;}}
    x.putImageData(img,0,0);
    x.scale(r,r);x.lineCap="round";x.strokeStyle=dk?"rgba(255,90,110,.35)":"rgba(150,30,50,.26)";x.lineWidth=1.4;
    x.beginPath();const ym=TH*.45;for(let X=0;X<=TW;X+=8){const Y=ym+Math.sin(X/TW*6.283*2)*TH*.12+Math.sin(X/TW*6.283*3)*TH*.05;X?x.lineTo(X,Y):x.moveTo(X,Y);}x.stroke();
    return ART[k]={c,y0};}
  function motes(dk){const k="m"+dk+top();if(ART[k])return ART[k];const r=Math.min(2,dpr*scale),c=artCv(400*r,VH*r),x=c.getContext("2d");x.scale(r,r);
    const rnd=seeded(11);
    for(let i=0;i<70;i++){const X=4+rnd()*392,Y=rnd()*VH,R0=.6+rnd()*1.8;x.fillStyle=dk?`rgba(255,180,190,${.08+rnd()*.12})`:`rgba(255,255,255,${.25+rnd()*.35})`;x.beginPath();x.arc(X,Y,R0,0,6.28);x.fill();}
    return ART[k]=c;}
  /* still background: plasma colour, the light down the middle of the vessel and a soft vignette. Shown as the canvas's CSS background. */
  function setBg(dk,W){const k=dk+"|"+lungs+"|"+Math.round(W)+"|"+cv.width;if(k===bgKey)return;bgKey=k;
    const r=Math.min(1.5,dpr*scale),c=artCv(W*r,VH*r),x=c.getContext("2d");x.scale(r,r);
    const g=x.createLinearGradient(0,0,0,VH);
    if(lungs){g.addColorStop(0,dk?"#2a1020":"#f3c6cf");g.addColorStop(1,dk?"#3a1424":"#f7d6dc");}else{g.addColorStop(0,dk?"#3a1210":"#f6d2c4");g.addColorStop(1,dk?"#2b0d0c":"#f1c2b2");}
    x.fillStyle=g;x.fillRect(0,0,W,VH);
    const cy=(top()+bot())/2,hh=(bot()-top())/2,l=x.createLinearGradient(0,cy-hh,0,cy+hh);
    l.addColorStop(0,"rgba(0,0,0,0)");l.addColorStop(.4,dk?"rgba(255,120,120,.08)":"rgba(255,255,255,.28)");l.addColorStop(.5,dk?"rgba(255,140,140,.1)":"rgba(255,255,255,.34)");l.addColorStop(.62,dk?"rgba(255,120,120,.06)":"rgba(255,255,255,.2)");l.addColorStop(1,"rgba(0,0,0,0)");
    x.fillStyle=l;x.fillRect(0,cy-hh,W,hh*2);
    const rnd=seeded(5);for(let i=0;i<Math.round(W/110);i++){const X=rnd()*W,Y=top()+30+rnd()*(bot()-top()-60),rad=40+rnd()*40,q=x.createRadialGradient(X,Y,0,X,Y,rad);q.addColorStop(0,dk?"rgba(255,120,130,.06)":"rgba(255,255,255,.2)");q.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=q;x.fillRect(X-rad,Y-rad,rad*2,rad*2);}
    const v=x.createRadialGradient(W*.45,VH/2,VH*.25,W*.5,VH/2,Math.max(W,VH)*.72);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,dk?"rgba(0,0,0,.45)":"rgba(90,10,20,.2)");x.fillStyle=v;x.fillRect(0,0,W,VH);
    cv.style.background=`url(${c.toDataURL("image/jpeg",.9)}) 0 0/100% 100% no-repeat`;}
  function clearBg(){if(bgKey){bgKey="";cv.style.background="";}}
  function edgePath(W,side){ctx.beginPath();for(let x=0;x<=W+10;x+=10){const y=wallY(x+d,side);x?ctx.lineTo(x,y):ctx.moveTo(x,y);}}
  function fancyWalls(W,dk){const r=Math.min(2.5,dpr*scale);
    [-1,1].forEach(side=>{const edge=side<0?0:VH,T=tissue(dk,side),pat=ctx.createPattern(T.c,"repeat-x");
      if(pat.setTransform)pat.setTransform(new DOMMatrix().translate(-(d%256),T.y0).scale(1/r));
      /* soft shadow the wall casts into the vessel */
      edgePath(W,side);ctx.strokeStyle=dk?"rgba(0,0,0,.3)":"rgba(120,20,30,.14)";ctx.lineWidth=narrow?10:16;ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,edge);for(let x=0;x<=W+10;x+=10)ctx.lineTo(x,wallY(x+d,side));ctx.lineTo(W+10,edge);ctx.closePath();
      ctx.fillStyle=pat;ctx.fill();
      /* lining cells: soft bumps along the edge */
      const off=-(d%34);ctx.fillStyle=dk?"rgba(255,150,165,.22)":"rgba(255,225,228,.55)";ctx.beginPath();
      for(let x=off-34;x<W+40;x+=34){const y=wallY(x+17+d,side);ctx.moveTo(x+34,y);ctx.ellipse(x+17,y,17,5,0,side<0?0:Math.PI,side<0?Math.PI:6.283);}
      ctx.fill();
      edgePath(W,side);ctx.strokeStyle=dk?"#c4586e":"#b04a5e";ctx.lineWidth=2.5;ctx.stroke();
      ctx.save();ctx.translate(0,-side*2.2);ctx.strokeStyle=dk?"rgba(255,190,200,.25)":"rgba(255,255,255,.6)";ctx.lineWidth=1.6;ctx.stroke();ctx.restore();});}
  function trailStep(dt,rx){if(RM||S.paused||S.ended)return;
    if(Math.random()<.6)trail.push({x:rx-(narrow?28:24),y:R.y+(Math.random()-.5)*10,r:1.2+Math.random()*2.4,l:1});
    for(let i=trail.length-1;i>=0;i--){const t=trail[i];t.x-=base*dt*.55;t.y+=(Math.random()-.5)*.6;t.l-=dt*1.3;if(t.l<=0)trail.splice(i,1);}
    if(trail.length>40)trail.splice(0,trail.length-40);}
  function draw(){
    const W=VW,dk=dark();
    ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
    /* plasma */
    const g=ctx.createLinearGradient(0,0,0,VH);
    if(lungs){g.addColorStop(0,dk?"#2a1020":"#f3c6cf");g.addColorStop(1,dk?"#3a1424":"#f7d6dc");}else{g.addColorStop(0,dk?"#3a1210":"#f6d2c4");g.addColorStop(1,dk?"#2b0d0c":"#f1c2b2");}
    const fz=FX();
    if(fz){setBg(dk,W);ctx.clearRect(0,0,W,VH);const mc=motes(dk),mo=-((d*.35)%400);for(let mx=mo;mx<W;mx+=400)ctx.drawImage(mc,mx,0,400,VH);fancyWalls(W,dk);}
    else{clearBg();ctx.fillStyle=g;ctx.fillRect(0,0,W,VH);}
    /* walls */
    if(!fz)[-1,1].forEach(side=>{ctx.beginPath();const edge=side<0?0:VH;ctx.moveTo(0,edge);for(let x=0;x<=W+10;x+=10)ctx.lineTo(x,wallY(x+d,side));ctx.lineTo(W+10,edge);ctx.closePath();
      ctx.fillStyle=lungs?(dk?"#5a2a3e":"#e7a3b4"):(dk?"#6a2328":"#d9897c");ctx.fill();
      ctx.beginPath();for(let x=0;x<=W+10;x+=10){const y=wallY(x+d,side);x?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.strokeStyle=dk?"#a3485a":"#b65466";ctx.lineWidth=4;ctx.stroke();
      /* wall cells pattern */
      ctx.strokeStyle=dk?"#ffffff14":"#ffffff55";ctx.lineWidth=2;const off=-(d%60);for(let x=off;x<W+60;x+=60){const y=wallY(x+d,side);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(side<0?-8:-8),y+side*-0+(side<0?-26:26));ctx.stroke();}});
    /* deco cells */
    deco.forEach(o=>{ctx.globalAlpha=dk?.28:.35;if(o.pl){ctx.fillStyle="#f3d27a";ctx.beginPath();ctx.ellipse(o.x,o.y,o.r*.5,o.r*.3,o.a*.3,0,6.28);ctx.fill();}else drawRBC(o.x,o.y,o.r,o.r*.62,"#c42a3a",false,0);ctx.globalAlpha=1;});
    /* fixed */
    fixed.forEach(f=>{const sx=f.wx-d;if(sx<-90||sx>W+90)return;const wy=wallY(f.wx,f.side);
      if(f.k==="alv"){drawAlv(sx,wy,f.side,dk);}
      if(f.k==="cell")drawCell(sx,wy,f,dk);
      if(f.k==="leak")drawLeak(sx,f,dk);});
    /* moving */
    mov.forEach(m=>{
      if(m.k==="o2"){ctx.globalAlpha=Math.min(1,m.life*1.5);drawO2(m.x,m.y);ctx.globalAlpha=1;}
      if(m.k==="germ")drawGerm(m);
      if(m.k==="wbc")drawWBC(m);
      if(m.k==="plt")drawPlt(m);
      if(m.k==="sug")drawSugar(m.x,m.y,8);});
    /* buddy + Rubi */
    const rx=RX();
    if(fz){const now=performance.now(),tdt=tLast?Math.min(.05,(now-tLast)/1000):0;tLast=now;trailStep(tdt,rx);
      trail.forEach(t=>{ctx.globalAlpha=Math.max(0,t.l)*.7;ctx.fillStyle=dk?"#ffd6dc":"#ffffff";ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,6.28);ctx.fill();});ctx.globalAlpha=1;
      const sy=R.y+(narrow?16:22);ctx.fillStyle=dk?"rgba(0,0,0,.35)":"rgba(110,20,30,.18)";ctx.beginPath();ctx.ellipse(rx+3,sy,narrow?26:24,5,0,0,6.28);ctx.fill();}
    if(buddy)drawRBC(rx+80,buddy.y,narrow?24:20,narrow?11:13,mixHex("#6e1022","#e5303f",buddy.o2/CAP),true,buddy.o2,true);
    const flick=R.inv>0&&Math.floor(R.inv*10)%2;
    if(!flick)drawRBC(rx,R.y,narrow?30:26,narrow?14:18,mixHex("#6e1022","#e5303f",cur.o2/CAP),true,cur.o2);
    if(lungs&&cur.co2>0){ctx.font=`600 ${fs(13)}px Lexend,sans-serif`;ctx.fillStyle=dk?"#e8defa":"#4a2a5a";ctx.textAlign="center";ctx.fillText("CO₂ ×"+cur.co2,rx,R.y+(narrow?30:36));}
    /* fx */
    fx.forEach(e=>{ctx.globalAlpha=clamp(e.life*1.6,0,1);
      if(e.k==="dot"){ctx.fillStyle=e.c;ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,6.28);ctx.fill();}
      if(e.k==="fly")drawO2(e.x,e.y);
      if(e.k==="txt"){ctx.font=`700 ${fs(16)}px Lexend,sans-serif`;ctx.textAlign="center";ctx.lineWidth=4;ctx.strokeStyle="#2a0a10";ctx.strokeText(e.t,e.x,e.y);ctx.fillStyle=e.c;ctx.fillText(e.t,e.x,e.y);}
      ctx.globalAlpha=1;});
    /* HUD */
    const h=fs(15);ctx.font=`700 ${h}px Lexend,sans-serif`;ctx.textAlign="left";
    ctx.fillStyle="#1a060bcc";rr(8,8,Math.min(W-16,h*16.5),h*2.1,10);ctx.fill();
    ctx.fillStyle="#fff";ctx.fillText("O₂",16,8+h*1.45);
    for(let i=0;i<CAP;i++){const cx=16+h*1.9+i*h*1.25,cy=8+h*1.05;ctx.beginPath();ctx.arc(cx,cy,h*.42,0,6.28);ctx.fillStyle=i<cur.o2?"#7fe0ff":"#ffffff26";ctx.fill();}
    const tx2=16+h*1.9+CAP*h*1.25+4;
    ctx.fillStyle="#ffe7a8";ctx.fillText(lungs?`CO₂ ${cur.co2}`:`📦 ${cur.delivered}${cur.goal?"/"+cur.goal:""}`,tx2,8+h*1.45);
    /* progress */
    ctx.fillStyle="#00000040";rr(10,VH-12,W-20,6,3);ctx.fill();ctx.fillStyle="#f2b632";rr(10,VH-12,(W-20)*clamp(d/L,0,1),6,3);ctx.fill();
  }
  const fs=n=>Math.max(n,(n*.82)/scale);
  function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function drawRBC(x,y,rx,ry,col,face,o2,small){
    ctx.save();ctx.translate(x,y);
    const g=ctx.createRadialGradient(0,-ry*.1,rx*.1,0,0,rx);g.addColorStop(0,shadeHex(col,.78));g.addColorStop(.6,col);g.addColorStop(1,shadeHex(col,1.22));
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,6.28);ctx.fill();ctx.strokeStyle=shadeHex(col,.55);ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle=shadeHex(col,.8);ctx.globalAlpha*=.7;ctx.beginPath();ctx.ellipse(0,ry*.05,rx*.5,ry*.45,0,0,6.28);ctx.fill();ctx.globalAlpha/=.7;
    if(FX()){ctx.fillStyle="rgba(255,255,255,.38)";ctx.beginPath();ctx.ellipse(-rx*.35,-ry*.48,rx*.32,ry*.16,-.25,0,6.28);ctx.fill();ctx.strokeStyle="rgba(255,255,255,.22)";ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(0,0,rx*.82,ry*.72,0,3.5,5.6);ctx.stroke();}
    if(face){const e=small?.8:1;ctx.fillStyle="#fff";[-1,1].forEach(s=>{ctx.beginPath();ctx.ellipse(rx*.22+s*rx*.2,-ry*.12,3.6*e,4.6*e,0,0,6.28);ctx.fill();});
      ctx.fillStyle="#241015";[-1,1].forEach(s=>{ctx.beginPath();ctx.arc(rx*.26+s*rx*.2,-ry*.08,2.1*e,0,6.28);ctx.fill();});
      ctx.strokeStyle="#241015";ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(rx*.26,ry*.18,4*e,.2,Math.PI-.2);ctx.stroke();
      for(let i=0;i<(o2||0);i++){const a=Math.PI*.7+i*(Math.PI*1.6/CAP);ctx.fillStyle="#9fe9ff";ctx.beginPath();ctx.arc(Math.cos(a)*(rx+3),Math.sin(a)*(ry+3),small?2.6:3.2,0,6.28);ctx.fill();}}
    ctx.restore();
  }
  function drawO2(x,y){ctx.fillStyle="#c7f2ff";ctx.strokeStyle="#2b88b5";ctx.lineWidth=1.5;[-5,5].forEach(o=>{ctx.beginPath();ctx.arc(x+o,y,7,0,6.28);ctx.fill();ctx.stroke();});
    ctx.fillStyle="#0d4a66";ctx.font=`700 ${fs(9)}px Lexend,sans-serif`;ctx.textAlign="center";ctx.fillText("O₂",x,y+3);}
  function drawAlv(x,wy,side,dk){ctx.fillStyle=dk?"#f4d7e0":"#fff4f6";ctx.strokeStyle=dk?"#c27a8e":"#d892a4";ctx.lineWidth=2;
    [[-16,10,15],[12,8,17],[-2,22,13]].forEach(([dx,dy,r])=>{ctx.beginPath();ctx.arc(x+dx,wy-side*(dy-4),r,0,6.28);ctx.fill();ctx.stroke();});
    ctx.fillStyle=dk?"#8a4a5e":"#d892a4";ctx.font=`600 ${fs(10)}px Lexend,sans-serif`;ctx.textAlign="center";ctx.fillText("air sac",x,wy+side*14);}
  function drawCell(x,wy,f,dk){const h=46,w=72,yy=side=>side<0?wy-16:wy-h+16;const y=yy(f.side);
    if(FX()){ctx.fillStyle=dk?"rgba(0,0,0,.3)":"rgba(110,30,20,.18)";rr(x-w/2+3,y+4,w,h,14);ctx.fill();
      const c0=f.glow>0?"#fff2b0":(dk?"#a8705e":"#f4c9b0"),cg=ctx.createLinearGradient(0,y,0,y+h);cg.addColorStop(0,shadeHex(c0,1.12));cg.addColorStop(1,shadeHex(c0,.86));ctx.fillStyle=cg;}
    else ctx.fillStyle=f.glow>0?"#fff2b0":(dk?"#a8705e":"#f4c9b0");
    ctx.strokeStyle=dk?"#e0a48e":"#b56a52";ctx.lineWidth=2;rr(x-w/2,y,w,h,14);ctx.fill();ctx.stroke();
    if(FX()&&f.glow>0){ctx.save();ctx.globalAlpha=Math.min(1,f.glow)*.5;ctx.strokeStyle="#fff7c8";ctx.lineWidth=6;rr(x-w/2-3,y-3,w+6,h+6,16);ctx.stroke();ctx.restore();}
    ctx.fillStyle=dk?"#5a2a52":"#7b4a8f";ctx.beginPath();ctx.arc(x-12,y+h/2,8,0,6.28);ctx.fill();
    ctx.fillStyle="#e88a3a";[[10,-8],[18,8]].forEach(([dx,dy])=>{ctx.beginPath();ctx.ellipse(x+dx,y+h/2+dy,6,3.2,.4,0,6.28);ctx.fill();});
    const by=f.side<0?wy+36:wy-36;
    if(f.need>0){ctx.fillStyle=f.sugar?"#ffffffee":"#ffffffaa";rr(x-24,by-12,48,24,12);ctx.fill();ctx.fillStyle="#0d4a66";ctx.font=`700 ${fs(12)}px Lexend,sans-serif`;ctx.textAlign="center";
      ctx.fillText(f.sugar?`O₂ ×${f.need}`:"wait",x+(f.sugar?0:6),by+4);if(sugarMode&&f.sugar)drawSugar(x+30,by,6);if(!f.sugar){ctx.globalAlpha*=.45;drawSugar(x-16,by,6);ctx.globalAlpha/=.45;}}
    else{ctx.font=`${fs(16)}px sans-serif`;ctx.textAlign="center";ctx.fillText("⚡",x,by+6);}}
  function drawSugar(x,y,r){ctx.fillStyle="#ffcf3f";ctx.strokeStyle="#a07000";ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.stroke();}
  function drawLeak(x,f,dk){const plugged=f.plugs>=2;const y=bot();ctx.fillStyle=dk?"#140507":"#5a1a14";ctx.beginPath();ctx.ellipse(x,y+10,48,22,0,Math.PI,0);ctx.fill();
    if(f.plugs){ctx.strokeStyle="#f3d27a";ctx.lineWidth=2;for(let i=0;i<(plugged?7:3);i++){ctx.beginPath();ctx.moveTo(x-44+i*13,y-12);ctx.lineTo(x-30+i*11,y+8);ctx.stroke();}}
    ctx.font=`700 ${fs(13)}px Lexend,sans-serif`;ctx.textAlign="center";const lt=plugged?"plugged ✓":`scrape: ${f.plugs}/2 platelets`;ctx.lineWidth=4;ctx.strokeStyle="#2a0a10";ctx.strokeText(lt,x,y-30);ctx.fillStyle=plugged?"#d6ffe0":"#ffe0a8";ctx.fillText(lt,x,y-30);}
  function drawGerm(m){ctx.save();ctx.translate(m.x,m.y);ctx.rotate(RM?0:Math.sin(m.ph*.5)*.3);
    ctx.strokeStyle="#3f8a2e";ctx.lineWidth=2;for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*m.r,Math.sin(a)*m.r*.7);ctx.lineTo(Math.cos(a)*(m.r+7),Math.sin(a)*(m.r*.7+6));ctx.stroke();}
    ctx.fillStyle="#7ddc6a";ctx.beginPath();ctx.ellipse(0,0,m.r,m.r*.7,0,0,6.28);ctx.fill();ctx.strokeStyle="#2f6a22";ctx.stroke();
    ctx.fillStyle="#4fa83f";[[-6,4],[6,-4],[2,6]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,2.4,0,6.28);ctx.fill();});
    ctx.fillStyle="#fff";[-5,5].forEach(s=>{ctx.beginPath();ctx.arc(s-4,-3,3.2,0,6.28);ctx.fill();});ctx.fillStyle="#1a2a12";[-5,5].forEach(s=>{ctx.beginPath();ctx.arc(s-5,-2,1.6,0,6.28);ctx.fill();});
    ctx.strokeStyle="#1a2a12";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-12,-8);ctx.lineTo(-6,-6);ctx.moveTo(2,-6);ctx.lineTo(8,-8);ctx.stroke();ctx.restore();}
  function drawWBC(m){ctx.save();ctx.translate(m.x,m.y);const r=m.r*(m.eat>0?1.12:1);
    ctx.fillStyle="#efe6ff";ctx.strokeStyle="#8a74c4";ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.28,w=r*(1+.08*Math.sin(a*5+m.ph));ctx.lineTo(Math.cos(a)*w,Math.sin(a)*w*.9);}ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#8c5bd1";[[-8,4,8],[4,8,7],[10,-2,6]].forEach(([x,y,rr2])=>{ctx.beginPath();ctx.arc(x,y,rr2,0,6.28);ctx.fill();});
    ctx.fillStyle="#2a1840";[-1,1].forEach(s=>{ctx.beginPath();ctx.arc(s*8-2,-10,2.6,0,6.28);ctx.fill();});
    ctx.strokeStyle="#2a1840";ctx.lineWidth=2;ctx.beginPath();ctx.arc(-2,-5,5,.2,Math.PI-.2);ctx.stroke();ctx.restore();}
  function drawPlt(m){ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.ph*.3);ctx.fillStyle="#f3d27a";ctx.strokeStyle="#a8862a";ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,0,m.r,m.r*.6,0,0,6.28);ctx.fill();ctx.stroke();
    ctx.fillStyle="#c9a43c";ctx.beginPath();ctx.arc(-3,0,2,0,6.28);ctx.arc(3,1,1.6,0,6.28);ctx.fill();ctx.restore();}

  /* ---- loop + overlay ---- */
  let last=0;
  function loop(t){if(!S.alive)return;const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(!S.paused&&!S.ended)for(let i=0;i<(S.mult||1)&&!S.ended;i++)step(dt);draw();S.raf=requestAnimationFrame(loop);}
  const ov=$("ov");
  function overlay(html,btn,fn){ov.hidden=false;ov.innerHTML=`<div>${html}<button id="ovb">${btn}</button></div>`;const b=$("ovb");b.onclick=fn;setTimeout(()=>b.focus(),30);}
  function start(){S.paused=false;S.started=true;ov.hidden=true;last=0;cv.focus();say("Go!");}
  function pause(){if(!S.started||S.ended)return;S.paused=true;overlay(`<h3>Paused</h3><p>Rubi is waiting.</p>`,"▶ Keep going",start);}
  function end(){S.ended=true;
    let msg;
    if(lungs){msg=`<h3>🫁 Lungs done</h3><p>Rubi loaded ${stats.o2in} oxygen and now carries ${cur.o2} of ${CAP}. She dropped off ${stats.dropped} carbon dioxide for you to breathe out.${buddy?` Her teammate carries ${buddy.o2} oxygen.`:""}</p>${cur.o2<4?"<p>Low on oxygen. Steer into the oxygen bubbles next time.</p>":""}`;}
    else{msg=`<h3>${narrow?"🧠":"🫀"} Capillaries done</h3><p>${buddy?"Rubi and her teammate":"Rubi"} delivered ${stats.delivered} oxygen here. Total so far: ${cur.delivered}${cur.goal?" (goal "+cur.goal+")":""}.</p>${leakMode?`<p>Leaks plugged: ${cur.plugged} of ${cur.leaks}.</p>`:""}<p>Now she's dark red again and heads back to the heart through the veins.</p>`;}
    overlay(msg,"Continue ▶",()=>{stopSwim();done();});say(ov.textContent);}
  overlay(`<h3>${lungs?"🫁":"🫀"} ${esc(organName)}</h3><p>${esc(howTo)}</p>${opt.bpm?`<p>❤️ Heart rate: ${opt.bpm} beats per minute. Everything moves faster!</p>`:""}${buddy?"<p>🔴 Your teammate swims next to Rubi and carries oxygen too.</p>":""}`,"▶ Start",start);
  S.raf=requestAnimationFrame(loop);
  {const r=cv.getBoundingClientRect();if(r.bottom>innerHeight)window.scrollTo(0,Math.max(0,r.top+scrollY-(innerWidth<640?12:80)));}

  /* ---- input ---- */
  S.kd=e=>{if(!SW||SW!==S)return;const k=e.key;
    if(["ArrowUp","w","W"].includes(k)){keyDir=-1;ptr=null;e.preventDefault();}
    else if(["ArrowDown","s","S"].includes(k)){keyDir=1;ptr=null;e.preventDefault();}
    else if(k===" "&&S.started&&!S.paused&&!S.ended){e.preventDefault();callWBC();}
    else if((k==="p"||k==="P"||k==="Escape")&&S.started&&!S.ended){e.preventDefault();S.paused?start():pause();}};
  S.ku=e=>{if(["ArrowUp","w","W","ArrowDown","s","S"].includes(e.key))keyDir=0;};
  addEventListener("keydown",S.kd);addEventListener("keyup",S.ku);
  const toV=e=>{const r=cv.getBoundingClientRect();return(e.clientY-r.top)/r.height*VH;};
  let down=false;
  cv.addEventListener("pointerdown",e=>{down=true;ptr=toV(e);try{cv.setPointerCapture(e.pointerId);}catch(_){}});
  cv.addEventListener("pointermove",e=>{if(down||e.pointerType==="mouse")ptr=toV(e);});
  cv.addEventListener("pointerup",()=>{down=false;});cv.addEventListener("pointercancel",()=>{down=false;});
  cv.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&!down)ptr=null;});
  const hold=(id,v)=>{const b=$(id);const on=e=>{e.preventDefault();btnDir=v;ptr=null;},off=()=>{btnDir=0;};b.addEventListener("pointerdown",on);["pointerup","pointerleave","pointercancel"].forEach(t=>b.addEventListener(t,off));
    b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();btnDir=v;ptr=null;}});b.addEventListener("keyup",off);b.addEventListener("click",e=>{if(e.detail===0){R.ty=clamp(R.ty+v*60,top()+20,bot()-20);}});};
  hold("up",-1);hold("dn",1);
  function callWBC(){if(!(cfg.germs||leakMode))return;if(wbcCD>0){if(!fx.some(e=>e.k==="txt"&&e.wait))fx.push({k:"txt",x:RX(),y:R.y-40,t:"Help is on its way…",c:"#e6dcff",life:1.1,wait:1});return;}wbcCD=5;spawnWBC(true);say("A white blood cell is coming.");}
  const wb=$("wbcb");if(wb)wb.onclick=()=>{if(S.started&&!S.paused)callWBC();};
  $("pz").onclick=()=>S.paused?(S.started?start():null):pause();
  S.rs=()=>{const oldVW=VW;size();R.y=clamp(R.y,top()+18,bot()-18);};addEventListener("resize",S.rs);
  S.vis=()=>{if(document.visibilityState==="hidden")pause();};document.addEventListener("visibilitychange",S.vis);
  S.test={get:()=>({d,L,R,VW,fixed,mov,cur,ended:S.ended,started:S.started}),
    /* testing hooks: jump forward, move Rubi */
    skip:f=>{d=Math.min(L-1,d+L*f);},setY:y=>{R.ty=y;ptr=y;},RX,wallY,top,bot,buddy};
}

menu();
window.BCR={menu,startMission,startFree,get sw(){return SW;},get cur(){return cur;}};

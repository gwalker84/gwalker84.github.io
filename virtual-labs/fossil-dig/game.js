/* Fossil Dig game logic. Data (PER, ROCK, F, D, CH) is in index.html. */
const GS=MWGame({name:"Fossil Dig",key:"fdig",area:"sci",site:"Science Lab",where:()=>cur?`${CH[cur.ch].t}, ${cur.where||""}`:"Dig sites"});
GS.box($("save"));
let P={stars:{},found:{}};try{P=Object.assign(P,JSON.parse(localStorage.getItem("fossilDig1"))||{});}catch(e){}
function saveP(){try{localStorage.setItem("fossilDig1",JSON.stringify(P));}catch(e){}}
const totalStars=()=>Object.values(P.stars).reduce((a,b)=>a+b,0);
const nFound=()=>FIDS.filter(id=>P.found[id]).length;
let cur=null,tool="pick";
const ST_=s=>"★".repeat(s)+"☆".repeat(3-s);

/* ---------- grading ---------- */
function grade(tag,ok,std,bucket){
  if(cur.first[tag]!==undefined)return false;cur.first[tag]=ok;
  GS.answer(std||cur.std,ok);const b=cur.sc[bucket]||(cur.sc[bucket]=[0,0]);b[1]++;if(ok)b[0]++;return true;
}
/* a multiple-choice question; retry until right; onDone after Next */
function qUI(q,tag,bucket,onDone,head){
  const order=shuffle(q.o.map((_,i)=>i));
  $("stage").innerHTML=hud()+(head||"")+`<p><b>${esc(q.q)}</b></p><div class="opts" id="opts">${order.map(i=>`<button type="button" data-o="${i}">${esc(q.o[i])}</button>`).join("")}</div><div id="qfb"></div>`;
  $("opts").onclick=e=>{const b=e.target.closest("button[data-o]");if(!b||b.disabled)return;const i=+b.dataset.o,ok=i===q.a;
    grade(tag,ok,q.std,bucket);
    if(!ok){b.classList.add("no");b.disabled=true;b.classList.add("shake");$("qfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> Look at the evidence again and try another answer.</div>`;say("Not quite. Try another answer.");return;}
    b.classList.add("ok");$("opts").querySelectorAll("button").forEach(x=>x.disabled=true);
    $("qfb").innerHTML=`<div class="fb ok"><b class="okt">Yes!</b> ${esc(q.why)}</div><div class="row"><button type="button" id="nq">Next →</button></div>`;
    say("Correct. "+q.why);$("nq").onclick=onDone;$("nq").focus();};
}

/* ---------- side panel ---------- */
function side(){
  const s=$("side");
  if(!cur){s.innerHTML=`<h3>How to dig</h3><ul><li><b>Tap a square</b> to dig it.</li><li><b>⛏️ Pick:</b> uses 1 dig, but it can crack a fossil.</li><li><b>🖌️ Brush:</b> uses 2 digs and never cracks a fossil.</li><li>A dug square shows a <b>number</b>: how many fossils are in the 8 squares touching it.</li><li>Find every fossil before your digs run out, then identify it.</li><li>When every layer is dug, put the layers in order and date them.</li></ul>
<p class="k">🦴 Fossils collected: <b>${nFound()} of ${FIDS.length}</b></p><button type="button" class="g" id="coll">📖 Fossil collection</button>
<details><summary>For teachers</summary><p><b>6.ESS1.4:</b> evidence from rock strata and the geologic time scale (6th grade weeks 16 to 18). Sites 1 to 5.</p><p><b>8.LS4.1:</b> patterns in the fossil record: diversity, extinction and change (8th grade weeks 25, 26 and 28). Extinction and horse questions in sites 4 and 5, and all of the Museum of Deep Time.</p><p>Scores save to your results sheet when a student is signed in: right and wrong answers by standard and a row for each finished site.</p><p>The dig sites are made up. The fossils are real kinds found in rocks like these, many of them in Oklahoma. Age ranges are rounded.</p></details>`;
    $("coll").onclick=collection;return;}
  const C=CH[cur.ch];
  if(C.museum){s.innerHTML=`<h3>Eras of Earth's history</h3><ul><li><b>Cenozoic:</b> 66 million years ago to today ("recent life")</li><li><b>Mesozoic:</b> 252 to 66 million years ago ("middle life")</li><li><b>Paleozoic:</b> 541 to 252 million years ago ("ancient life")</li></ul><p class="k">Earth is about 4.6 billion years old. Before the Paleozoic, almost all life was tiny and soft, so it left few fossils.</p><button type="button" class="g" id="quit">← Dig sites</button>`;$("quit").onclick=menu;return;}
  const fl=cur.found.map(x=>`<div class="fossil" title="${esc(F[x.id].n)}">${ico(x.id,x.cr)}</div>`).join("");
  s.innerHTML=`<h3>${C.e} ${esc(C.t)}</h3><p class="k">${esc(C.where)}</p><h3 style="margin-top:8px">Rock column</h3><div class="colwrap">${colSVG(cur.ch,cur.done,cur.phase==="read")}</div>
<p class="k">Top of the column is the ground surface.</p>${fl?`<h3>Found here</h3><div class="found">${fl}</div>`:""}
<details><summary>Rock-reading rules</summary><ul><li><b>Superposition:</b> lower layers formed first.</li><li><b>Cross-cutting:</b> a dike or fault is younger than the layers it cuts.</li><li><b>Erosion gap:</b> a wavy surface where rock was worn away and time is missing.</li><li><b>Index fossil:</b> lived a short time over a wide area, so it dates a layer.</li></ul></details>
<div class="row"><button type="button" class="g" id="quit">← Dig sites</button></div>`;
  $("quit").onclick=()=>{if(cur.phase!=="done"&&!confirm("Leave this dig site? Your progress on this site will be lost."))return;menu();};
}

/* ---------- rock column drawing ---------- */
let svgN=0;
function colSVG(c,upto,showFeat){
  const C=CH[c],W=300,top=18;let y=top;const ys=C.L.map(l=>{const h=l.thin?14:46,o={y0:y,y1:y+h};y+=h;return o;});const H=y+4;
  const id="cl"+(svgN++),fault=showFeat&&C.feats.find(f=>f.k==="fault"),dike=showFeat&&C.feats.find(f=>f.k==="dike"),gaps=showFeat?C.feats.filter(f=>f.k==="gap"):[];
  let s=`<svg class="col" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rock column for ${esc(C.t)}"><defs><clipPath id="${id}"><rect x="0" y="0" width="${W}" height="${H-4}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="${W}" height="${top-5}" fill="#9fd3f2"/><rect y="${top-6}" width="${W}" height="6" fill="#5f8f3a"/>`;
  const fy0=fault?ys[fault.top].y0:0,fy1=H,xAt=yy=>186-(yy-fy0)*34/(fy1-fy0),o=11;
  C.L.forEach((l,i)=>{const R=ROCK[l.r],{y0,y1}=ys[i];
    if(i>=upto){if(i===upto)s+=`<rect x="0" y="${y0}" width="${W}" height="${H-y0}" fill="#4a3b2a"/><text x="${W/2}" y="${(y0+Math.min(H,y0+60))/2+5}" text-anchor="middle" font-family="Lexend,sans-serif" font-size="13" fill="#d9c9ad">Not dug yet</text>`;return;}
    const fill=`fill="${R.c}"`,pat=`fill="url(#p-${R.p})"`;
    if(fault&&i>=fault.top){const a=xAt(y0),b=xAt(y1);
      const L=`0,${y0} ${a},${y0} ${b},${y1} 0,${y1}`,Rp=`${a},${y0+o} ${W},${y0+o} ${W},${y1+o} ${b},${y1+o}`;
      s+=`<polygon points="${L}" ${fill}/><polygon points="${L}" ${pat}/><polygon points="${Rp}" ${fill}/><polygon points="${Rp}" ${pat}/>`;
      if(i===fault.top&&i>0){const Ra=ROCK[C.L[i-1].r];s+=`<polygon points="${a},${y0} ${W},${y0} ${W},${y0+o} ${a},${y0+o}" fill="${Ra.c}"/>`;}
    }else s+=`<rect x="0" y="${y0}" width="${W}" height="${y1-y0}" ${fill}/><rect x="0" y="${y0}" width="${W}" height="${y1-y0}" ${pat}/>`;
    s+=`<line x1="0" x2="${W}" y1="${y1}" y2="${y1}" stroke="#0005"/>`;
  });
  if(fault&&upto>fault.top)s+=`<line x1="${xAt(fy0)}" y1="${fy0}" x2="${xAt(fy1)}" y2="${fy1}" stroke="#1d1208" stroke-width="3.5"/>`;
  if(dike&&upto>=C.L.length){const yt=ys[dike.top].y0,yb=H,m1=yt+(yb-yt)*.66,m2=yt+(yb-yt)*.33;s+=`<polygon points="96,${yb} 122,${yb} 116,${m1} 129,${m2} 120,${yt} 103,${yt} 109,${m2} 94,${m1}" fill="#b23a2a" stroke="#5e170e" stroke-width="2"/>`;}
  gaps.forEach(g=>{if(upto>g.at){const yy=ys[g.at].y0;let p=`M0 ${yy}`;for(let x=0;x<=W;x+=20)p+=` Q${x+10} ${yy+(x/20%2?6:-6)} ${x+20} ${yy}`;s+=`<path d="${p}" fill="none" stroke="#1d1208" stroke-width="3"/>`;}});
  s+=`</g>`;
  C.L.forEach((l,i)=>{if(i>=upto)return;const R=ROCK[l.r],{y0,y1}=ys[i],m=(y0+y1)/2;
    s+=l.thin?`<text x="${W-8}" y="${m+4}" text-anchor="end" font-family="Fredoka,Lexend,sans-serif" font-size="12" fill="${R.ink}">${LET[i]} · ${esc(R.n)}</text>`:
      `<text x="10" y="${m+6}" font-family="Fredoka,Lexend,sans-serif" font-size="18" fill="${R.ink}">${LET[i]}</text><text x="30" y="${m+5}" font-family="Lexend,sans-serif" font-size="13" fill="${R.ink}">${esc(R.n)}</text>`;});
  if(dike&&upto>=C.L.length)s+=`<text x="132" y="${H-12}" font-family="Lexend,sans-serif" font-size="12" font-weight="600" fill="#fff" stroke="#5e170e" stroke-width="3" paint-order="stroke">Lava dike</text>`;
  if(fault&&upto>fault.top)s+=`<text x="${W-8}" y="${H-10}" text-anchor="end" font-family="Lexend,sans-serif" font-size="12" font-weight="600" fill="#fff" stroke="#1d1208" stroke-width="3" paint-order="stroke">Fault</text>`;
  return s+`</svg>`;
}

/* ---------- range chart ---------- */
function pos(ma,a){const p=ma>=541?0:perOf(ma);const P_=PER[p];return p-a+(P_[1]-Math.min(ma,P_[1]))/(P_[1]-P_[2]);}
function rangeChart(ids,win,ov){
  const [a,b]=win,N=b-a+1,bg=`background-image:repeating-linear-gradient(90deg,transparent 0 calc(${100/N}% - 1px),var(--line) calc(${100/N}% - 1px) ${100/N}%)`;
  const bar=(r,cls)=>{let l=pos(r[0],a),rr=r[1]<=0?12-a:pos(r[1],a);const cl=l<0,cr=rr>N;l=Math.max(0,l);rr=Math.min(N,rr);if(rr<=0||l>=N)return "";return `<i class="${cls||""}${cl?" l":""}${cr?" r":""}" style="left:${(l/N*100).toFixed(2)}%;width:${Math.max(1.5,(rr-l)/N*100).toFixed(2)}%"></i>`;};
  let h=`<div class="rc" role="table" aria-label="Range chart"><div class="rw" role="row"><span class="k">Fossil</span><div class="hd" style="grid-template-columns:repeat(${N},minmax(0,1fr))">${PER.slice(a,b+1).map((p,i)=>`<span title="${p[0]}">${SHORT[a+i]}</span>`).join("")}</div></div>`;
  ids.forEach(id=>{const f=F[id];const older=f.r[0]>PER[a][1],younger=f.r[1]<PER[b][2]||(b<11&&f.r[1]<PER[b][2]);
    h+=`<div class="rw" role="row"><span class="nm">${esc(f.n)}${older||younger?`<br><span class="ar">${older?"← lived earlier too":""}${older&&younger?" · ":""}${younger?"lived later too →":""}</span>`:""}</span><div class="tr" style="${bg}">${bar(f.r)}</div></div>`;});
  if(ov)h+=`<div class="rw" role="row"><span class="nm"><b>Overlap</b></span><div class="tr" style="${bg}">${bar(ov,"ov")}</div></div>`;
  return h+`</div><p class="k" style="margin-top:0">${PER.slice(a,b+1).map((p,i)=>`${SHORT[a+i]} = ${p[0]}`).join(" · ")}</p>`;
}
const layerRange=l=>{let o=999,y=-1;l.f.forEach(id=>{o=Math.min(o,F[id].r[0]);y=Math.max(y,F[id].r[1]);});return [o,y];};
const layerPer=l=>{const [o,y]=layerRange(l);return perOf((o+y)/2);};

/* ---------- menu & collection ---------- */
function menu(){
  cur=null;side();
  const next=CH.findIndex((c,i)=>!P.stars[i]);
  $("stage").innerHTML=`<h2>Pick a dig site</h2><p>Dig down through the rock one layer at a time. Every fossil you find is a clue to when that layer formed and what this place was like.</p>
<div class="hud"><span class="pill">⭐ ${totalStars()} of ${CH.length*3} stars</span><span class="pill">🦴 ${nFound()} of ${FIDS.length} fossils</span></div>
<div class="chaps">${CH.map((c,i)=>`<button type="button" data-ch="${i}" class="${i===next?"next":""}"><span class="e">${c.e}</span><b>${i+1}. ${esc(c.t)}</b><small>${esc(c.learn)}</small><span class="stars" aria-label="${P.stars[i]||0} of 3 stars">${ST_(P.stars[i]||0)}</span></button>`).join("")}</div>`;
  $("stage").querySelectorAll("[data-ch]").forEach(b=>b.onclick=()=>startCh(+b.dataset.ch));
  scrollTo(0,0);
}
function collection(){
  side();
  $("stage").innerHTML=`<h2>📖 Fossil collection</h2><p>${nFound()} of ${FIDS.length} fossils found. Dig at more sites to fill your collection.</p>${FIDS.map(id=>P.found[id]?gcard(id):`<div class="gcard"><div class="fossil" style="filter:grayscale(1) brightness(.5)">${ico(id)}</div><div><b>Not found yet</b><small>Keep digging!</small></div></div>`).join("")}<div class="row"><button type="button" id="back">← Dig sites</button></div>`;
  $("back").onclick=menu;scrollTo(0,0);
}

/* ---------- dig site ---------- */
function hud(){const C=CH[cur.ch];if(C.museum)return `<div class="hud"><span class="pill">${C.e} ${esc(C.t)}</span><span class="pill">${esc(cur.where||"")}</span></div>`;
  const L=C.L;return `<div class="hud"><span class="pill">${C.e} ${esc(C.t)}</span>${cur.phase==="read"?`<span class="pill">Reading the rocks</span>`:`<span class="pill">Layer ${LET[cur.li]} · ${cur.li+1} of ${L.length}</span>`}${cur.phase==="dig"&&!L[cur.li].thin?`<span class="pill" id="dl">⛏️ Digs left: ${cur.left}</span><span class="pill" id="fl">🦴 ${cur.lf.length} of ${L[cur.li].f.length} found</span>`:""}</div>`;}
function startCh(c){
  const C=CH[c];cur={ch:c,std:C.museum?"8.LS4.1":"6.ESS1.4",first:{},sc:{},found:[],cracks:0,crew:false,li:0,done:0,phase:"intro",where:"Start"};
  if(C.museum)return museum();
  side();
  $("stage").innerHTML=hud()+`<h2>${C.e} ${esc(C.t)}</h2><p class="k">${esc(C.where)}</p><p>${esc(C.intro)}</p><p>${C.L.length} layers to dig. ${C.date?"You'll date each layer with the geologic time scale.":"You'll put the layers in order from oldest to youngest."}</p><div class="row"><button type="button" id="go">Start digging ⛏️</button></div>`;
  $("go").onclick=layerStart;scrollTo(0,0);
}
function layerStart(){
  const l=CH[cur.ch].L[cur.li];cur.phase="dig";cur.where=`Layer ${LET[cur.li]}`;cur.lf=[];
  if(l.thin){side();const R=ROCK[l.r];qUI(l.env,"env"+cur.li,"id",logLayer,`<h2>Layer ${LET[cur.li]} · ${esc(R.n)}</h2><p>${esc(l.card)}</p>`);return;}
  const n=24,spots=shuffle([...Array(n).keys()]).slice(0,l.f.length);
  cur.grid=[...Array(n)].map((_,i)=>({f:null,dug:false,cr:false,h:0}));
  spots.forEach((s,k)=>cur.grid[s].f=l.f[k]);
  cur.grid.forEach((g,i)=>{const r=Math.floor(i/6),c=i%6;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr<0||rr>3||cc<0||cc>5)continue;if(cur.grid[rr*6+cc].f)g.h++;}});
  cur.left=8+2*l.f.length;cur.msg="";
  side();renderDig();scrollTo(0,0);
}
function renderDig(){
  const l=CH[cur.ch].L[cur.li],R=ROCK[l.r];
  $("stage").innerHTML=hud()+`<h2>Layer ${LET[cur.li]} · ${esc(R.n)}</h2><p class="k">${esc(R.d)}</p>
<div class="tools" role="group" aria-label="Digging tool"><button type="button" data-tool="pick" aria-pressed="${tool==="pick"}">⛏️ Pick · 1 dig</button><button type="button" data-tool="brush" aria-pressed="${tool==="brush"}">🖌️ Brush · 2 digs</button></div>
<div class="grid" id="grid" style="--rk:${R.c};--rki:${R.ink}">${cur.grid.map((g,i)=>sqHTML(g,i,R)).join("")}</div>
<p class="k" style="text-align:center">Numbers count the fossils in the 8 squares touching a dug square. Use the brush near big numbers.</p><div id="dfb">${cur.msg||""}</div>`;
  $("stage").querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>{tool=b.dataset.tool;$("stage").querySelectorAll("[data-tool]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.tool===tool));});
  $("grid").onclick=e=>{const b=e.target.closest("[data-i]");if(b)digAt(+b.dataset.i);};
}
function sqHTML(g,i,R){const r=Math.floor(i/6)+1,c=i%6+1;
  if(!g.dug)return `<button type="button" class="sq pat-${R.p}" style="--i:${i}" data-i="${i}" aria-label="Dig row ${r}, column ${c}"></button>`;
  if(g.f)return `<button type="button" class="sq pat-${R.p} dug fos${g.newf?" newf":""}" data-i="${i}" aria-label="${esc(F[g.f].n)}${g.cr?", cracked":""}${g.crew?", dug by your crew":""}" disabled>${ico(g.f,g.cr)}</button>`;
  return `<button type="button" class="sq pat-${R.p} dug" data-i="${i}" aria-label="Empty, ${g.h} fossil${g.h===1?"":"s"} touching" disabled><span class="hn">${g.h||""}</span></button>`;}
function digAt(i){
  const g=cur.grid[i],l=CH[cur.ch].L[cur.li];if(g.dug||cur.phase!=="dig")return;
  const cost=tool==="brush"?2:1;
  if(cur.left<cost){cur.msg=`<div class="fb no">The brush needs 2 digs and you have 1 left. Switch to the pick.</div>`;renderDig();return;}
  cur.left-=cost;g.dug=true;cur.grid.forEach(x=>x.newf=false);
  if(g.f){g.cr=tool==="pick"&&Math.random()<.5;g.newf=true;if(g.cr)cur.cracks++;cur.lf.push({id:g.f,cr:g.cr});
    cur.msg=g.cr?`<div class="fb no">⛏️ <b>Crack!</b> You found a fossil, but the pick cracked it. Try the brush near numbers.</div>`:`<div class="fb ok">🦴 <b>You found a fossil!</b>${tool==="brush"?" The brush kept it safe.":" Lucky: the pick didn't crack it."}</div>`;say(g.cr?"You found a fossil, but it cracked.":"You found a fossil!");}
  else{cur.msg="";say(g.h?`Empty. ${g.h} fossil${g.h>1?"s":""} touching this square.`:"Empty. No fossils touching.");}
  const left=l.f.length-cur.lf.length;
  if(!left){renderDig();return layerCleared(false);}
  if(cur.left<=0){cur.crew=true;cur.grid.forEach(x=>{if(x.f&&!x.dug){x.dug=true;x.crew=true;cur.lf.push({id:x.f,cr:false,crew:true});}});renderDig();return layerCleared(true);}
  renderDig();
}
function layerCleared(crew){
  cur.phase="cleared";
  $("dfb").innerHTML=(crew?`<div class="fb no">⏱️ <b>Out of digs.</b> Your crew dug out the last fossil${CH[cur.ch].L[cur.li].f.length-cur.lf.filter(x=>!x.crew).length>1?"s":""} for you.</div>`:`<div class="fb ok">✅ <b>Layer ${LET[cur.li]} cleared!</b> You found every fossil with ${cur.left} dig${cur.left===1?"":"s"} to spare.</div>`)+`<div class="row"><button type="button" id="idgo">Identify the fossils →</button></div>`;
  $("stage").querySelectorAll("[data-tool]").forEach(b=>b.disabled=true);
  $("idgo").onclick=()=>{cur.k=0;idStep();};$("idgo").focus();
}
function idStep(){
  const l=CH[cur.ch].L[cur.li];if(cur.k>=cur.lf.length){return qUI(l.env,"env"+cur.li,"id",logLayer,`<h2>Where did layer ${LET[cur.li]} form?</h2><p class="k">${esc(ROCK[l.r].n)}: ${esc(ROCK[l.r].d)}</p><div class="found">${cur.lf.map(x=>fbox(x.id,x.cr)).join("")}</div>`);}
  cur.phase="id";cur.where=`Layer ${LET[cur.li]}, identifying`;
  const x=cur.lf[cur.k],f=F[x.id],pool=shuffle(FIDS.filter(id=>id!==x.id&&!l.f.includes(id))).slice(0,2),opts=shuffle([x.id,...pool]);
  $("stage").innerHTML=hud()+`<h2>What did you find?</h2><div class="idbox">${fbox(x.id,x.cr)}<div><p class="k">Fossil ${cur.k+1} of ${cur.lf.length} in layer ${LET[cur.li]}</p><p><b>Field notes:</b> ${esc(f.clue)}.</p></div></div><div class="opts" id="opts">${opts.map(id=>`<button type="button" data-f="${id}">${esc(F[id].n)}</button>`).join("")}</div><div id="qfb"></div>`;
  $("opts").onclick=e=>{const b=e.target.closest("button[data-f]");if(!b||b.disabled)return;const ok=b.dataset.f===x.id;grade(`id${cur.li}-${cur.k}`,ok,cur.std,"id");
    if(!ok){b.classList.add("no","shake");b.disabled=true;$("qfb").innerHTML=`<div class="fb no"><b class="not">Not that one.</b> ${esc(F[b.dataset.f].n)}: ${esc(F[b.dataset.f].clue.toLowerCase())}. Compare with your field notes.</div>`;say("Not that one. Try again.");return;}
    b.classList.add("ok");$("opts").querySelectorAll("button").forEach(z=>z.disabled=true);
    if(!P.found[x.id]){P.found[x.id]=1;saveP();}
    if(!cur.found.some(z=>z.id===x.id))cur.found.push({id:x.id,cr:x.cr});
    $("qfb").innerHTML=gcard(x.id,x.cr)+`<div class="row"><button type="button" id="nq">Next →</button></div>`;say("Correct. "+f.n);
    $("nq").onclick=()=>{cur.k++;idStep();};$("nq").focus();side();};
}
function logLayer(){
  cur.done=cur.li+1;cur.li++;
  if(cur.li<CH[cur.ch].L.length)return layerStart();
  readStart();
}

/* ---------- reading the column ---------- */
function readStart(){
  const C=CH[cur.ch];cur.phase="read";cur.where="Reading the rocks";
  const S=[{t:"intro"},{t:"order"}];(C.pre||[]).forEach(q=>S.push({t:"q",q}));
  if(C.date)for(let i=C.L.length-1;i>=0;i--)if(!C.L[i].thin)S.push({t:"date",li:i});
  C.ex.forEach(q=>S.push({t:"q",q}));cur.S=S;cur.si=0;side();runStep();
}
function runStep(){
  const s=cur.S[cur.si];if(!s)return finish();
  const nx=()=>{cur.si++;runStep();};
  if(s.t==="intro"){const C=CH[cur.ch],fs=C.feats.map(f=>f.k==="dike"?`a <b>lava dike</b> (red) that cuts up through layers ${LET.slice(f.top,C.L.length).split("").join(", ")}`:f.k==="fault"?`a <b>fault</b>, a crack where the rock slipped, that breaks layer${C.L.length-f.top>1?"s":""} ${LET.slice(f.top,C.L.length).split("").join(", ")}`:`a wavy <b>erosion gap</b> on top of layer ${LET[f.at]}`);
    $("stage").innerHTML=hud()+`<h2>Every layer is dug!</h2><p>Your crew cleaned off the whole cliff face so you can see the full rock column${fs.length?`, including ${fs.join(" and ")}`:""}.</p><div class="colwrap">${colSVG(cur.ch,C.L.length,true)}</div><div class="row"><button type="button" id="nq">Put it in order →</button></div>`;
    $("nq").onclick=nx;scrollTo(0,0);return;}
  if(s.t==="order")return orderStep(nx);
  if(s.t==="q")return qUI(s.q,"q"+cur.si,"read",nx,`<h2>${cur.si<=2&&CH[cur.ch].pre?"Fossil clocks":"Explain the evidence"}</h2>`);
  if(s.t==="date")return dateStep(s.li,nx);
}
function tokLabel(t){const C=CH[cur.ch];if(FEAT[t])return `${FEAT[t].e} ${FEAT[t].n}`;const i=LET.indexOf(t);return `${t} · ${ROCK[C.L[i].r].n}`;}
function orderStep(nx){
  const C=CH[cur.ch],toks=shuffle(C.sol.slice());cur.seq=[];
  const draw=()=>{$("stage").innerHTML=hud()+`<h2>Oldest to youngest</h2><p>Tap the layers${C.feats.length?" and events":""} in the order they happened, <b>oldest first</b>.</p><div class="colwrap">${colSVG(cur.ch,C.L.length,true)}</div>
<div class="seq" id="seq" aria-label="Your order">${cur.seq.length?cur.seq.map((t,i)=>`<span>${i+1}. ${esc(tokLabel(t))}</span>`).join(""):'<span class="k" style="border:0;background:none;font-weight:400">Tap below to build your order</span>'}</div>
<div class="toks" id="toks">${toks.map(t=>`<button type="button" data-t="${t}" ${cur.seq.includes(t)?"disabled":""}>${esc(tokLabel(t))}</button>`).join("")}</div>
<div class="row"><button type="button" class="g" id="undo" ${cur.seq.length?"":"disabled"}>↶ Undo</button><button type="button" class="g" id="clr" ${cur.seq.length?"":"disabled"}>Clear</button><button type="button" id="chk" ${cur.seq.length===toks.length?"":"disabled"}>Check order</button></div><div id="ofb">${cur.ofb||""}</div>`;
    $("toks").onclick=e=>{const b=e.target.closest("[data-t]");if(!b||b.disabled)return;cur.seq.push(b.dataset.t);cur.ofb="";draw();};
    $("undo").onclick=()=>{cur.seq.pop();cur.ofb="";draw();};$("clr").onclick=()=>{cur.seq=[];cur.ofb="";draw();};
    $("chk").onclick=()=>{const ok=cur.seq.join()===C.sol.join();grade("order",ok,cur.std,"read");
      if(!ok){cur.ofb=`<div class="fb no"><b class="not">Not yet.</b> ${esc(orderHint(cur.seq,C))}</div>`;draw();$("ofb").scrollIntoView({block:"nearest"});say("Not yet. "+orderHint(cur.seq,C));return;}
      cur.ofb="";$("ofb").innerHTML=`<div class="fb ok"><b class="okt">That's the right order!</b> ${esc(orderWhy(C))}</div><div class="row"><button type="button" id="nq">Next →</button></div>`;
      $("toks").querySelectorAll("button").forEach(b=>b.disabled=true);["undo","clr","chk"].forEach(x=>$(x).disabled=true);$("nq").onclick=nx;$("nq").focus();say("That's the right order.");};
  };
  draw();scrollTo(0,0);
}
function orderHint(seq,C){
  const i=seq.findIndex((t,k)=>t!==C.sol[k]),e=C.sol[i],n=C.L.length;
  if(e==="dike"){const f=C.feats.find(x=>x.k==="dike");return `Look at the lava dike. It cuts through layers ${LET.slice(f.top,n).split("").join(", ")}, so it came after all of them. It stops below layer ${LET[f.top-1]}, so it came before ${LET[f.top-1]}.`;}
  if(e==="fault"){const f=C.feats.find(x=>x.k==="fault");return `Look at the fault. It breaks layer ${LET.slice(f.top,n).split("").join(", ")}, so it happened after that layer formed. It doesn't break anything above the erosion gap.`;}
  if(e==="gap"){const f=C.feats.find(x=>x.k==="gap");return `Look at the erosion gap on top of layer ${LET[f.at]}. Erosion wore down layer ${LET[f.at]} after it formed, and then layer ${LET[f.at-1]} was laid on top.`;}
  if(i===0)return `Start at the bottom. The lowest layer formed first.`;
  return `Check layer ${e}. Layers lower in the column formed before the layers above them.`;
}
function orderWhy(C){
  const p=[`Layers formed from the bottom up (superposition).`];
  C.feats.forEach(f=>{if(f.k==="dike")p.push(`The dike cuts layers below ${LET[f.top-1]}, so it's younger than them but older than ${LET[f.top-1]}.`);
    if(f.k==="fault")p.push(`The fault broke layer ${LET[f.top]} before erosion flattened it.`);
    if(f.k==="gap")p.push(`The erosion gap wore away rock on top of layer ${LET[f.at]} before layer ${LET[f.at-1]} formed.`);});
  return p.join(" ");
}
function dateStep(li,nx){
  const C=CH[cur.ch],l=C.L[li],p=layerPer(l),[o,y]=layerRange(l),[a,b]=C.w;
  cur.where=`Dating layer ${LET[li]}`;
  const cand=[];for(let d=1;cand.length<3&&d<12;d++){[p-d,p+d].forEach(q=>{if(cand.length<3&&q>=a&&q<=b)cand.push(q);});}
  for(let q=0;cand.length<3&&q<12;q++)if(q!==p&&!cand.includes(q))cand.push(q);
  const opts=shuffle([p,...cand]).sort((u,v)=>u-v);
  const head=(ov)=>hud()+`<h2>Date layer ${LET[li]} · ${esc(ROCK[l.r].n)}</h2><div class="found">${l.f.map(id=>fbox(id)).join("")}</div><p>Each bar shows when a fossil's kind was alive. The layer formed when <b>all</b> of its fossils were alive at the same time.</p>${rangeChart(l.f,C.w,ov?[o,y]:null)}`;
  const draw=(done)=>{$("stage").innerHTML=head(done)+`<p><b>In which period did layer ${LET[li]} form?</b></p><div class="opts" id="opts">${opts.map(q=>`<button type="button" data-p="${q}">${PER[q][0]} Period <span class="k">(${PER[q][1]} to ${PER[q][2]} million years ago)</span></button>`).join("")}</div><div id="qfb"></div>`;};
  draw(false);
  $("stage").onclick=null;
  const bind=()=>{$("opts").onclick=e=>{const bt=e.target.closest("[data-p]");if(!bt||bt.disabled)return;const q=+bt.dataset.p,ok=q===p;grade("date"+li,ok,cur.std,"read");
    if(!ok){bt.classList.add("no","shake");bt.disabled=true;const out=l.f.filter(id=>F[id].r[0]<=PER[q][2]||F[id].r[1]>=PER[q][1]);
      $("qfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> ${out.length?`${esc(F[out[0]].n)} wasn't alive during the ${PER[q][0]}.`:"Find the period where every bar overlaps."} Look for the column where all the bars overlap.</div>`;say("Not quite. Look for where all the bars overlap.");return;}
    const ixf=l.f.filter(id=>F[id].ix).map(id=>F[id].n);
    draw(true);$("opts").querySelectorAll("button").forEach(z=>{z.disabled=true;if(+z.dataset.p===p)z.classList.add("ok");});
    $("qfb").innerHTML=`<div class="fb ok"><b class="okt">Yes! The ${PER[p][0]} Period.</b> The bars overlap from about ${o} to ${y||"0"} million years ago${ixf.length?`, and the ${ixf.join(" and the ")} ${ixf.length>1?"are index fossils that":"is an index fossil that"} narrow${ixf.length>1?"":"s"} it down`:""}. That's in the ${PER[p][3]} Era.</div><div class="row"><button type="button" id="nq">Next →</button></div>`;
    say(`Correct. The ${PER[p][0]} Period.`);$("nq").onclick=nx;$("nq").focus();};};
  bind();scrollTo(0,0);
}
function finish(){
  const C=CH[cur.ch],pct=b=>{const v=cur.sc[b];return v&&v[1]?v[0]/v[1]:1;};
  const s1=!cur.crew&&cur.cracks<=1,s2=pct("id")>=.8,s3=pct("read")>=.8,st=s1+s2+s3;
  cur.phase="done";cur.where="Finished";
  P.stars[cur.ch]=Math.max(P.stars[cur.ch]||0,st);saveP();GS.run(`${C.t}: ${st}/3 stars`);
  side();
  const line=(ok,t,why)=>`<li>${ok?"⭐":"☆"} <b>${t}</b>: ${why}</li>`;
  const fs=(b)=>{const v=cur.sc[b]||[0,0];return `${v[0]} of ${v[1]} right on the first try`;};
  $("stage").innerHTML=hud()+`<h2>🎉 ${esc(C.t)} complete!</h2><p class="stars" style="font-size:30px" aria-label="${st} of 3 stars">${ST_(st)}</p><ul>
${line(s1,"Careful digger",cur.crew?"your crew had to dig out some fossils":cur.cracks>1?`${cur.cracks} fossils cracked (1 is OK)`:`every fossil found${cur.cracks?" with only 1 crack":" with no cracks"}`)}
${line(s2,"Fossil expert",fs("id"))}${line(s3,"Rock reader",fs("read"))}</ul>
<div class="colwrap">${colSVG(cur.ch,C.L.length,true)}</div>
${C.date?`<p><b>Your column, dated:</b> ${C.L.map((l,i)=>`${LET[i]}: ${l.thin?"thin clay":PER[layerPer(l)][0]}`).join(" · ")}</p>`:""}
<div class="row"><button type="button" id="mc">← Dig sites</button>${cur.ch<CH.length-1?`<button type="button" class="g" id="nxs">Next: ${esc(CH[cur.ch+1].t)} →</button>`:""}<button type="button" class="g" id="again">Dig here again</button></div>`;
  $("mc").onclick=menu;$("again").onclick=()=>startCh(cur.ch);if($("nxs"))$("nxs").onclick=()=>startCh(cur.ch+1);scrollTo(0,0);
}

/* ---------- Museum of Deep Time (8.LS4.1) ---------- */
const ERAS=[["Paleozoic",541,252,"ancient life"],["Mesozoic",252,66,"middle life"],["Cenozoic",66,0,"recent life"]];
const MCARDS=["olenellus","mammoth","sauropod","phacops","eohippus","dimetrodon","mosasaur","isotelus"];
const DIV=[[541,150],[520,200],[485,300],[450,500],[444,420],[425,440],[385,460],[359,370],[330,390],[300,410],[260,420],[252,200],[235,260],[201,240],[170,330],[130,430],[100,520],[70,560],[66,480],[40,620],[20,750],[0,900]];
const MQ={
 g:[Q("When did the biggest drop in kinds of sea animals happen?",["About 252 million years ago, at the end of the Paleozoic","About 66 million years ago, at the end of the Mesozoic","About 541 million years ago","Right now"],0,"That drop is the end-Permian extinction, the biggest in Earth's history. The last trilobites and horn corals died out then."),
    Q("The smaller drop 66 million years ago matches which clue from your digs?",["The iridium clay at Red River Bluffs, with no ammonites or mosasaurs above it","The seed ferns at Trilobite Hills","The mammoth tooth in the gravel pit"],0,"The asteroid impact 66 million years ago ended the dinosaurs, mosasaurs and ammonites, and it left that iridium layer around the world."),
    Q("What is the overall pattern from left to right?",["The number of kinds goes up over time, even though extinctions knock it down a few times","The number of kinds stays the same","Life keeps getting fewer kinds until today"],0,"After each extinction, new kinds evolved and filled the empty places. Over hundreds of millions of years, diversity grew.")],
 h:[Q("What pattern do the three horse teeth show?",["Horse teeth got taller over time as horses ate more tough grass","Horse teeth got smaller and weaker over time","All three horses lived at the same time"],0,"Taller teeth last longer when an animal grinds gritty grass. The fossil record shows horses changing as grasslands spread."),
    Q("Trilobites are found in Paleozoic rock all over the world, but never in Mesozoic or Cenozoic rock. What does that tell scientists?",["Trilobites died out by the end of the Paleozoic","Trilobites only lived in Oklahoma","Trilobites are still common today"],0,"When a group's fossils stop at the same point everywhere, scientists conclude it went extinct."),
    Q("In your oldest layers you found only sea animals. Dinosaurs and horses showed up much higher. What pattern does this match?",["Life in the oldest rocks lived in the sea, and land animals like dinosaurs and mammals appear in younger rocks","Every kind of animal appeared at the same time","Horses lived before trilobites"],0,"The fossil record shows life in the sea first, then life on land, with new groups appearing over time."),
    Q("Why don't scientists have fossils of every living thing that ever lived?",["Most living things rot or get eaten before they're buried, and erosion destroys some rock layers","Fossils only form from animals with fur","Scientists have already found every fossil"],0,"Fossils form only in special conditions, like quick burial in mud or sand. That's why the fossil record has gaps.")]
};
function museum(){
  cur.phase="museum";side();
  $("stage").innerHTML=hud()+`<h2>🏛️ Museum of Deep Time</h2><p>${esc(CH[cur.ch].intro)}</p><p class="k">You can play this room anytime. Fossils you haven't dug up yet will show here too.</p><div class="row"><button type="button" id="go">Build the timeline →</button></div>`;
  $("go").onclick=()=>{cur.mi=0;cur.placed=[[],[],[]];mTime();};scrollTo(0,0);
}
function mTime(){
  cur.where="Timeline";
  if(cur.mi>=MCARDS.length)return mGraph(0);
  const id=MCARDS[cur.mi],f=F[id];
  $("stage").innerHTML=hud()+`<h2>Build the timeline</h2><p>Put each fossil in the era when it lived. <span class="k">Card ${cur.mi+1} of ${MCARDS.length}</span></p>
<div class="idbox">${fbox(id)}<div><p><b>${esc(f.n)}</b></p><p class="k">${esc(f.w)}</p><p class="k"><b>Lived:</b> ${f.r[1]>0?`${myr(f.r[0]).replace(" ago","")} to ${myr(f.r[1])}`:`${myr(f.r[0])} to today`}</p></div></div>
<p><b>Which era?</b></p><div class="eras" id="eras">${ERAS.map((e,i)=>`<button type="button" data-e="${i}"><span>${e[0]}</span><small>${e[1]} to ${e[2]||"0"} million years ago</small><small>"${e[3]}"</small><span class="slot">${cur.placed[i].map(x=>`<span class="fossil" title="${esc(F[x].n)}">${ico(x)}</span>`).join("")}</span></button>`).join("")}</div><div id="qfb"></div>`;
  $("eras").onclick=e=>{const b=e.target.closest("[data-e]");if(!b||b.disabled)return;const i=+b.dataset.e,ok=f.r[0]<=ERAS[i][1]&&f.r[0]>ERAS[i][2];
    grade("t"+cur.mi,ok,"8.LS4.1","t");
    if(!ok){b.classList.add("shake");b.disabled=true;$("qfb").innerHTML=`<div class="fb no"><b class="not">Not that era.</b> The ${ERAS[i][0]} ran from ${ERAS[i][1]} to ${ERAS[i][2]||0} million years ago. When did ${esc(f.n)} live?</div>`;say("Not that era. Try again.");return;}
    cur.placed[i].push(id);cur.mi++;say(`Yes, ${ERAS[i][0]}.`);mTime();};
  scrollTo(0,0);
}
function divChart(){
  const X=ma=>50+(541-ma)/541*355,Y=v=>200-v/1000*180;
  let s=`<svg class="chart" viewBox="0 0 420 250" role="img" aria-label="Line graph of the number of families of sea animals from 541 million years ago to today. It rises, dips a little several times, drops sharply 252 million years ago, dips again 66 million years ago, and rises to its highest point today.">`;
  ERAS.forEach((e,i)=>{s+=`<rect x="${X(e[1])}" y="20" width="${X(e[2])-X(e[1])}" height="180" fill="${["#b8742a22","#5e7a3a22","#2b6cb022"][i]}"/><text x="${(X(e[1])+X(e[2]))/2}" y="34" text-anchor="middle" class="mt">${e[0]}</text>`;});
  [0,500,1000].forEach(v=>s+=`<line x1="50" x2="405" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".15"/><text x="44" y="${Y(v)+4}" text-anchor="end" class="mt">${v}</text>`);
  [541,400,300,200,100,0].forEach(m=>s+=`<text x="${X(m)}" y="216" text-anchor="middle" class="mt">${m}</text>`);
  s+=`<polyline points="${DIV.map(p=>`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ")}" fill="none" stroke="#b8742a" stroke-width="3" stroke-linejoin="round"/>`;
  s+=`<text x="228" y="238" text-anchor="middle" class="mt">Millions of years ago</text><text x="14" y="110" text-anchor="middle" class="mt" transform="rotate(-90 14 110)">Families of sea animals</text></svg>`;
  return s+`<p class="k">Rounded from scientists' counts of sea animal families in the fossil record.</p>`;
}
function mGraph(k){
  cur.where="Fossil record graph";
  if(k>=MQ.g.length)return mHorse();
  qUI(MQ.g[k],"g"+k,"g",()=>mGraph(k+1),`<h2>Read the fossil record</h2><p>This graph shows how many families of sea animals are found in rocks of each age.</p>${divChart()}`);scrollTo(0,0);
}
function mHorse(){
  cur.where="Horse teeth";const H=["eohippus","threetoe","equus"],toks=shuffle(H.slice());cur.seq=[];
  const draw=(fb)=>{$("stage").innerHTML=hud()+`<h2>Horses through time</h2><p>These horse teeth came from three different layers. Use when each horse lived to put them <b>oldest first</b>.</p>
<div class="seq" id="seq">${cur.seq.length?cur.seq.map((t,i)=>`<span>${i+1}. ${esc(F[t].n)}</span>`).join(""):'<span class="k" style="border:0;background:none;font-weight:400">Tap the teeth in order</span>'}</div>
<div class="toks" id="toks">${toks.map(t=>`<button type="button" data-t="${t}" ${cur.seq.includes(t)?"disabled":""} style="display:grid;justify-items:center;gap:2px;padding:6px 10px"><span class="fossil" style="width:72px">${ico(t)}</span>${esc(F[t].n)}<span class="k">${F[t].r[0]} to ${F[t].r[1]} million years ago</span></button>`).join("")}</div>
<div class="row"><button type="button" class="g" id="clr" ${cur.seq.length?"":"disabled"}>Clear</button><button type="button" id="chk" ${cur.seq.length===3?"":"disabled"}>Check order</button></div><div id="ofb">${fb||""}</div>`;
    $("toks").onclick=e=>{const b=e.target.closest("[data-t]");if(!b||b.disabled)return;cur.seq.push(b.dataset.t);draw();};
    $("clr").onclick=()=>{cur.seq=[];draw();};
    $("chk").onclick=()=>{const ok=cur.seq.join()===H.join();grade("horse",ok,"8.LS4.1","h");
      if(!ok){cur.seq=[];draw(`<div class="fb no"><b class="not">Not yet.</b> Bigger numbers mean longer ago. Start with the horse that lived the longest time ago.</div>`);return;}
      $("ofb").innerHTML=`<div class="fb ok"><b class="okt">Right!</b> Dawn horse (Paleogene), then three-toed horse (Neogene), then modern horse (Quaternary). Notice the teeth get taller.</div><div class="row"><button type="button" id="nq">Next →</button></div>`;
      $("toks").querySelectorAll("button").forEach(b=>b.disabled=true);$("clr").disabled=$("chk").disabled=true;$("nq").onclick=()=>mPat(0);$("nq").focus();};};
  draw();scrollTo(0,0);
}
function mPat(k){
  cur.where="Fossil patterns";
  if(k>=MQ.h.length)return mFinish();
  qUI(MQ.h[k],"h"+k,"h",()=>mPat(k+1),`<h2>${k===0?"Horses through time":"Patterns in the fossil record"}</h2>${k===0?`<div class="found">${["eohippus","threetoe","equus"].map(id=>fbox(id)).join("")}</div>`:""}`);scrollTo(0,0);
}
function mFinish(){
  const v=b=>cur.sc[b]||[0,0],s1=v("t")[0]>=7,s2=v("g")[0]>=2,s3=v("h")[0]>=4,st=s1+s2+s3;
  cur.phase="done";cur.where="Finished";P.stars[cur.ch]=Math.max(P.stars[cur.ch]||0,st);saveP();GS.run(`Museum of Deep Time: ${st}/3 stars`);
  side();
  $("stage").innerHTML=hud()+`<h2>🏛️ Your museum is open!</h2><p class="stars" style="font-size:30px" aria-label="${st} of 3 stars">${ST_(st)}</p><ul>
<li>${s1?"⭐":"☆"} <b>Timeline builder</b>: ${v("t")[0]} of ${v("t")[1]} fossils in the right era on the first try</li>
<li>${s2?"⭐":"☆"} <b>Graph reader</b>: ${v("g")[0]} of ${v("g")[1]} right on the first try</li>
<li>${s3?"⭐":"☆"} <b>Pattern finder</b>: ${v("h")[0]} of ${v("h")[1]} right on the first try</li></ul>
<div class="eras">${ERAS.map((e,i)=>`<div class="card" style="text-align:center;padding:8px"><b>${e[0]}</b><div class="slot" style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px">${cur.placed[i].map(x=>`<span class="fossil" style="width:44px;padding:3px">${ico(x)}</span>`).join("")}</div></div>`).join("")}</div>
<div class="row"><button type="button" id="mc">← Dig sites</button><button type="button" class="g" id="again">Play the museum again</button></div>`;
  $("mc").onclick=menu;$("again").onclick=()=>startCh(cur.ch);scrollTo(0,0);
}

menu();

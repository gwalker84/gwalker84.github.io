/* Social Studies Standard Explorers kit: turns plain page data into the Standard Explorer format (window.EX). */
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function wrap(s,max){const w=String(s).split(" "),L=[];let cur="";for(const x of w){if((cur+" "+x).trim().length>max&&cur){L.push(cur);cur=x;}else cur=(cur+" "+x).trim();}if(cur)L.push(cur);return L;}
const TH={hist:{a:"#f7ead3",b:"#e9cfa6",ink:"#3b1a10",bar:["#8a2f3f","#2f4f8a","#b5651d","#3d6b3a","#6b3d8a","#1f6b75"],dark:"#3a1420",hi:"#ffb36b"},
 geo:{a:"#dff1ee",b:"#c4e2c6",ink:"#1d2b22",bar:["#1f6b75","#8a5a12","#3d7a3a","#2f4f8a","#a8432a","#6b3d8a"],dark:"#1f2f1a",hi:"#ffd27a"}};
/* ---------- hero poster ---------- */
function poster(d){const T=TH[d.dom]||TH.hist,n=d.tiles.length,cols=n<=4?n:n<=6?3:4,rows=Math.ceil(n/cols),gap=14,W=(760-(cols-1)*gap)/cols,H=(372-(rows-1)*gap)/rows;
 let s=`<svg viewBox="0 0 800 460" role="img" aria-label="${esc(d.title)}: click a picture to learn about it"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.a}"/><stop offset="1" stop-color="${T.b}"/></linearGradient></defs><rect width="800" height="460" fill="url(#pg)"/>
<rect x="20" y="14" width="760" height="50" rx="12" fill="${T.dark}"/><text x="400" y="47" fill="#fff" font-size="22" font-weight="800" text-anchor="middle">${esc(d.posterTitle||d.title)}</text>`;
 d.tiles.forEach((t,i)=>{const c=i%cols,r=Math.floor(i/cols),last=r===rows-1,inRow=last?n-r*cols:cols,off=(cols-inRow)*(W+gap)/2,x=20+off+c*(W+gap),y=76+r*(H+gap),col=T.bar[i%T.bar.length];
  const es=Math.min(H*0.36,52),nm=wrap(t[2],Math.max(10,Math.floor(W/11))).slice(0,2),ny=y+H-14-(nm.length-1)*17;
  s+=`<g data-s="${t[0]}"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="14" fill="#fffdf8" stroke="${col}" stroke-width="3"/><rect x="${x}" y="${y}" width="${W}" height="10" rx="5" fill="${col}"/>
<text x="${x+W/2}" y="${y+12+es+(H-es-50)/2}" font-size="${es}" text-anchor="middle">${t[1]}</text>${t[3]?`<text x="${x+W/2}" y="${ny-20}" fill="${col}" font-size="12" font-weight="800" text-anchor="middle">${esc(String(t[3]).toUpperCase().slice(0,26))}</text>`:""}${nm.map((l,k)=>`<text x="${x+W/2}" y="${ny+k*17}" fill="${T.ink}" font-size="15" font-weight="800" text-anchor="middle">${esc(l)}</text>`).join("")}</g>`;});
 return s+"</svg>";}
/* ---------- shared bits ---------- */
const btnCol=`style="display:flex;flex-direction:column;gap:8px;flex-basis:100%"`,cbtn=`class="sec" style="text-align:left;width:100%"`;
const bg=(d,inner,h)=>{const T=TH[d.dom]||TH.hist;return `<svg viewBox="0 0 640 ${h||380}"><rect width="640" height="${h||380}" fill="${T.dark}"/>${inner}</svg>`;};
/* ---------- scenario ---------- */
function scenario(d,S){return {t:S.t,nav:S.nav||"You decide",sub:S.sub,mount(svgEl,readEl,bigEl){let i=0,score=0,steps=S.steps,ans=false,order;
 const T=TH[d.dom]||TH.hist;
 function draw(){if(i>=steps.length){svgEl.innerHTML=bg(d,`<text x="320" y="150" font-size="80" text-anchor="middle">${score===steps.length?"🏆":score>=steps.length/2?"⭐":"📚"}</text><text x="320" y="240" fill="#fff" font-size="34" font-weight="800" text-anchor="middle">${score} of ${steps.length} wise choices</text><text x="320" y="285" fill="${T.hi}" font-size="17" text-anchor="middle">${esc(S.end||"History is made of choices like these.")}</text>`);
   readEl.innerHTML=`<div ${btnCol}><button class="pri" data-x="again">Play again</button></div>`;bigEl.innerHTML=`<h3>Done!</h3><p>${S.endText||"Read the feedback again for any choice you missed, then try once more."}</p>`;return;}
  const st=steps[i];if(!ans)order=shuffle(st[2].map((c,k)=>k));
  svgEl.innerHTML=bg(d,`<text x="320" y="44" fill="${T.hi}" font-size="17" font-weight="800" text-anchor="middle">${esc(S.who||"Decision")} ${i+1} of ${steps.length}</text><text x="320" y="200" font-size="110" text-anchor="middle">${st[0]}</text>${wrap(st[1],58).slice(0,4).map((l,k)=>`<text x="320" y="${268+k*24}" fill="#fff" font-size="18" text-anchor="middle">${esc(l)}</text>`).join("")}<text x="610" y="360" fill="${T.hi}" font-size="16" font-weight="800" text-anchor="end">Score ${score}</text>`);
  if(!ans){readEl.innerHTML=`<div ${btnCol}>${order.map(k=>`<button ${cbtn} data-c="${k}">${esc(st[2][k][0])}</button>`).join("")}</div>`;bigEl.innerHTML=`<h3>What should happen?</h3><p>${esc(st[1])}</p>`;}}
 readEl.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.x==="again"){i=0;score=0;ans=false;draw();return;}if(b.dataset.x==="next"){i++;ans=false;draw();return;}
  if(ans)return;const c=steps[i][2][+b.dataset.c];ans=true;if(c[1])score++;
  readEl.innerHTML=`<div ${btnCol}><button class="pri" data-x="next">${i+1<steps.length?"Next →":"See my score"}</button></div>`;
  bigEl.innerHTML=`<h3 class="msg ${c[1]?"ok":"no"}">${c[1]?"Good thinking!":"Think again…"}</h3><p><b>You chose:</b> ${esc(c[0])}</p><p>${c[2]}</p>`;draw();};
 draw();}};}
/* ---------- timeline ---------- */
function timeline(d,S){return {t:S.t,nav:S.nav||"Timeline",sub:S.sub,mount(svgEl,readEl,bigEl){let left,placed,miss;const T=TH[d.dom]||TH.hist;
 const ys=S.ev.map(e=>e[0]),y0=Math.min(...ys),y1=Math.max(...ys),X=y=>y1===y0?320:50+(y-y0)/(y1-y0)*540;
 function reset(){left=shuffle(S.ev);placed=[];miss=0;draw();bigEl.innerHTML=`<h3>Build the timeline</h3><p>Click the event that happened <b>first</b>. Then keep picking the next one in time.</p>`;}
 function draw(){const lv=[-1,1,-2,2];
  svgEl.innerHTML=bg(d,`<line x1="30" y1="200" x2="610" y2="200" stroke="#fff" stroke-width="4"/><text x="40" y="240" fill="${T.hi}" font-size="15" font-weight="800">${esc(S.ev.find(e=>e[0]===y0)[1].replace(/^.*?(\d{3,4}).*$/,"$1"))}</text><text x="600" y="240" fill="${T.hi}" font-size="15" font-weight="800" text-anchor="end">${esc(S.ev.find(e=>e[0]===y1)[1].replace(/^.*?(\d{3,4}).*$/,"$1"))}</text>`+
   placed.map((e,k)=>{const x=X(e[0]),l=lv[k%4],y=200+l*62,tx=Math.min(570,Math.max(70,x));return `<line x1="${x}" y1="200" x2="${tx}" y2="${y+(l<0?12:-18)}" stroke="${T.hi}" stroke-width="2"/><circle cx="${x}" cy="200" r="8" fill="${T.hi}"/><text x="${tx}" y="${y-4}" fill="${T.hi}" font-size="13" font-weight="800" text-anchor="middle">${esc(e[1])}</text><text x="${tx}" y="${y+13}" fill="#fff" font-size="13" text-anchor="middle">${esc(e[2].length>26?e[2].slice(0,25)+"…":e[2])}</text>`;}).join("")+
   (placed.length?"":`<text x="320" y="120" fill="#fff" font-size="20" text-anchor="middle">Your timeline builds here</text>`));
  readEl.innerHTML=left.length?`<div ${btnCol}>${left.map((e,k)=>`<button ${cbtn} data-k="${k}">${esc(e[2])}</button>`).join("")}</div>`:`<div><small>Events</small><b>${placed.length}</b></div><div><small>Wrong tries</small><b>${miss}</b></div><div ${btnCol}><button class="pri" data-x="again">Shuffle and play again</button></div>`;}
 readEl.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.x){reset();return;}const ev=left[+b.dataset.k],min=Math.min(...left.map(x=>x[0]));
  if(ev[0]===min){left.splice(+b.dataset.k,1);placed.push(ev);bigEl.innerHTML=`<h3 class="msg ok">${esc(ev[1])}: ${esc(ev[2])}</h3><p>${ev[3]}</p>${left.length?"":`<p><b>Timeline complete${miss?` with ${miss} wrong ${miss===1?"try":"tries"}`:" with no mistakes"}!</b></p>`}`;}
  else{miss++;bigEl.innerHTML=`<h3 class="msg no">Not yet!</h3><p>“${esc(ev[2])}” happened later. Look for something that came before it.</p>`;}draw();};
 reset();}};}
/* ---------- latitude / longitude ---------- */
function latlong(d,S){return {t:S.t,nav:S.nav||"Coordinates",sub:S.sub,mount(svgEl,readEl,bigEl){const [w,e,so,no]=S.box,st=S.step||10,T=TH[d.dom]||TH.geo,P=S.places;
 const px=lon=>40+(lon-w)/(e-w)*560,py=lat=>20+(no-lat)/(no-so)*340,L="ABCDEFGHIJKL";
 const fmt=(v,p,n)=>Math.abs(v)+"°"+(v>=0?p:n);let q,round=0,score=0,ans=false,pool;
 function grid(hi){let g="";for(let lon=Math.ceil(w/st)*st;lon<=e;lon+=st)g+=`<line x1="${px(lon)}" y1="20" x2="${px(lon)}" y2="360" stroke="${lon===0?"#ffd27a":"#ffffff40"}" stroke-width="${lon===0?3:1}"/><text x="${px(lon)}" y="376" fill="#fff" font-size="11" text-anchor="middle">${fmt(lon,"E","W")}</text>`;
  for(let lat=Math.ceil(so/st)*st;lat<=no;lat+=st)g+=`<line x1="40" y1="${py(lat)}" x2="600" y2="${py(lat)}" stroke="${lat===0?"#ffd27a":"#ffffff40"}" stroke-width="${lat===0?3:1}"/><text x="34" y="${py(lat)+4}" fill="#fff" font-size="11" text-anchor="end">${fmt(lat,"N","S")}</text>`;
  return g+P.map((p,k)=>`<circle cx="${px(p[2])}" cy="${py(p[1])}" r="${hi===k?13:10}" fill="${hi===k?"#ffd27a":"#4ec3e0"}" stroke="#fff" stroke-width="2"/><text x="${px(p[2])}" y="${py(p[1])+5}" font-size="13" font-weight="800" text-anchor="middle" fill="#10202a">${L[k]}</text>${hi===k?`<text x="${px(p[2])+16}" y="${py(p[1])-12}" fill="#ffd27a" font-size="15" font-weight="800">${esc(p[0])}</text>`:""}`).join("");}
 function next(){if(!pool||!pool.length)pool=shuffle(P.map((p,k)=>k));q=pool.pop();ans=false;round++;
  svgEl.innerHTML=bg(d,grid(-1),390);bigEl.innerHTML=`<h3>Question ${round}</h3><p>Which letter is at <b>${fmt(P[q][1],"N","S")}, ${fmt(P[q][2],"E","W")}</b>? Latitude lines run east–west; longitude lines run north–south.</p>`;
  readEl.innerHTML=`<div><small>Score</small><b>${score}/${round-1}</b></div><div style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:8px">${P.map((p,k)=>`<button class="sec" data-k="${k}">${L[k]}</button>`).join("")}</div>`;}
 readEl.onclick=ev=>{const b=ev.target.closest("button");if(!b)return;if(b.dataset.x){next();return;}if(ans)return;ans=true;const k=+b.dataset.k,ok=k===q;if(ok)score++;
  svgEl.innerHTML=bg(d,grid(q),390);bigEl.innerHTML=`<h3 class="msg ${ok?"ok":"no"}">${ok?"Correct!":"Not quite."} ${L[q]} is ${esc(P[q][0])}.</h3><p>${P[q][3]||""}</p>`;
  readEl.innerHTML=`<div><small>Score</small><b>${score}/${round}</b></div><div ${btnCol}><button class="pri" data-x="n">Next place →</button></div>`;};
 next();}};}
/* ---------- population density ---------- */
function density(d,S){return {t:S.t,nav:S.nav||"Density",sub:S.sub,mount(svgEl,readEl,bigEl){const T=TH[d.dom]||TH.geo,P=S.places,mx=Math.max(...P.map(p=>p[1]/p[2]));
 function show(k){const p=P[k],den=Math.round(p[1]*1e6/(p[2]*1e3)),dots=Math.max(1,Math.round(Math.sqrt(den/mx/1e3)*400*Math.sqrt(1e3)/Math.sqrt(1e3)));
  let g=`<rect x="170" y="40" width="300" height="300" fill="#ffffff14" stroke="#fff" stroke-width="2"/><text x="320" y="30" fill="${T.hi}" font-size="15" font-weight="800" text-anchor="middle">${esc(p[0])}: people in the same-size square</text>`;
  const n=Math.min(400,Math.max(1,Math.round(400*den/(mx*1e3))));let seed=k*97+13;const r=()=>(seed=(seed*9301+49297)%233280)/233280;
  for(let i=0;i<n;i++)g+=`<circle cx="${180+r()*280}" cy="${50+r()*280}" r="4" fill="#ffd27a"/>`;
  svgEl.innerHTML=bg(d,g+`<text x="320" y="370" fill="#fff" font-size="15" text-anchor="middle">Each dot = the same number of people</text>`,385);
  readEl.innerHTML=`<div><small>Population</small><b>${p[1]>=1?p[1].toLocaleString()+" million":Math.round(p[1]*1000)+" thousand"}</b></div><div><small>Area (sq mi)</small><b>${(p[2]*1000).toLocaleString()}</b></div><div><small>People per sq mi</small><b>${den.toLocaleString()}</b></div><div style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:8px">${P.map((q,j)=>`<button class="sec" data-k="${j}" aria-pressed="${j===k}">${esc(q[0])}</button>`).join("")}</div>`;
  bigEl.innerHTML=`<h3>${esc(p[0])}</h3><p>Population density = population ÷ area = <b>about ${den.toLocaleString()} people per square mile</b>. ${p[3]||""}</p>`;}
 readEl.onclick=e=>{const b=e.target.closest("button");if(b)show(+b.dataset.k);};show(0);}};}
const SIMS={scenario,timeline,latlong,density};
/* ---------- make ---------- */
window.SSK={make(d){const spots={};d.tiles.forEach(t=>{spots[t[0]]={n:t[2],tag:t[3],t:t[4]};});
 return {code:d.code,grade:d.grade,dom:d.dom,unit:d.unit,short:d.short,title:d.title,std:d.std,card:d.card,lede:d.lede,ss:true,
  hero:{svg:()=>poster(d),start:d.tiles[0][0],spots,tip:"Click any picture, or use the buttons below."},
  sims:(d.sims||[]).map(S=>SIMS[S.type](d,S)),sort:d.sort,order:d.order,cer:d.cer,words:d.words,quiz:d.quiz,more:d.more};},poster};
})();

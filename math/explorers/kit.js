/* Math Standard Explorers kit: turns page data into the Standard Explorer format (window.EX).
   A page calls MXK.make({...}). Sim types: "model" (sliders/buttons + draw), "practice" (endless generated problems),
   "scenario" (real-life decisions). Drawing helpers live in MXK.S, random helpers in MXK. */
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function wrap(s,max){const w=String(s).split(" "),L=[];let cur="";for(const x of w){if((cur+" "+x).trim().length>max&&cur){L.push(cur);cur=x;}else cur=(cur+" "+x).trim();}if(cur)L.push(cur);return L;}
const strip=s=>String(s).replace(/<[^>]+>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">");
/* themes per strand: num = Number & Operations, alg = Algebraic Reasoning, gm = Geometry & Measurement, data = Data & Probability */
const TH={num:{a:"#e3f4e6",b:"#c6e6cd",ink:"#13301c",bar:["#1f6f3a","#2f4f8a","#b5651d","#6b3d8a","#0f7c80","#a8432a"],dark:"#0f3a20",hi:"#9be07a"},
 alg:{a:"#e6ecfb",b:"#cbd6f4",ink:"#16204a",bar:["#2f4fa8","#1f6f3a","#a8432a","#6b3d8a","#0f7c80","#b5651d"],dark:"#1a2660",hi:"#ffd27a"},
 gm:{a:"#fbeee2",b:"#f3d6bd",ink:"#3a1e0c",bar:["#b5651d","#2f4f8a","#1f6f3a","#a8432a","#6b3d8a","#0f7c80"],dark:"#4a2410",hi:"#ffc46b"},
 data:{a:"#efe6fa",b:"#dccbf1",ink:"#2a1645",bar:["#6b3d8a","#0f7c80","#b5651d","#2f4f8a","#1f6f3a","#a8432a"],dark:"#33195a",hi:"#f7a8ff"}};
const th=d=>TH[d.dom]||TH.num;
/* ---------- random + number helpers ---------- */
const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;},lcm=(a,b)=>Math.abs(a*b)/gcd(a,b);
const round=(x,p)=>{const m=Math.pow(10,p==null?2:p);return Math.round((x+Number.EPSILON)*m)/m;};
const fmt=(x,p)=>{const v=round(x,p==null?4:p);return (v<0?"−":"")+Math.abs(v).toLocaleString("en-US",{maximumFractionDigits:p==null?4:p});};
const simp=(n,d)=>{if(d<0){n=-n;d=-d;}const g=gcd(n,d);return [n/g,d/g];};
const fr=(n,d)=>{[n,d]=simp(n,d);return d===1?String(n):(n<0?"−":"")+Math.abs(n)+"/"+d;};
const mixed=(n,d)=>{[n,d]=simp(n,d);if(d===1)return String(n);const s=n<0?"−":"",a=Math.abs(n),w=Math.floor(a/d),k=a%d;return s+(w?w+" ":"")+k+"/"+d;};
/* parse what a student typed: 3, -2.5, 3/4, 1 1/2, $4.50, 45%, 1,200 */
function num(s){s=String(s).trim().replace(/[−–—]/g,"-").replace(/[$,\s]+$/,"").replace(/^\$/,"").replace(/,/g,"").replace(/^\+/,"");
 let pct=false;if(/%$/.test(s)){pct=true;s=s.slice(0,-1).trim();}
 let m,v=null;
 if(/^-?\d*\.?\d+$/.test(s))v=parseFloat(s);
 else if(m=s.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/))v=(m[1]?-1:1)*(+m[2]+ +m[3]/+m[4]);
 else if(m=s.match(/^(-?\d*\.?\d+)\s*\/\s*(-?\d*\.?\d+)$/))v=+m[2]?+m[1]/+m[2]:null;
 return v==null||isNaN(v)?null:v;}
const norm=s=>strip(s).toLowerCase().replace(/[−–—]/g,"-").replace(/\s+/g,"").replace(/[.]$/,"").replace(/×/g,"*").replace(/·/g,"*");
/* ---------- svg helpers (640 wide) ---------- */
const S={
 bg:(d,inner,h)=>`<svg viewBox="0 0 640 ${h||360}" role="img"><rect width="640" height="${h||360}" fill="${th(d).dark}"/>${inner}</svg>`,
 t:(x,y,s,o)=>{o=o||{};return `<text x="${x}" y="${y}" fill="${o.c||"#fff"}" font-size="${o.s||18}" font-weight="${o.w||700}" text-anchor="${o.a||"middle"}">${esc(s)}</text>`;},
 frac:(x,y,n,d,o)=>{o=o||{};const s=o.s||22,c=o.c||"#fff",w=Math.max(String(n).length,String(d).length)*s*0.62+8;return `<text x="${x}" y="${y-4}" fill="${c}" font-size="${s}" font-weight="800" text-anchor="middle">${esc(n)}</text><line x1="${x-w/2}" y1="${y+2}" x2="${x+w/2}" y2="${y+2}" stroke="${c}" stroke-width="2.5"/><text x="${x}" y="${y+s+4}" fill="${c}" font-size="${s}" font-weight="800" text-anchor="middle">${esc(d)}</text>`;},
 /* fraction bar: parts of whole, filled k */
 bar:(x,y,w,h,parts,k,o)=>{o=o||{};let g="";const pw=w/parts;for(let i=0;i<parts;i++)g+=`<rect x="${x+i*pw}" y="${y}" width="${pw}" height="${h}" fill="${i<k?(o.c||"#9be07a"):"#ffffff14"}" stroke="#fff" stroke-width="2"/>`;if(o.label)g+=`<text x="${x-10}" y="${y+h/2+6}" fill="#fff" font-size="16" font-weight="800" text-anchor="end">${esc(o.label)}</text>`;return g;},
 /* number line from a to b with ticks every step; marks: [{v,l,c}] */
 line:(a,b,step,marks,o)=>{o=o||{};const x0=o.x0||50,x1=o.x1||590,y=o.y||200,X=v=>x0+(v-a)/(b-a)*(x1-x0);let g=`<line x1="${x0-12}" y1="${y}" x2="${x1+12}" y2="${y}" stroke="#fff" stroke-width="3"/>`;
  const n=Math.round((b-a)/step);for(let i=0;i<=n;i++){const v=a+i*step,lab=o.lab?o.lab(v,i):fmt(v,3);g+=`<line x1="${X(v)}" y1="${y-9}" x2="${X(v)}" y2="${y+9}" stroke="#fff" stroke-width="2"/>`;if(!o.every||i%o.every===0)g+=`<text x="${X(v)}" y="${y+30}" fill="#dfe6ff" font-size="${o.fs||14}" text-anchor="middle">${esc(lab)}</text>`;}
  (marks||[]).forEach((m,i)=>{g+=`<circle cx="${X(m.v)}" cy="${y}" r="${m.r||9}" fill="${m.c||"#ffd27a"}" stroke="#fff" stroke-width="2"/>`;if(m.l!=null)g+=`<text x="${X(m.v)}" y="${y-(i%2?42:20)}" fill="${m.c||"#ffd27a"}" font-size="16" font-weight="800" text-anchor="middle">${esc(m.l)}</text>`;});
  return g;},
 /* coordinate plane; pts [{x,y,l,c}], segs [[x1,y1,x2,y2,c]] */
 plane:(xmin,xmax,ymin,ymax,pts,segs,o)=>{o=o||{};const L=o.L||110,R=o.R||530,T=o.T||20,B=o.B||340,X=x=>L+(x-xmin)/(xmax-xmin)*(R-L),Y=y=>B-(y-ymin)/(ymax-ymin)*(B-T),st=o.step||1;let g="";
  for(let x=Math.ceil(xmin/st)*st;x<=xmax+1e-9;x+=st)g+=`<line x1="${X(x)}" y1="${T}" x2="${X(x)}" y2="${B}" stroke="${Math.abs(x)<1e-9?"#fff":"#ffffff30"}" stroke-width="${Math.abs(x)<1e-9?2.5:1}"/>`+((o.every?Math.round(x/st)%o.every===0:true)&&Math.abs(x)>1e-9?`<text x="${X(x)}" y="${Math.min(B,Math.max(T,Y(0)))+16}" fill="#cfd6f5" font-size="11" text-anchor="middle">${fmt(x)}</text>`:"");
  for(let y=Math.ceil(ymin/st)*st;y<=ymax+1e-9;y+=st)g+=`<line x1="${L}" y1="${Y(y)}" x2="${R}" y2="${Y(y)}" stroke="${Math.abs(y)<1e-9?"#fff":"#ffffff30"}" stroke-width="${Math.abs(y)<1e-9?2.5:1}"/>`+((o.every?Math.round(y/st)%o.every===0:true)&&Math.abs(y)>1e-9?`<text x="${Math.min(R,Math.max(L,X(0)))-6}" y="${Y(y)+4}" fill="#cfd6f5" font-size="11" text-anchor="end">${fmt(y)}</text>`:"");
  if(o.xl)g+=`<text x="${(L+R)/2}" y="${B+34}" fill="#fff" font-size="14" text-anchor="middle">${esc(o.xl)}</text>`;if(o.yl)g+=`<text x="${L-40}" y="${(T+B)/2}" fill="#fff" font-size="14" text-anchor="middle" transform="rotate(-90 ${L-40} ${(T+B)/2})">${esc(o.yl)}</text>`;
  (segs||[]).forEach(s=>{g+=`<line x1="${X(s[0])}" y1="${Y(s[1])}" x2="${X(s[2])}" y2="${Y(s[3])}" stroke="${s[4]||"#ffd27a"}" stroke-width="3.5" stroke-linecap="round"/>`;});
  (pts||[]).forEach(p=>{g+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r||7}" fill="${p.c||"#ffd27a"}" stroke="#fff" stroke-width="2"/>`+(p.l?`<text x="${X(p.x)+10}" y="${Y(p.y)-10}" fill="${p.c||"#ffd27a"}" font-size="14" font-weight="800">${esc(p.l)}</text>`:"");});
  return g;},
 /* grid of unit squares: cols x rows, filled count (row by row) */
 grid:(x,y,cols,rows,size,filled,o)=>{o=o||{};let g="";for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=j*cols+i;g+=`<rect x="${x+i*size}" y="${y+j*size}" width="${size}" height="${size}" fill="${k<filled?(o.c||"#9be07a"):"#ffffff12"}" stroke="#ffffff90" stroke-width="1.2"/>`;}return g;},
 /* bar chart: data [[label,value]] */
 bars:(data,max,o)=>{o=o||{};const L=70,R=600,T=30,B=300,bw=(R-L)/data.length;let g=`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="#fff" stroke-width="2"/><line x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="#fff" stroke-width="2"/>`;
  const st=o.step||Math.max(1,Math.round(max/5));for(let v=0;v<=max;v+=st)g+=`<text x="${L-8}" y="${B-v/max*(B-T)+4}" fill="#cfd6f5" font-size="12" text-anchor="end">${v}</text><line x1="${L}" y1="${B-v/max*(B-T)}" x2="${R}" y2="${B-v/max*(B-T)}" stroke="#ffffff20"/>`;
  data.forEach((d,i)=>{const h=d[1]/max*(B-T);g+=`<rect x="${L+i*bw+bw*0.15}" y="${B-h}" width="${bw*0.7}" height="${h}" rx="4" fill="${d[2]||o.c||"#ffd27a"}"/><text x="${L+i*bw+bw/2}" y="${B+20}" fill="#fff" font-size="13" text-anchor="middle">${esc(d[0])}</text><text x="${L+i*bw+bw/2}" y="${B-h-6}" fill="#fff" font-size="13" font-weight="800" text-anchor="middle">${esc(fmt(d[1]))}</text>`;});return g;},
 /* dot plot of values on a number line a..b */
 dots:(vals,a,b,o)=>{o=o||{};const x0=60,x1=580,y=o.y||290,X=v=>x0+(v-a)/(b-a)*(x1-x0),cnt={};let g=`<line x1="${x0-10}" y1="${y}" x2="${x1+10}" y2="${y}" stroke="#fff" stroke-width="3"/>`;
  for(let v=a;v<=b;v+=(o.step||1))g+=`<line x1="${X(v)}" y1="${y-6}" x2="${X(v)}" y2="${y+6}" stroke="#fff" stroke-width="2"/><text x="${X(v)}" y="${y+24}" fill="#dfe6ff" font-size="13" text-anchor="middle">${fmt(v)}</text>`;
  vals.forEach(v=>{cnt[v]=(cnt[v]||0)+1;g+=`<circle cx="${X(v)}" cy="${y-8-cnt[v]*18}" r="7.5" fill="${o.c||"#f7a8ff"}" stroke="#fff" stroke-width="1.5"/>`;});return g;}
};
/* ---------- hero poster ---------- */
function poster(d){const T=th(d),n=d.tiles.length,cols=n<=4?n:n<=6?3:4,rows=Math.ceil(n/cols),gap=14,W=(760-(cols-1)*gap)/cols,H=(372-(rows-1)*gap)/rows;
 let s=`<svg viewBox="0 0 800 460" role="img" aria-label="${esc(d.title)}: click a picture to learn about it"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.a}"/><stop offset="1" stop-color="${T.b}"/></linearGradient></defs><rect width="800" height="460" fill="url(#pg)"/>
<rect x="20" y="14" width="760" height="50" rx="12" fill="${T.dark}"/><text x="400" y="47" fill="#fff" font-size="22" font-weight="800" text-anchor="middle">${esc(d.posterTitle||d.title)}</text>`;
 d.tiles.forEach((t,i)=>{const c=i%cols,rr=Math.floor(i/cols),last=rr===rows-1,inRow=last?n-rr*cols:cols,off=(cols-inRow)*(W+gap)/2,x=20+off+c*(W+gap),y=76+rr*(H+gap),col=T.bar[i%T.bar.length];
  const es=Math.min(H*0.36,52),nm=wrap(t[2],Math.max(10,Math.floor(W/11))).slice(0,2),ny=y+H-14-(nm.length-1)*17;
  s+=`<g data-s="${t[0]}"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="14" fill="#fffdf8" stroke="${col}" stroke-width="3"/><rect x="${x}" y="${y}" width="${W}" height="10" rx="5" fill="${col}"/>
<text x="${x+W/2}" y="${y+12+es+(H-es-50)/2}" font-size="${es}" ${/^[\x20-\x7e]+$/.test(t[1])?`fill="${col}" font-weight="800" `:""}text-anchor="middle">${esc(t[1])}</text>${t[3]?`<text x="${x+W/2}" y="${ny-20}" fill="${col}" font-size="12" font-weight="800" text-anchor="middle">${esc(String(t[3]).toUpperCase().slice(0,26))}</text>`:""}${nm.map((l,k)=>`<text x="${x+W/2}" y="${ny+k*17}" fill="${T.ink}" font-size="15" font-weight="800" text-anchor="middle">${esc(l)}</text>`).join("")}</g>`;});
 return s+"</svg>";}
const btnCol=`style="display:flex;flex-direction:column;gap:8px;flex-basis:100%"`,cbtn=`class="sec" style="text-align:left;width:100%"`;
/* is answer v right for problem p? numbers compare by value; text compares without spaces or case */
function check(p,v){const A=[].concat(p.a);return A.some(a=>{if(typeof a==="number"){const n=num(v);if(n==null)return false;return Math.abs(n-a)<=(p.tol!=null?p.tol:Math.max(1e-6,Math.abs(a)*1e-9));}const n1=num(v),n2=num(a);if(n1!=null&&n2!=null&&!p.text)return Math.abs(n1-n2)<1e-6;return norm(v)===norm(a);})&&(!p.simplest||(()=>{const m=String(v).replace(/[−–]/g,"-").match(/(\d+)\s*\/\s*(\d+)/);return !m||gcd(+m[1],+m[2])===1;})());}
/* ---------- practice: endless generated problems ---------- */
function practice(d,P){const kinds=P.kinds||[["Practice",P.gen]];return {t:P.t||"Practice it",nav:P.nav||"Practice",sub:P.sub||"Solve as many as you like. Every problem is new. Use a hint if you get stuck.",mount(svgEl,readEl,bigEl){
 const T=th(d);let k=0,p,tries,solved,streak=0,right=0,done=0,best=0;
 const card=q=>{const L=wrap(strip(q),34).slice(0,5);return S.bg(d,`<text x="320" y="56" fill="${T.hi}" font-size="17" font-weight="800" text-anchor="middle">${esc(kinds[k][0])}</text>`+L.map((l,i)=>`<text x="320" y="${180-(L.length-1)*19+i*38}" fill="#fff" font-size="28" font-weight="800" text-anchor="middle">${esc(l)}</text>`).join(""),340);};
 function newP(){let g=0;do{p=kinds[k][1]();g++;}while(p&&p.q===(newP.last||"")&&g<6);newP.last=p.q;tries=0;solved=false;draw();bigEl.innerHTML=`<h3>Your turn</h3><p>${P.tip||"Type your answer and press <b>Check</b>. Fractions like 3/4 and mixed numbers like 1 1/2 work."}</p>`;}
 function draw(){svgEl.innerHTML=p.svg?S.bg(d,p.svg,p.h||340):card(p.big||p.q);
  readEl.innerHTML=(kinds.length>1?`<div class="sim-btns" style="flex-basis:100%;margin-top:0;border:0;padding:0;background:none">${kinds.map((x,i)=>`<button data-k="${i}" aria-pressed="${i===k}">${esc(x[0])}</button>`).join("")}</div>`:"")+
  `<div class="mxq"><p class="mq" style="font-size:19px;font-weight:700;margin:4px 0 10px">${p.q}</p>`+
  (p.choices?`<div ${btnCol}>${(p._o||(p._o=shuffle(p.choices))).map((c,i)=>`<button ${cbtn} data-c="${i}">${c}</button>`).join("")}</div>`:
  `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input id="mxIn_${d._id}" aria-label="Your answer" autocomplete="off" inputmode="${p.text?"text":"decimal"}" style="font:inherit;font-size:20px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);width:170px;max-width:100%">${p.unit?`<span style="font-weight:800">${esc(p.unit)}</span>`:""}<button class="pri" data-x="check">Check</button></div>`)+
  `<div class="act" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="sec" data-x="hint">Hint</button><button class="sec" data-x="new">New problem</button></div></div>`+
  `<div><small>Right</small><b>${right} of ${done}</b></div><div><small>Streak</small><b>${streak}${best>2?` · best ${best}`:""}</b></div>`;
  const inp=document.getElementById("mxIn_"+d._id);if(inp){inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();submit(inp.value);}};}}
 const ok=v=>MXK.check(p,v);
 function steps(){return p.steps&&p.steps.length?`<ol style="margin:8px 0 0;padding-left:22px">${p.steps.map(s=>`<li>${s}</li>`).join("")}</ol>`:"";}
 function submit(v){if(solved)return;if(!String(v).trim()){bigEl.innerHTML=`<h3>Type an answer first</h3><p>Then press Check.</p>`;return;}
  tries++;const good=ok(v);
  if(good){solved=true;done++;right+=tries===1?1:0;streak=tries===1?streak+1:0;best=Math.max(best,streak);draw();
   bigEl.innerHTML=`<h3 class="msg ok">${tries===1?pick(["Correct!","Nice work!","You got it!","Exactly right!"]):"Correct on try "+tries+"."}</h3><p>The answer is <b>${esc(p.show||[].concat(p.a)[0])}${p.unit?" "+esc(p.unit):""}</b>.</p>${steps()}<div class="act" style="margin-top:10px"><button class="pri" data-x="new">Next problem →</button></div>`;
   bigEl.querySelector("button").onclick=newP;return;}
  if(tries>=3){solved=true;done++;streak=0;draw();bigEl.innerHTML=`<h3 class="msg bad">Let's look at this one together.</h3><p>The answer is <b>${esc(p.show||[].concat(p.a)[0])}${p.unit?" "+esc(p.unit):""}</b>.</p>${steps()}<div class="act" style="margin-top:10px"><button class="pri" data-x="new">Try a new one →</button></div>`;bigEl.querySelector("button").onclick=newP;return;}
  const n=num(v);bigEl.innerHTML=`<h3 class="msg bad">Not yet. Try again (${3-tries} ${3-tries===1?"try":"tries"} left).</h3><p>${p.wrong?p.wrong(v,n):(n==null&&!p.text&&!p.choices?"Type a number, like 12, 0.75, 3/4 or 1 1/2.":p.hint?"<b>Hint:</b> "+p.hint:"Check each step and try again.")}</p>`;
  const inp=document.getElementById("mxIn_"+d._id);if(inp){inp.select();}}
 readEl.onclick=e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.k!=null){k=+b.dataset.k;newP();return;}
  if(b.dataset.c!=null){if(solved)return;const c=p._o[+b.dataset.c];submit(c);if(solved||tries)readEl.querySelectorAll("[data-c]").forEach(x=>{if(norm(p._o[+x.dataset.c])===norm([].concat(p.a)[0])&&solved)x.classList.add("right");});return;}
  if(b.dataset.x==="check"){submit(document.getElementById("mxIn_"+d._id).value);return;}
  if(b.dataset.x==="hint"){bigEl.innerHTML=`<h3>Hint</h3><p>${p.hint||(p.steps&&p.steps[0])||"Reread the question and decide which operation it needs."}</p>`;return;}
  if(b.dataset.x==="new"){newP();}};
 newP();}};}
/* ---------- scenario: real-life decisions ---------- */
function scenario(d,Sc){return {t:Sc.t,nav:Sc.nav||"You decide",sub:Sc.sub,mount(svgEl,readEl,bigEl){let i=0,score=0,steps=Sc.steps,ans=false,order;const T=th(d);
 function draw(){if(i>=steps.length){svgEl.innerHTML=S.bg(d,`<text x="320" y="150" font-size="80" text-anchor="middle">${score===steps.length?"🏆":score>=steps.length/2?"⭐":"📚"}</text><text x="320" y="240" fill="#fff" font-size="34" font-weight="800" text-anchor="middle">${score} of ${steps.length} right</text><text x="320" y="285" fill="${T.hi}" font-size="17" text-anchor="middle">${esc(Sc.end||"Math helps you make smart choices.")}</text>`,380);
   readEl.innerHTML=`<div ${btnCol}><button class="pri" data-x="again">Play again</button></div>`;bigEl.innerHTML=`<h3>Done!</h3><p>${Sc.endText||"Read the feedback again for any step you missed, then try once more."}</p>`;return;}
  const st=steps[i];if(!ans)order=shuffle(st[2].map((c,k)=>k));
  svgEl.innerHTML=S.bg(d,`<text x="320" y="44" fill="${T.hi}" font-size="17" font-weight="800" text-anchor="middle">${esc(Sc.who||"Step")} ${i+1} of ${steps.length}</text><text x="320" y="190" font-size="100" text-anchor="middle">${st[0]}</text>${wrap(strip(st[1]),56).slice(0,5).map((l,k)=>`<text x="320" y="${258+k*24}" fill="#fff" font-size="18" text-anchor="middle">${esc(l)}</text>`).join("")}<text x="610" y="366" fill="${T.hi}" font-size="16" font-weight="800" text-anchor="end">Score ${score}</text>`,380);
  if(!ans){readEl.innerHTML=`<div ${btnCol}>${order.map(k=>`<button ${cbtn} data-c="${k}">${st[2][k][0]}</button>`).join("")}</div>`;bigEl.innerHTML=`<h3>What's the answer?</h3><p>${st[1]}</p>`;}}
 readEl.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.x==="again"){i=0;score=0;ans=false;draw();return;}if(b.dataset.x==="next"){i++;ans=false;draw();return;}
  if(ans)return;const c=steps[i][2][+b.dataset.c];ans=true;if(c[1])score++;
  readEl.innerHTML=`<div ${btnCol}><button class="pri" data-x="next">${i+1<steps.length?"Next →":"See my score"}</button></div>`;
  bigEl.innerHTML=`<h3 class="msg ${c[1]?"ok":"bad"}">${c[1]?"That's right!":"Not quite…"}</h3><p><b>You chose:</b> ${c[0]}</p><p>${c[2]}</p>`;draw();};
 draw();}};}
/* ---------- model: sliders/buttons + draw(v) -> {svg, read, big}; svg is the inner markup ---------- */
function model(d,M){return {t:M.t,nav:M.nav||"Explore the model",sub:M.sub,ctl:M.ctl,btns:M.btns,draw:(v,t)=>{const o=M.draw(v,t)||{};return {svg:S.bg(d,o.svg||"",o.h||M.h||360),read:o.read,big:o.big};}};}
const SIMS={practice,scenario,model};
/* practice panel sits inside .read, whose boxes and block <b> are meant for live values */
try{const st=document.createElement("style");st.textContent=".read .mxq,.read .mxq div{flex:1 1 100%;border:0;padding:0;background:none;border-radius:0}.read .mxq b,.read .mxq i{display:inline;font-family:inherit;font-size:inherit;line-height:inherit}.read .mxq .act{margin-top:10px}.read .mxq button.right{border-color:var(--good);background:light-dark(#e8f7ee,#16352a)}";document.head.appendChild(st);}catch(e){}
/* links to other math pages for each unit, filled in once those pages exist */
const LINKS={vocab:u=>"v-"+u,escape:u=>"/math/math"+String(u).replace(/^math(\d).*/,"$1")+"-escape-room/"};
let uid=0;
window.MXK={S,check,r,pick,gcd,lcm,round,fmt,simp,fr,mixed,num,shuffle,esc,
 make(d){d._id=++uid;const spots={};d.tiles.forEach(t=>{spots[t[0]]={n:t[2],tag:t[3],t:t[4],note:t[5]?"<b>Example:</b> "+t[5]:""};});
  return {code:d.code,grade:d.grade,dom:d.dom,unit:d.unit,short:d.short,title:d.title,std:d.std,card:d.card,lede:d.lede,math:true,
   hero:{svg:()=>poster(d),spots,start:d.tiles[0][0],tip:d.tip||"Click any card in the picture, or use the buttons below."},
   sims:(d.sims||[]).map(s=>SIMS[s.type](d,s)),sort:d.sort,order:d.order,cer:d.cer,words:d.words,quiz:d.quiz,more:d.more,vocab:d.vocab||(LINKS.vocab?LINKS.vocab(d.unit):null),escape:d.escape||(LINKS.escape?LINKS.escape(d.unit):null)};}};
})();

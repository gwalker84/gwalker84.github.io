/* Rock Hound game logic. Data (LU, SK, TOOLS, HR, BR, M, TESTS, SITES, GRANITE, RT, ROCKS, SORTQ) is in data.js. */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const say=t=>{const l=$("live");if(l){l.textContent="";setTimeout(()=>{l.textContent=t;},30);}};
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;

let cur=null;
const GS=MWGame({name:"Rock Hound",key:"rhound",area:"sci",site:"Science Lab",where:()=>!cur?"Map":cur.box?"Mystery Box":cur.sort?"Rock Sort Station":SITES[cur.si].t});
GS.box($("save"));
let P={stars:{},found:{},box:{n:0,c:0}};
try{const s=JSON.parse(localStorage.getItem("rockHound1"));if(s)P=Object.assign(P,s);}catch(e){}
function saveP(){try{localStorage.setItem("rockHound1",JSON.stringify(P));}catch(e){}}
const totalStars=()=>Object.values(P.stars).reduce((a,b)=>a+b,0);
const nFound=()=>MIDS.filter(k=>P.found[k]).length;
const ST=s=>"★".repeat(s)+"☆".repeat(3-s);

/* grading: only the first try at each thing counts */
function grade(tag,ok,std,bucket){
  if(cur.first[tag]!==undefined)return;cur.first[tag]=ok;
  GS.answer(std,ok);const b=cur.sc[bucket]||(cur.sc[bucket]=[0,0]);b[1]++;if(ok)b[0]++;
}

/* ---------- drawing ---------- */
function hexRGB(h){h=h.replace("#","");return[0,2,4].map(i=>parseInt(h.substr(i,2),16));}
function shade(h,f){const c=hexRGB(h).map(v=>f>=1?Math.round(v+(255-v)*(f-1)):Math.round(v*f));return"#"+c.map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,"0")).join("");}
let uid=0;
const poly=(p,fill,extra)=>`<polygon points="${p.map(q=>q.join(",")).join(" ")}" fill="${fill}" ${extra||""}/>`;
const SHAPES={
  cube:()=>{const g=(dx,dy,s)=>{const P=(x,y)=>[100+dx+x*s,85+dy+y*s];return[[P(0,-50),P(50,-25),P(0,0),P(-50,-25)],[P(-50,-25),P(0,0),P(0,55),P(-50,30)],[P(0,0),P(50,-25),P(50,30),P(0,55)]];};
    return[...g(44,-18,.55),...g(-8,8,1)];},
  hex:()=>{const c=(dx,s)=>{const P=(x,y)=>[100+dx+x*s,90+y*s];return[[P(-30,-20),P(0,-10),P(0,50),P(-30,40)],[P(0,-10),P(30,-20),P(30,40),P(0,50)],[P(-30,-20),P(0,-65),P(0,-10)],[P(0,-10),P(0,-65),P(30,-20)]];};
    return[...c(48,.62),...c(-4,1)];},
  rhomb:()=>[[[70,40],[150,45],[130,80],[50,75]],[[50,75],[130,80],[115,140],[35,135]],[[130,80],[150,45],[135,105],[115,140]]],
  blade:()=>[[[60,30],[130,18],[146,132],[74,142]],[[130,18],[141,24],[157,128],[146,132]],[[60,30],[130,18],[141,24],[70,36]]],
  sheets:()=>{const f=[];for(let i=5;i>=0;i--){const y=100-i*9,o=i*3;f.push([[45+o,y],[95+o,y-22],[160-o,y-14],[150-o,y+14],[95,y+26],[50,y+12]]);}return f;},
  lump:()=>{const O=[[40,92],[58,52],[104,34],[150,52],[166,96],[142,132],[86,140],[48,122]],C=[104,86];return O.map((p,i)=>[p,O[(i+1)%O.length],C]);},
  octa:()=>[[[100,22],[52,84],[100,100]],[[100,22],[100,100],[148,84]],[[52,84],[100,148],[100,100]],[[100,100],[100,148],[148,84]]],
  block:()=>[[[55,55],[120,40],[155,60],[90,75]],[[55,55],[90,75],[90,135],[55,115]],[[90,75],[155,60],[155,120],[90,135]]],
  rose:()=>{const f=[];[[0,0],[40,10],[-40,12],[18,-30],[-20,-28]].forEach(([dx,dy])=>{for(let a=0;a<6;a++){const t=a*Math.PI/3+(dx*0.03),cx=100+dx,cy=86+dy,r=26;
    f.push([[cx,cy],[cx+Math.cos(t-.38)*r,cy+Math.sin(t-.38)*r*.75],[cx+Math.cos(t)*r*1.25,cy+Math.sin(t)*r*.9],[cx+Math.cos(t+.38)*r,cy+Math.sin(t+.38)*r*.75]]);}});return f;}
};
/* face light: 0 top/light, then darker */
function faceFill(m,i,n){const k=[1.18,.92,.7,1.05,.82,.6];return shade(m.c,k[i%k.length]*(n>8?1:1));}
function lusterDefs(m,id){
  const lu=m.lu;
  if(lu==="metallic")return`<linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(m.c,1.6)}"/><stop offset=".45" stop-color="${shade(m.c,.7)}"/><stop offset=".55" stop-color="${shade(m.c,1.35)}"/><stop offset="1" stop-color="${shade(m.c2,.8)}"/></linearGradient>`;
  if(lu==="pearly")return`<radialGradient id="g${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset=".5" stop-color="#e7eefc" stop-opacity=".35"/><stop offset="1" stop-color="#fbe9f2" stop-opacity="0"/></radialGradient>`;
  if(lu==="resinous")return`<radialGradient id="g${id}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#7a4a10" stop-opacity="0"/></radialGradient>`;
  if(lu==="dull")return`<pattern id="g${id}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#0003"/><circle cx="5.5" cy="5" r="1" fill="#fff2"/></pattern>`;
  return`<linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".4" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>`;
}
const glint=(x,y,r)=>`<path d="M${x} ${y-r}L${x+r*.22} ${y-r*.22}L${x+r} ${y}L${x+r*.22} ${y+r*.22}L${x} ${y+r}L${x-r*.22} ${y+r*.22}L${x-r} ${y}L${x-r*.22} ${y-r*.22}Z" fill="#fff"/>`;
/* Graphics: Fancy art (only changes how it looks) */
const rhFancy=()=>!!(window.WLGfx&&WLGfx.q.fancy);let rhTer=null;
function rhTerrain(){if(rhTer)return rhTer;const W=530,H=268,sc=1.5,w=Math.round(W*sc),h=Math.round(H*sc),c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),img=x.createImageData(w,h),d=img.data,G=WLGfx;
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),plains=[214,186,138],red=[196,120,80],green=[130,164,96],forest=[96,138,80];
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){const X=px/sc,Y=py/sc,lo=-103.1+X/60+(G.fbm(X/70,Y/70,2)-.5)*.9,la=37.1-Y/75;
    let c0=lo<-100?plains:lo<-97.5?mix(plains,red,(lo+100)/2.5):lo<-96?mix(red,green,(lo+97.5)/1.5):mix(green,forest,Math.min(1,(lo+96)/1.5));
    const sm=v=>Math.max(0,Math.min(1,v)),hill=Math.max(sm(1.4-Math.sqrt((lo+98.7)**2/0.5+(la-34.75)**2/0.06)),.7*sm(1.4-Math.sqrt((lo+97)**2/0.4+(la-34.45)**2/0.05)),.8*sm((lo+95.6)/0.8)*sm((35.2-la)/0.6),.6*sm((lo+95.2)/0.8)*sm((la-35.8)/0.5));
    const e=G.fbm((X+1)/16,(Y+1)/16,3)-G.fbm((X-1)/16,(Y-1)/16,3),n=G.fbm(X/30,Y/30,4)-.5,k=n*24-e*(50+hill*140);
    if(hill>0)c0=mix(c0,[110,120,90],.25*hill);const i=(py*w+px)*4;d[i]=c0[0]+k;d[i+1]=c0[1]+k;d[i+2]=c0[2]+k;d[i+3]=255;}
  x.putImageData(img,0,0);
  /* rivers: Red River along the south edge and the Arkansas River */
  x.scale(sc,sc);x.strokeStyle="rgba(70,130,190,.75)";x.lineCap="round";x.lineJoin="round";
  const P=(lo,la)=>[(lo+103.1)*60,(37.1-la)*75];
  [[[-100,34.56],[-99.4,34.4],[-99,34.2],[-98.4,34.1],[-97.95,33.86],[-97.6,33.92],[-97.2,33.83],[-96.9,33.95],[-96.4,33.78],[-95.8,33.86],[-95.2,33.9],[-94.48,33.64]],[[-97.6,37],[-97.2,36.6],[-96.6,36.3],[-96,36.1],[-95.5,35.8],[-95.1,35.5],[-94.43,35.4]],[[-100,35.8],[-99,35.6],[-98,35.4],[-97.2,35.2],[-96.4,35.3],[-95.5,35.3],[-95.1,35.5]]].forEach((r,j)=>{x.lineWidth=j===0?2.6:1.8;x.beginPath();r.forEach((q,i)=>{const p=P(q[0],q[1]);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);});x.stroke();});
  return rhTer=c.toDataURL("image/jpeg",.9);}
function rhWood(){return `<defs><linearGradient id="rhWd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c99a64"/><stop offset="1" stop-color="#9a6d3f"/></linearGradient><radialGradient id="rhLamp" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient></defs><rect width="320" height="170" rx="12" fill="url(#rhWd)"/>${[18,46,77,101,133,152].map((y,i)=>`<path d="M0 ${y} Q80 ${y+(i%2?5:-4)} 160 ${y} T320 ${y+2}" stroke="#7a4f27" stroke-opacity=".22" stroke-width="${1+i%3}" fill="none"/>`).join("")}<rect width="320" height="170" rx="12" fill="url(#rhLamp)"/>`;}
function specSVG(k,cls,label){
  const m=M[k],id=++uid,faces=SHAPES[m.sh](),lu=m.lu;
  let s=`<svg class="${cls||"spec"}" viewBox="0 0 200 160" role="img" aria-label="${esc(label||("A "+m.cw+" mineral specimen"))}"><defs>${lusterDefs(m,id)}</defs>`;
  if(rhFancy())s+=`<defs><radialGradient id="rs${id}" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="100" cy="82" rx="96" ry="78" fill="url(#rs${id})"/><ellipse cx="100" cy="149" rx="84" ry="11" fill="#2a103f" opacity=".14"/>`;
  s+=`<ellipse cx="100" cy="148" rx="72" ry="8" fill="#0002"/>`;
  faces.forEach((f,i)=>{const base=k==="gypsum"?shade(m.c,[1,.86,.94][i%3]):faceFill(m,i,faces.length);
    const op=lu==="glassy"||k==="gypsum"?' fill-opacity=".88"':"";
    s+=poly(f,base,`stroke="${shade(m.c2,.7)}" stroke-opacity=".55" stroke-width="1"${op}`);
    if(lu!=="dull")s+=poly(f,`url(#g${id})`,lu==="metallic"?'fill-opacity=".55"':"");else s+=poly(f,`url(#g${id})`);});
  if(k==="gypsum")s+=`<path d="M82 44L124 37L104 86L131 126L88 132L104 86Z" fill="#9b7a4c" fill-opacity=".45"/>`;
  if(k==="barite")s+=`<g fill="#5a2f1a" opacity=".35">${[..."123456789"].map((_,i)=>`<circle cx="${60+(i*37)%90}" cy="${60+(i*23)%60}" r="2"/>`).join("")}</g>`;
  if(lu==="metallic")s+=`<path d="M70 50L92 44L60 108L48 112Z" fill="#fff" opacity=".45"/><path d="M118 52L128 50L112 96L104 98Z" fill="#fff" opacity=".3"/>`;
  if(lu==="glassy")s+=glint(78,48,9)+glint(126,72,5);
  if(lu==="resinous")s+=glint(88,58,5);
  return s+"</svg>";
}
/* close-up through the hand lens */
function lensSVG(k){
  const m=M[k],id=++uid;let inner="";
  if(m.lu==="metallic")inner=`<rect x="0" y="0" width="200" height="200" fill="${shade(m.c,.75)}"/><path d="M-20 70L220 10L220 40L-20 110Z" fill="${shade(m.c,1.7)}" opacity=".9"/><path d="M-20 140L220 90L220 104L-20 156Z" fill="#fff" opacity=".7"/><path d="M-20 120L220 64L220 70L-20 126Z" fill="${shade(m.c2,.6)}" opacity=".7"/>`;
  else if(m.lu==="glassy")inner=`<rect width="200" height="200" fill="${shade(m.c,1.05)}"/><rect width="200" height="200" fill="${shade(m.c2,1)}" opacity=".35"/><path d="M20 160L120 30M60 180L170 50" stroke="#fff" stroke-width="2" opacity=".6"/>${glint(70,60,18)}${glint(140,130,10)}${glint(110,90,5)}`;
  else if(m.lu==="pearly")inner=`<rect width="200" height="200" fill="${shade(m.c,1.02)}"/><radialGradient id="p${id}" cx=".4" cy=".4" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".55" stop-color="#dfe9ff" stop-opacity=".45"/><stop offset=".8" stop-color="#ffe1ee" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><rect width="200" height="200" fill="url(#p${id})"/>${[30,60,90,120,150].map(y=>`<path d="M0 ${y}Q100 ${y-12} 200 ${y}" stroke="#fff" stroke-opacity=".5" fill="none"/>`).join("")}`;
  else if(m.lu==="resinous")inner=`<rect width="200" height="200" fill="${shade(m.c,1)}"/><radialGradient id="p${id}" cx=".38" cy=".35" r=".55"><stop offset="0" stop-color="#ffd27a" stop-opacity=".85"/><stop offset="1" stop-color="#6b3c0c" stop-opacity="0"/></radialGradient><rect width="200" height="200" fill="url(#p${id})"/>${glint(80,70,8)}`;
  else inner=`<rect width="200" height="200" fill="${m.c}"/><pattern id="p${id}" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="1.6" fill="#0004"/><circle cx="6" cy="7" r="1.3" fill="#fff3"/><circle cx="7" cy="2" r="1" fill="#0003"/></pattern><rect width="200" height="200" fill="url(#p${id})"/>`;
  return`<svg class="bench" viewBox="0 0 320 170" role="img" aria-label="Close-up through the hand lens"><defs><clipPath id="c${id}"><circle cx="150" cy="80" r="66"/></clipPath></defs><g clip-path="url(#c${id})"><g transform="translate(84 14) scale(.66)">${inner}</g></g><circle cx="150" cy="80" r="66" fill="none" stroke="#3a3f4a" stroke-width="9"/><circle cx="150" cy="80" r="70" fill="none" stroke="#9aa3b2" stroke-width="2"/><path d="M198 128L252 162" stroke="#3a3f4a" stroke-width="14" stroke-linecap="round"/></svg>`;
}
const mini=(k,x,y,w)=>`<svg x="${x}" y="${y}" width="${w}" height="${w*.8}" viewBox="0 0 200 160">${specSVG(k,"x").replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"")}</svg>`;
function benchSVG(t,k){
  const m=M[k],lab=TESTS.find(x=>x.k===t).n;
  let s=`<svg class="bench" viewBox="0 0 320 170" role="img" aria-label="${esc(lab)} result">`;
  if(rhFancy())s+=rhWood();
  if(t==="streak"){const S=SK[m.sk];s+=`<rect x="30" y="50" width="250" height="80" rx="8" fill="#ffffff" stroke="#b8bec8" stroke-width="2"/><text x="40" y="122" font-size="11" fill="#8b93a1" font-family="Lexend,sans-serif">streak plate</text>`;
    if(S.c)s+=`<path d="M60 92C100 82 150 98 205 86" stroke="${S.c}" stroke-width="16" stroke-linecap="round" fill="none" opacity="${m.sk==="white"?1:.92}" ${m.sk==="white"?'style="filter:drop-shadow(0 0 1px #9aa)"':""}/>`;
    else s+=`<path d="M60 92C100 84 150 96 205 88" stroke="#c9ced6" stroke-width="2" fill="none"/><path d="M62 95C100 88 150 99 204 91" stroke="#fff" stroke-width="1" fill="none"/>`;
    s+=mini(k,210,40,90);}
  else if(t==="nail"||t==="penny"||t==="steel"){const T=TOOLS.find(x=>x.k===t),yes=m.h<T.h;
    s+=mini(k,60,10,190);s+=yes?`<path d="M110 70L185 100" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M110 73L185 103" stroke="#0006" stroke-width="2" stroke-linecap="round"/>`:`<path d="M110 70L185 100" stroke="#fff" stroke-width="2" stroke-dasharray="4 6" opacity=".55"/>`;
    s+=`<text x="232" y="120" font-size="40">${T.i}</text>`;}
  else if(t==="magnet"){s+=`<g transform="translate(${m.mag?150:196} 40)"><path d="M0 0H52V90H34V20H18V90H0Z" fill="#d9342b"/><rect y="78" width="18" height="16" fill="#c9ced6"/><rect x="34" y="78" width="18" height="16" fill="#c9ced6"/></g>`+mini(k,m.mag?58:30,62,110);
    if(m.mag)s+=`<path d="M146 120l-10 -6M146 132l-12 0M146 144l-10 6" stroke="#f2b632" stroke-width="3" stroke-linecap="round"/>`;}
  else if(t==="acid"){s+=mini(k,80,40,160)+`<path d="M160 6v26" stroke="#7a8696" stroke-width="10" stroke-linecap="round"/><path d="M160 34q-6 10 0 14q6-4 0-14" fill="#cfe3ff" stroke="#6b8bb5"/>`;
    if(m.fizz)s+=`<g fill="none" stroke="#7aa7ff" stroke-width="2">${[[140,62,5],[156,56,4],[170,64,6],[150,48,3],[178,52,3],[132,54,3],[164,44,4]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;}
  else if(t==="water"){s+=mini(k,80,30,160);s+=m.dis?`<ellipse cx="160" cy="146" rx="70" ry="9" fill="#9fc6ff" opacity=".6"/><path d="M120 70q20 -20 40 0" stroke="#9fc6ff" stroke-width="10" fill="none" opacity=".7"/>`:`<path d="M150 40q-10 16 0 22q10-6 0-22" fill="#9fc6ff" stroke="#4f7fc4"/>`;}
  else if(t==="heft"){const a=m.heavy?-9:0;s+=`<path d="M160 150V60" stroke="#6b5a45" stroke-width="6"/><path d="M130 150h60" stroke="#6b5a45" stroke-width="8"/><g transform="rotate(${-a} 160 60)"><path d="M70 60H250" stroke="#6b5a45" stroke-width="6" stroke-linecap="round"/><path d="M70 60l-18 34h36zM250 60l-18 34h36z" fill="#c9b8a0" stroke="#6b5a45"/></g>`;
    const ly=m.heavy?72:62,ry=m.heavy?54:62;s+=mini(k,46,ly-4,48)+mini("quartz",226,ry-4,48)+`<text x="70" y="${ly+70}" text-anchor="middle" font-size="11" font-family="Lexend,sans-serif" fill="currentColor">your specimen</text><text x="250" y="${ry+70}" text-anchor="middle" font-size="11" font-family="Lexend,sans-serif" fill="currentColor">quartz</text>`;}
  else if(t==="break"){s+=breakSVG(m);}
  return s+"</svg>";
}
function breakSVG(m){
  const c=m.c,d=shade(m.c,.7),l=shade(m.c,1.2),o=`stroke="${shade(m.c2,.6)}" stroke-width="1"`;let s="";
  const iso=(x,y,r,sk)=>poly([[x,y-r],[x+r,y-r/2],[x,y],[x-r,y-r/2]],l,o)+poly([[x-r,y-r/2],[x,y],[x,y+r*(sk||1.1)],[x-r,y+r*.6]],c,o)+poly([[x,y],[x+r,y-r/2],[x+r,y+r*.6],[x,y+r*(sk||1.1)]],d,o);
  const at=[[70,80],[130,100],[190,70],[250,105]];
  switch(m.br){
    case"cubes":at.forEach(([x,y],i)=>s+=iso(x,y,18-i*2));break;
    case"rhombs":at.forEach(([x,y],i)=>{const r=18-i*2;s+=poly([[x-r,y-r],[x+r*1.4,y-r*.8],[x+r,y],[x-r*1.4,y-r*.2]],l,o)+poly([[x-r*1.4,y-r*.2],[x+r,y],[x+r*.6,y+r*1.2],[x-r*1.8,y+r]],c,o);});break;
    case"sheets":case"plates":[0,1,2,3,4].forEach(i=>s+=`<path d="M${60+i*42} ${120-i*6}q20 -${10+i*2} 40 -${4+i}" stroke="${shade(c,1.1)}" stroke-width="${m.br==="sheets"?3:5}" fill="none" stroke-linecap="round" opacity=".9"/>`);break;
    case"flakes":for(let i=0;i<9;i++)s+=`<ellipse cx="${60+i*25}" cy="${90+((i*37)%30)}" rx="10" ry="5" fill="${i%2?l:c}" transform="rotate(${i*23} ${60+i*25} ${90+((i*37)%30)})"/>`;break;
    case"shell":at.slice(0,3).forEach(([x,y])=>{s+=`<path d="M${x-26} ${y+10}Q${x} ${y-34} ${x+28} ${y+8}Q${x} ${y+30} ${x-26} ${y+10}Z" fill="${c}" ${o}/>`;[8,16].forEach(r=>s+=`<path d="M${x-20+r/2} ${y+8}Q${x} ${y-24+r} ${x+20-r/2} ${y+6}" stroke="#fff" stroke-opacity=".7" fill="none"/>`);});break;
    case"blocky":at.forEach(([x,y],i)=>{const w=26-i*3,h=18-i*2;s+=poly([[x-w,y-h],[x+w*.4,y-h*1.4],[x+w,y-h*.8],[x-w*.4,y-h*.4]],l,o)+poly([[x-w,y-h],[x-w*.4,y-h*.4],[x-w*.4,y+h],[x-w,y+h*.6]],c,o)+poly([[x-w*.4,y-h*.4],[x+w,y-h*.8],[x+w,y+h*.6],[x-w*.4,y+h]],d,o);});break;
    case"octa":at.forEach(([x,y],i)=>{const r=20-i*2;s+=poly([[x,y-r*1.3],[x-r,y],[x,y+r*.3]],l,o)+poly([[x,y-r*1.3],[x,y+r*.3],[x+r,y]],c,o)+poly([[x-r,y],[x,y+r*1.3],[x,y+r*.3]],c,o)+poly([[x,y+r*.3],[x,y+r*1.3],[x+r,y]],d,o);});break;
    case"faces":at.forEach(([x,y])=>{s+=poly([[x-22,y],[x-8,y-20],[x+14,y-18],[x+24,y],[x+6,y+18],[x-16,y+14]],c,o)+poly([[x-8,y-20],[x+14,y-18],[x+2,y-4]],l,o)+poly([[x+2,y-4],[x+24,y],[x+6,y+18]],d,o)+glint(x-4,y-8,4);});break;
    case"blades":for(let i=0;i<6;i++)s+=`<ellipse cx="${70+i*36}" cy="${96+(i%2)*10}" rx="20" ry="6" fill="${i%2?l:c}" ${o} transform="rotate(${-30+i*14} ${70+i*36} ${96+(i%2)*10})"/>`;break;
    default:at.forEach(([x,y])=>s+=poly([[x-24,y+6],[x-14,y-16],[x-2,y-6],[x+10,y-22],[x+24,y-2],[x+14,y+18],[x-6,y+12]],c,o)+poly([[x-14,y-16],[x-2,y-6],[x+10,y-22]],l,o));
  }
  return s;
}

/* ---------- rock texture drawings ---------- */
function rng(seed){let a=0;for(const ch of seed)a=(a*31+ch.charCodeAt(0))>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function rockSVG(r,big){
  const R=rng(r.k),id=++uid,c=r.c;let g="";
  const blob="M30 70C26 34 70 14 120 18C176 14 214 36 212 76C218 118 178 146 120 144C64 150 28 120 30 70Z";
  const rnd=(a,b)=>a+R()*(b-a);
  switch(r.tex){
    case"crystals":for(let i=0;i<70;i++){const x=rnd(20,220),y=rnd(10,150),s=rnd(7,16),col=c[Math.floor(R()*c.length)];g+=poly([[x,y],[x+s,y+rnd(-4,4)],[x+s*rnd(.6,1.2),y+s],[x+rnd(-4,2),y+s*rnd(.7,1)]],col,'stroke="#0003"');}break;
    case"fine":for(let i=0;i<260;i++)g+=`<circle cx="${rnd(20,220)}" cy="${rnd(10,150)}" r="${rnd(.6,1.6)}" fill="${c[1+Math.floor(R()*2)]}"/>`;for(let i=0;i<9;i++){const x=rnd(40,200),y=rnd(30,130);g+=poly([[x,y],[x+5,y+1],[x+4,y+5],[x-1,y+4]],"#f4ece2");}break;
    case"holes":for(let i=0;i<200;i++)g+=`<circle cx="${rnd(20,220)}" cy="${rnd(10,150)}" r="${rnd(.5,1.4)}" fill="${c[2]}"/>`;for(let i=0;i<16;i++){const x=rnd(40,200),y=rnd(30,130),s=rnd(2.5,6);g+=`<circle cx="${x}" cy="${y}" r="${s}" fill="#0b0c0e"/><circle cx="${x-.8}" cy="${y-.8}" r="${s}" fill="none" stroke="#777b82" stroke-width=".8"/>`;}break;
    case"glass":[[60,60,50],[150,100,40],[130,50,26]].forEach(([x,y,s])=>{g+=`<path d="M${x-s} ${y}Q${x} ${y-s} ${x+s} ${y}" stroke="${c[2]}" stroke-width="3" fill="none"/><path d="M${x-s*.7} ${y+4}Q${x} ${y-s*.65} ${x+s*.7} ${y+4}" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>`;});g+=glint(84,48,8);break;
    case"fossils":for(let i=0;i<120;i++)g+=`<circle cx="${rnd(20,220)}" cy="${rnd(10,150)}" r="${rnd(.6,1.5)}" fill="${c[1]}"/>`;for(let i=0;i<7;i++){const x=rnd(50,190),y=rnd(40,125),s=rnd(9,15),a=rnd(-40,40);g+=`<g transform="rotate(${a} ${x} ${y})"><path d="M${x-s} ${y}A${s} ${s} 0 0 1 ${x+s} ${y}Z" fill="${c[2]}" stroke="#5f5a4f"/>${[-.6,-.2,.2,.6].map(f=>`<path d="M${x} ${y}L${x+f*s} ${y-s*Math.sqrt(1-f*f)}" stroke="#5f5a4f" stroke-width=".8"/>`).join("")}</g>`;}break;
    case"sand":for(let i=0;i<520;i++)g+=`<circle cx="${rnd(20,220)}" cy="${rnd(10,150)}" r="${rnd(.7,1.8)}" fill="${c[Math.floor(R()*3)]}"/>`;for(let y=30;y<150;y+=rnd(14,22))g+=`<path d="M20 ${y}Q120 ${y+rnd(-4,4)} 220 ${y}" stroke="#5c2614" stroke-opacity=".35" fill="none"/>`;break;
    case"layers":for(let y=12;y<150;y+=3.4)g+=`<path d="M20 ${y}L220 ${y+rnd(-1,1)}" stroke="${c[Math.floor(R()*3)]}" stroke-width="2.6"/>`;break;
    case"coal":for(let y=16;y<150;y+=rnd(8,14))g+=`<path d="M20 ${y}L220 ${y+rnd(-2,2)}" stroke="${c[1]}" stroke-width="${rnd(1,4)}"/>`;g+=`<path d="M60 80q30 -10 60 0q-30 8 -60 0z" fill="none" stroke="#55565c"/><path d="M90 74l0 12M76 77l4 6M104 77l-4 6" stroke="#55565c"/>`;break;
    case"sugar":for(let i=0;i<300;i++){const x=rnd(20,220),y=rnd(10,150),s=rnd(2,5);g+=poly([[x,y],[x+s,y+1],[x+s-1,y+s],[x,y+s-1]],c[Math.floor(R()*3)],'stroke="#0001"');}for(let i=0;i<14;i++)g+=glint(rnd(40,200),rnd(30,130),2.5);break;
    case"slate":for(let y=14;y<150;y+=9)g+=`<path d="M20 ${y}L220 ${y-12}" stroke="${c[1]}" stroke-width="1.5"/>`;g+=`<path d="M40 40L200 20" stroke="#8b95a3" stroke-opacity=".6" stroke-width="6"/>`;break;
    case"quartzite":for(let i=0;i<160;i++){const x=rnd(20,220),y=rnd(10,150),s=rnd(5,9);g+=`<circle cx="${x}" cy="${y}" r="${s}" fill="${c[Math.floor(R()*3)]}" fill-opacity=".7"/>`;}g+=glint(90,60,6)+glint(150,110,4);break;
    case"bands":for(let i=0;i<9;i++){const y=14+i*16;g+=`<path d="M10 ${y}C60 ${y-14} 110 ${y+16} 160 ${y}S230 ${y-10} 240 ${y}V${y+9}C200 ${y-2} 180 ${y+20} 160 ${y+9}S60 ${y-5} 10 ${y+9}Z" fill="${c[i%2]}"/>`;}break;
  }
  return`<svg class="${big?"rock big":"rock"}" viewBox="0 0 240 160" role="img" aria-label="${esc(r.n)}: ${esc(r.look)}"><defs><clipPath id="r${id}"><path d="${blob}"/></clipPath></defs><path d="${blob}" transform="translate(3 5)" fill="#0003"/><g clip-path="url(#r${id})"><rect width="240" height="160" fill="${c[0]}"/>${g}</g><path d="${blob}" fill="none" stroke="#0004" stroke-width="2"/></svg>`;
}
function mapSVG(){
  const pt=(lo,la)=>[((lo+103.1)*60).toFixed(1),((37.1-la)*75).toFixed(1)];
  const ok=[[-103,37],[-94.62,37],[-94.62,36.5],[-94.43,35.4],[-94.48,33.64],[-95.2,33.9],[-95.8,33.86],[-96.4,33.78],[-96.9,33.95],[-97.2,33.83],[-97.6,33.92],[-97.95,33.86],[-98.4,34.1],[-99,34.2],[-99.4,34.4],[-99.85,34.53],[-100,34.56],[-100,36.5],[-103,36.5]].map(p=>pt(p[0],p[1]).join(",")).join(" ");
  const pins=SITES.map((S,i)=>{const st=P.stars[S.id]||0;return`<g class="pin" data-s="${i}" tabindex="-1"><circle cx="${S.x}" cy="${S.y}" r="13" fill="${st?"#f2b632":"#fff"}" stroke="#4b2d7a" stroke-width="3"/><text x="${S.x}" y="${S.y+5}" text-anchor="middle" font-size="13">${S.e}</text></g>`;}).join("");
  return`<svg class="map" viewBox="0 0 530 268" role="img" aria-label="Map of Oklahoma with the five dig sites: Marble City, the Great Salt Plains, Picher, the Wichita Mountains and central Oklahoma">${rhFancy()?`<defs><clipPath id="rhOK"><polygon points="${ok}"/></clipPath><filter id="rhSh" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#2a103f" flood-opacity=".4"/></filter></defs><polygon points="${ok}" fill="#6e2f17" filter="url(#rhSh)"/><image href="${rhTerrain()}" width="530" height="268" clip-path="url(#rhOK)" preserveAspectRatio="none"/><polygon points="${ok}" fill="none" stroke="#5a2a14" stroke-width="2.5" stroke-linejoin="round"/>${pins.replace(/<circle /g,'<circle filter="url(#rhSh)" ')}`:`<polygon points="${ok}" fill="#c96f4a" stroke="#6e2f17" stroke-width="3"/><polygon points="${ok}" fill="url(#mapdots)" opacity=".35"/><defs><pattern id="mapdots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.2" fill="#fff"/></pattern></defs>${pins}`}</svg>`;
}

/* ---------- menu ---------- */
function menu(){
  cur=null;window.scrollTo(0,0);
  const next=SITES.findIndex(S=>!P.stars[S.id]);
  const chap=(i,S)=>`<button type="button" data-go="${i}" class="${i===next?"next":""}"><span class="e">${S.e}</span><b>${esc(S.t)}</b><small>${esc(S.where)}</small><small>${esc(S.blurb)}</small><span class="stars" aria-label="${P.stars[S.id]||0} of 3 stars">${ST(P.stars[S.id]||0)}</span></button>`;
  $("app").innerHTML=`<div class="card hero"><div><h2>Become an Oklahoma rock hound</h2><p>Real geologists name minerals with tests, not guesses. Use your field kit to check <b>luster</b>, <b>streak</b> and <b>hardness</b>, write what you see in your field notebook, then use the field key to name each mineral. Finish by sorting Oklahoma rocks into igneous, sedimentary and metamorphic.</p>
<p class="k">💎 Minerals found: <b>${nFound()} of ${MIDS.length}</b> · ⭐ Stars: <b>${totalStars()} of 18</b> · 📦 Mystery Box: <b>${P.box.n}</b> solved</p>
<div class="row"><button type="button" id="guide">📖 Field guide</button><button type="button" class="g" id="mohs">📏 Mohs hardness scale</button></div></div>${mapSVG()}</div>
<h2 class="sec">Dig sites</h2><div class="chaps">${SITES.map((S,i)=>chap(i,S)).join("")}
<button type="button" data-go="sort" class="${next<0&&!P.stars.s5?"next":""}"><span class="e">🗂️</span><b>Rock Sort Station</b><small>Mr. Walker's science room, Marble City</small><small>Sort 13 rocks from around Oklahoma into igneous, sedimentary and metamorphic, then see how the rock cycle connects them.</small><span class="stars" aria-label="${P.stars.s5||0} of 3 stars">${ST(P.stars.s5||0)}</span></button>
<button type="button" data-go="box"><span class="e">📦</span><b>Mystery Box</b><small>Any time, as many as you want</small><small>A random mystery mineral from all ${MIDS.length}. Test it and name it with the full field key.</small><span class="k">${P.box.n?P.box.c+" of "+P.box.n+" named on the first try":"Practice for tests"}</span></button></div>
<details class="card teach"><summary>For teachers</summary>
<p><b>5.PS1.3:</b> identify materials by their properties. Every specimen: luster, streak and hardness are recorded and graded, then the mineral is named with a field key. Extra tests (magnet, vinegar, water, heft, cleavage) separate look-alikes.</p>
<p><b>6.ESS2.1:</b> cycling of Earth's materials and the energy that drives it. Wichita Mountains questions (granite, magma, erosion), the granite "what minerals is it made of" challenge, and the Rock Sort Station (13 rocks plus 5 rock cycle questions).</p>
<p><b>7.ESS3.1:</b> uneven distribution of mineral resources from geologic processes. Great Salt Plains (evaporated seas), Tri-State Mines (hot fluids in limestone) and Rose Rock Country (barite in drilling mud).</p>
<p>Scores save to your results sheet when a student is signed in: right and wrong first tries by standard and a row for each finished site. Only the first try at each notebook entry, mineral name and question counts.</p>
<p>The specimens are made up. The minerals, their properties and the Oklahoma places are real. Hardness values are rounded, and the fingernail, penny, nail and streak plate use the usual classroom values (2.5, 3.5, 5.5 and 6.5).</p></details>`;
  $("app").querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const g=b.dataset.go;g==="sort"?startSort():g==="box"?startBox():startSite(+g);});
  $("app").querySelectorAll(".pin").forEach(p=>p.onclick=()=>startSite(+p.dataset.s));
  $("guide").onclick=fieldGuide;$("mohs").onclick=mohs;
  say("Rock Hound. Pick a dig site.");
}

/* ---------- reference dialogs ---------- */
function dlg(title,html){
  const d=$("dlg");d.innerHTML=`<div class="dh"><h2>${title}</h2><button type="button" class="g" id="dx">Close</button></div><div class="db">${html}</div>`;
  $("dx").onclick=()=>d.close();if(d.showModal)d.showModal();else d.setAttribute("open","");
}
function mohs(){
  const rows=[[1,"Talc"],[2,"Gypsum"],[2.5,"💅 Fingernail"],[3,"Calcite"],[3.5,"🪙 Copper penny"],[4,"Fluorite"],[5,"Apatite"],[5.5,"🔩 Steel nail, glass"],[6,"Feldspar"],[6.5,"⬜ Streak plate"],[7,"Quartz"],[8,"Topaz"],[9,"Corundum (ruby)"],[10,"Diamond"]];
  dlg("📏 Mohs hardness scale",`<p>A harder thing scratches a softer thing. Your tools sit between the minerals on the scale.</p><table class="t"><tr><th>Hardness</th><th>Mineral or tool</th></tr>${rows.map(([h,n])=>`<tr class="${/[💅🪙🔩⬜]/u.test(n)?"tool":""}"><td>${h}</td><td>${n}</td></tr>`).join("")}</table>
<p class="k">If a tool scratches your mineral, the mineral is softer than the tool. If the mineral scratches the streak plate and leaves no powder, it is harder than 6.5.</p>`);
}
function propLine(k){const m=M[k],x=[];if(m.heavy)x.push("heavy for its size");if(m.mag)x.push("magnetic");if(m.fizz)x.push("fizzes in vinegar");if(m.dis)x.push("dissolves in water");x.push("breaks: "+BR[m.br].n.toLowerCase());if(m.feel)x.push(m.feel.replace(/\.$/,"").toLowerCase());return x.join(" · ");}
function fieldGuide(){
  const where=k=>{const S=SITES.find(S=>S.sp.includes(k));return S?S.t:"the Mystery Box";};
  dlg("📖 Field guide",`<p>${nFound()} of ${MIDS.length} minerals found.</p><div class="book">${MIDS.map(k=>{const m=M[k];return P.found[k]?`<div class="bk">${specSVG(k,"ico",m.n)}<div><b>${esc(m.n)}</b> <span class="k">${m.f}</span><small>${LU[m.lu].n} · streak ${SK[skKey(m.sk)].n.toLowerCase()} · hardness ${m.h}</small><small>${esc(propLine(k))}</small><small><b>Oklahoma:</b> ${esc(m.ok)}</small><small><b>Uses:</b> ${esc(m.use)}</small></div></div>`:`<div class="bk lock"><div class="qm" aria-hidden="true">?</div><div><b>Not found yet</b><small>Find it at ${esc(where(k))}.</small></div></div>`;}).join("")}</div>`);
}

/* ---------- dig sites ---------- */
function startSite(si){
  const S=SITES[si];
  cur={si,S,n:0,first:{},sc:{},spec:null};
  window.scrollTo(0,0);
  $("app").innerHTML=`<div class="card stage intro"><h2>${S.e} ${esc(S.t)}</h2><p class="k">${esc(S.where)}</p><p>${esc(S.blurb)}</p>
<p>You have <b>3 specimens</b> to name here. For each one, run tests, record <b>luster</b>, <b>streak</b> and <b>hardness</b> in your notebook, then pick it from the field key. Extra tests help when two minerals look alike.</p>
<p class="k">Stars: ⭐ every mineral named on the first try · ⭐ notebook right on the first try (one slip is OK) · ⭐ site questions right on the first try (one slip is OK). Take your time. Only careful work counts.</p>
<div class="row"><button type="button" class="g" id="back">← Map</button><button type="button" id="go">Start digging →</button></div></div>`;
  $("back").onclick=menu;$("go").onclick=()=>newSpec(S.sp[0]);$("go").focus();
  say(S.t+". "+S.blurb);
}
function newSpec(k){cur.spec={k,done:{},rec:{},msg:null,last:null,tries:0};render();}
function startBox(){
  const last=cur&&cur.box&&cur.spec?cur.spec.k:null;
  const pool=MIDS.filter(k=>k!==last);
  cur={box:1,first:{},sc:{},spec:null,S:{t:"Mystery Box",e:"📦",key:MIDS}};
  newSpec(pool[Math.floor(Math.random()*pool.length)]);
}
const keyList=()=>cur.box?MIDS:cur.S.key;

/* what the hardness tests show so far */
function hardInfo(sp){
  const m=M[sp.k];let lo=0,hi=10;const lo_=[],hi_=[];
  TOOLS.forEach(T=>{if(!sp.done[T.k])return;if(m.h<T.h){hi=Math.min(hi,T.h);hi_.push(T);}else{lo=Math.max(lo,T.h);lo_.push(T);}});
  if(sp.done.streak){if(m.h>PLATE_H)lo=Math.max(lo,PLATE_H);else hi=Math.min(hi,PLATE_H);}
  const fits=HR.filter(r=>r.lo>=lo&&r.hi<=hi);
  return{lo,hi,known:fits.length===1};
}
function resultText(t,k){
  const m=M[k];
  switch(t){
    case"lens":return`Through the lens, the surface ${LU[m.lu].d}.`;
    case"streak":return`The streak plate shows ${SK[m.sk].w}.`+(m.sk!=="none"?" The mineral did not scratch the plate.":"");
    case"nail":case"penny":case"steel":{const T=TOOLS.find(x=>x.k===t);return m.h<T.h?`The ${T.n.toLowerCase()} left a scratch line on the specimen.`:`The ${T.n.toLowerCase()} slid across it. No scratch.`;}
    case"magnet":return m.mag?"The magnet snaps right onto it!":"Nothing happens. The magnet doesn't pull on it.";
    case"acid":return m.fizz?"Tiny bubbles fizz up where the vinegar touched it.":"The vinegar just sits there. No bubbles.";
    case"water":return m.dis?"After a minute the corner is rounded and smaller. It is dissolving.":"The water drop beads up. Nothing changes.";
    case"heft":return m.heavy?"It feels much heavier than a same-size piece of quartz.":"It feels about as heavy as a same-size piece of quartz, or lighter.";
    case"break":return`It ${BR[m.br].d}.`+(m.feel?" "+m.feel:"");
  }
}
const shortRes=(t,k)=>{const m=M[k];return{magnet:m.mag?"magnetic":"not magnetic",acid:m.fizz?"fizzes":"no fizz",water:m.dis?"dissolves":"doesn't dissolve",heft:m.heavy?"heavy for its size":"not heavy",break:BR[m.br].n.toLowerCase()+(m.feel?"; "+m.feel.replace(/\.$/,"").toLowerCase():"")}[t];};
function coach(sp){
  const r=sp.rec,d=sp.done,sc=TOOLS.some(T=>d[T.k]);
  if(!d.lens)return"Start with the 🔍 hand lens to look at the luster.";
  if(!r.lu)return"Record the luster in your notebook below. The luster guide on the side explains each kind.";
  if(!d.streak)return"Next, rub it on the ⬜ streak plate.";
  if(!r.sk)return"Record the streak color. Look at the powder, not the outside of the mineral.";
  if(!sc)return"Now test hardness. Start with the 💅 fingernail, then the 🪙 penny and 🔩 steel nail.";
  if(!r.hr)return hardInfo(sp).known?"Your scratch tests pin the hardness down. Record the range. (The streak plate counts: if the mineral scratched it, it is harder than 6.5.)":"Keep scratching. Try the next harder tool until you can tell which range it is in.";
  return"Now open the field key and compare. If two minerals still fit your notes, run another test like vinegar, water, the magnet or break it.";
}
function render(){
  const sp=cur.spec,m=M[sp.k],S=cur.S,r=sp.rec,d=sp.done,act=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.t||document.activeElement.id:null;
  const hud=cur.box?`<span class="pill">📦 Mystery Box</span><span class="pill">✅ ${P.box.c} of ${P.box.n} named first try</span>`:`<span class="pill">${S.e} ${esc(S.t)}</span><span class="pill">🧪 Specimen ${cur.n+1} of 3</span>`;
  const sc=TOOLS.some(T=>d[T.k]);
  const recRow=(key,label,avail,needed,opts,val)=>{
    if(r[key])return`<tr><th scope="row">${label}</th><td class="okv">✔ ${esc(val)}</td></tr>`;
    if(!avail)return`<tr><th scope="row">${label}</th><td class="k">${needed}</td></tr>`;
    return`<tr><th scope="row">${label}</th><td><div class="rec" role="group" aria-label="Record ${label.toLowerCase()}">${opts.map(([v,n,t])=>`<button type="button" data-r="${key}" data-v="${v}"${t?` title="${esc(t)}"`:""}>${esc(n)}</button>`).join("")}</div></td></tr>`;};
  const extra=TESTS.slice(5).filter(t=>d[t.k]).map(t=>`<li>${t.i} ${esc(t.n)}: ${esc(shortRes(t.k,sp.k))}</li>`).join("");
  const ready=r.lu&&r.sk&&r.hr;
  $("app").innerHTML=`<div class="wrap"><div class="card stage"><div class="hud">${hud}</div>
${S.train||cur.box&&!P.stars.s0?`<div class="coach" id="coach"><b>Coach:</b> ${esc(coach(sp))}</div>`:""}
<div class="labgrid"><figure class="specbox">${specSVG(sp.k,"spec","The mystery specimen: "+m.cw)}<figcaption><b>Mystery specimen</b><br><span class="k">Color: ${esc(m.cw)}</span></figcaption></figure>
<div class="benchbox" aria-live="polite">${sp.last?(sp.last==="lens"?lensSVG(sp.k):benchSVG(sp.last,sp.k))+`<p><b>${TESTS.find(t=>t.k===sp.last).i} ${TESTS.find(t=>t.k===sp.last).n}:</b> ${esc(resultText(sp.last,sp.k))}</p>`:`<div class="empty"><p>Pick a test from your field kit.</p></div>`}</div></div>
<h3>🧰 Field kit</h3><div class="kit">${TESTS.map(t=>`<button type="button" data-t="${t.k}" aria-pressed="${sp.last===t.k}" title="${esc(t.what)}"><span class="ti">${t.i}</span>${esc(t.n)}${d[t.k]?' <span class="dn" aria-label="done">✓</span>':""}</button>`).join("")}</div>
<h3>📓 Field notebook</h3><table class="nb"><tbody><tr><th scope="row">Color</th><td>${esc(m.cw)} <span class="k">(a weak clue)</span></td></tr>
${recRow("lu","Luster",d.lens,"Use the 🔍 hand lens first.",Object.keys(LU).map(k=>[k,LU[k].n]),r.lu&&LU[m.lu].n)}
${recRow("sk","Streak",d.streak,"Use the ⬜ streak plate first.",SK_OPTS.map(k=>[k,SK[k].n]),r.sk&&SK[skKey(m.sk)].n)}
${recRow("hr","Hardness",sc,"Use a scratch tool first.",HR.map(h=>[h.k,h.n,h.d]),r.hr&&HR.find(h=>h.k===hrOf(m.h)).n)}
<tr><th scope="row">Other tests</th><td>${extra?`<ul class="ex">${extra}</ul>`:'<span class="k">None yet (optional)</span>'}</td></tr></tbody></table>
<div id="fb">${sp.msg?`<div class="fb ${sp.msg.ok?"ok":"no"}">${sp.msg.h}</div>`:""}</div>
<div class="row end"><button type="button" id="name" ${ready?"":"disabled"}>🗝️ Name this mineral</button></div>
${ready?"":'<p class="k end">Record luster, streak and hardness to open the field key.</p>'}</div>
<aside class="card side">${sideHTML()}</aside></div>`;
  $("app").querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>runTest(b.dataset.t));
  $("app").querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>record(b.dataset.r,b.dataset.v));
  $("name").onclick=openKey;wireSide();
  if(act){const el=$("app").querySelector(`[data-t="${act}"]`)||$(act);if(el)el.focus();}
}
function sideHTML(){
  return`<h3>✨ Luster guide</h3><ul>${Object.keys(LU).map(k=>`<li><b>${LU[k].n}:</b> ${esc(LU[k].d)}</li>`).join("")}</ul>
<h3>📏 Hardness tools</h3><ul><li>💅 Fingernail: 2.5</li><li>🪙 Copper penny: 3.5</li><li>🔩 Steel nail: 5.5</li><li>⬜ Streak plate: 6.5 (a harder mineral scratches it and leaves no powder)</li></ul>
<p class="k">A tool scratches anything softer than itself.</p>
<div class="row"><button type="button" class="g" id="mohs2">Mohs scale</button><button type="button" class="g" id="quit">← ${cur.box?"Map":"Leave site"}</button></div>`;
}
function wireSide(){$("mohs2").onclick=mohs;$("quit").onclick=()=>{if(!cur.box&&!confirm("Leave this dig site? Your progress here will be lost."))return;if(cur.box&&P.box.n)GS.run("Mystery Box: "+P.box.n+" solved");menu();};}
function runTest(t){
  const sp=cur.spec;sp.done[t]=1;sp.last=t;sp.msg=null;render();
  const T=TESTS.find(x=>x.k===t);say(T.n+": "+resultText(t,sp.k));
}
function record(key,v){
  const sp=cur.spec,m=M[sp.k];let ok,hint;
  if(key==="lu"){ok=v===m.lu;hint=ok?`Yes: it ${LU[m.lu].d}, so its luster is ${LU[m.lu].n.toLowerCase()}.`:`Not quite. Look at the hand lens view again and compare it with the luster guide: ${LU[v].n.toLowerCase()} ${LU[v].d}.`;}
  else if(key==="sk"){ok=v===skKey(m.sk);hint=ok?(m.sk==="none"?"Yes. A mineral harder than the plate leaves no powder, so its streak counts as white or colorless.":`Yes: the powder is ${SK[m.sk].n.toLowerCase()}.`)+(["hematite","pyrite","sphalerite"].includes(sp.k)?" Notice the powder is a different color from the mineral itself. That's why streak is a better clue than color.":""):`Not quite. Look at the powder line on the plate, not the outside of the mineral. The plate shows ${SK[m.sk].w}.`;}
  else{const right=hrOf(m.h),hi=hardInfo(sp);ok=v===right;
    const lo=hi.lo?`at least ${hi.lo}`:"",up=hi.hi<10?`softer than ${hi.hi}`:"";
    if(ok)hint=`Yes: its hardness is ${HR.find(h=>h.k===right).n.toLowerCase()}.`;
    else if(!hi.known)hint=`Not quite, and your tests don't pin it down yet. So far you know it is ${[lo,up].filter(Boolean).join(" and ")||"somewhere on the scale"}. Run another scratch test (or the streak plate) to narrow it down.`;
    else hint=`Not quite. Your tests show it is ${[lo,up].filter(Boolean).join(" and ")}.`;}
  grade("rec-"+key+"-"+sp.k+"-"+(cur.n||0),ok,"5.PS1.3","rec");
  if(ok)sp.rec[key]=v;
  sp.msg={ok,h:(ok?'<b class="okt">Recorded.</b> ':'<b class="not">Check again.</b> ')+esc(hint)};
  render();say(hint);
  if(!ok){const el=$("fb");if(el)el.scrollIntoView({block:"nearest",behavior:RM?"auto":"smooth"});}
}

/* why a picked mineral doesn't match the specimen */
function diff(c,sp){
  const a=M[c],m=M[sp.k],d=sp.done;
  if(d.lens&&a.lu!==m.lu)return`${a.n} has a ${LU[a.lu].n.toLowerCase()} luster, but your specimen is ${LU[m.lu].n.toLowerCase()}.`;
  if(d.streak&&skKey(a.sk)!==skKey(m.sk))return`${a.n}'s streak is ${SK[skKey(a.sk)].n.toLowerCase()}, but your specimen's streak is ${SK[skKey(m.sk)].n.toLowerCase()}.`;
  for(const T of TOOLS)if(d[T.k]&&(a.h<T.h)!==(m.h<T.h))return`A ${T.n.toLowerCase()} ${a.h<T.h?"scratches":"can't scratch"} ${a.n} (hardness ${a.h}), but it ${m.h<T.h?"scratched":"didn't scratch"} your specimen.`;
  if(d.streak&&(a.h>PLATE_H)!==(m.h>PLATE_H))return`${a.n} ${a.h>PLATE_H?"scratches":"doesn't scratch"} the streak plate, but your specimen ${m.h>PLATE_H?"did":"didn't"}.`;
  /* [property, it does, it doesn't, yours did, yours didn't] */
  const ex={magnet:["mag","is magnetic","isn't magnetic","was","wasn't"],acid:["fizz","fizzes in vinegar","doesn't fizz in vinegar","did","didn't"],water:["dis","dissolves in water","doesn't dissolve in water","did","didn't"],heft:["heavy","is heavy for its size","isn't heavy for its size","was","wasn't"]};
  for(const t in ex){const[p,y,n,yd,nd]=ex[t];if(d[t]&&!!a[p]!==!!m[p])return`${a.n} ${a[p]?y:n}, but your specimen ${m[p]?yd:nd}.`;}
  if(d.break&&a.br!==m.br)return`${a.n} ${BR[a.br].d}, but your specimen didn't.`;
  /* nothing tested tells them apart yet */
  const need=TESTS.find(t=>!d[t.k]&&(t.k==="magnet"&&!!a.mag!==!!m.mag||t.k==="acid"&&!!a.fizz!==!!m.fizz||t.k==="water"&&!!a.dis!==!!m.dis||t.k==="heft"&&!!a.heavy!==!!m.heavy||t.k==="break"&&a.br!==m.br||t.k==="lens"&&a.lu!==m.lu||t.k==="streak"&&skKey(a.sk)!==skKey(m.sk)));
  return`Your tests so far fit ${a.n}, but they fit another mineral too. ${need?`Try the ${need.i} ${need.n.toLowerCase()}: it would tell them apart.`:"Run another test."}`;
}
function openKey(){
  const sp=cur.spec,keys=keyList();
  sp.msg=null;window.scrollTo(0,0);
  const card=k=>{const m=M[k];return`<div class="kc"><div class="kh">${specSVG(k,"ico","Picture of "+m.n)}<div><b>${esc(m.n)}</b> <span class="k">${m.f}</span></div></div>
<dl><dt>Luster</dt><dd>${LU[m.lu].n}</dd><dt>Streak</dt><dd>${SK[skKey(m.sk)].n}</dd><dt>Hardness</dt><dd>${m.h}</dd><dt>Other</dt><dd>${esc(propLine(k))}</dd></dl>
<button type="button" data-pick="${k}">It's ${esc(m.n)}</button></div>`;};
  const notes=`${LU[M[sp.k].lu].n} · streak ${SK[skKey(M[sp.k].sk)].n.toLowerCase()} · hardness ${HR.find(h=>h.k===hrOf(M[sp.k].h)).n.toLowerCase()}`+TESTS.slice(5).filter(t=>sp.done[t.k]).map(t=>" · "+shortRes(t.k,sp.k)).join("");
  $("app").innerHTML=`<div class="card stage"><div class="hud"><span class="pill">${cur.S.e} ${esc(cur.S.t)}</span><span class="pill">🗝️ Field key</span></div>
<div class="keytop">${specSVG(sp.k,"ico","Your specimen")}<div><h2>Which mineral is it?</h2><p class="k"><b>Your notes:</b> ${esc(notes)}</p></div></div>
<div id="kfb"></div><div class="keys">${keys.map(card).join("")}</div>
<div class="row end"><button type="button" class="g" id="kb">← Back to the bench (run more tests)</button></div></div>`;
  $("kb").onclick=()=>render();
  $("app").querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>pick(b.dataset.pick,b));
  $("app").querySelector("[data-pick]").focus();say("Field key. Compare your notes with each mineral.");
}
function pick(k,b){
  const sp=cur.spec,ok=k===sp.k;
  grade("id-"+sp.k+"-"+(cur.n||0),ok,"5.PS1.3","id");
  if(cur.box&&sp.tries===0){P.box.n++;if(ok)P.box.c++;saveP();}
  sp.tries++;
  if(!ok){b.disabled=true;b.textContent="Not this one";const h=diff(k,sp);$("kfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> ${esc(h)}</div>`;say("Not quite. "+h);$("kfb").scrollIntoView({block:"nearest"});return;}
  found(sp.k);
}
function found(k){
  const m=M[k],first=!P.found[k];P.found[k]=1;saveP();window.scrollTo(0,0);
  const firstTry=cur.spec.tries===1;
  $("app").innerHTML=`<div class="card stage found"><div class="hud"><span class="pill">${cur.S.e} ${esc(cur.S.t)}</span>${first?'<span class="pill gold">💎 New for your field guide!</span>':""}</div>
<div class="fgrid">${specSVG(k,"spec",m.n)}<div><h2>It's ${esc(m.n)}! <span class="k">${m.f}</span></h2>${firstTry?'<p class="okt"><b>Named on the first try.</b></p>':""}
<p><b>${LU[m.lu].n}</b> luster · streak <b>${SK[skKey(m.sk)].n.toLowerCase()}</b> · hardness <b>${m.h}</b></p><p class="k">${esc(propLine(k))}</p>
<p>📍 <b>Oklahoma:</b> ${esc(m.ok)}</p><p>🛠️ <b>Uses:</b> ${esc(m.use)}</p><p>💡 ${esc(m.fun)}</p></div></div>
<div class="row end">${cur.box?'<button type="button" class="g" id="mm">← Map</button><button type="button" id="nx">Next mystery →</button>':'<button type="button" id="nx">Next →</button>'}</div></div>`;
  say("It's "+m.n+". "+m.fun);
  $("nx").focus();
  if(cur.box){$("mm").onclick=()=>{GS.run("Mystery Box: "+P.box.n+" solved");menu();};$("nx").onclick=()=>{if(P.box.n%5===0)GS.run("Mystery Box: "+P.box.n+" solved");startBox();};return;}
  $("nx").onclick=()=>{cur.n++;if(cur.n<3)newSpec(cur.S.sp[cur.n]);else if(cur.S.granite)granite(0);else siteQ(0);};
}

/* granite challenge (Wichita Mountains) */
function graniteSVG(hl){
  const R=rng("granite-big");let g="";const cols=["#d99482","#e3a593","#9aa3ab","#b9c0c7","#2b2b2b","#efe6dc"];
  for(let i=0;i<120;i++){const x=R()*320,y=R()*170,s=10+R()*18;g+=poly([[x,y],[x+s,y+R()*8-4],[x+s*(.7+R()*.4),y+s],[x+R()*6-4,y+s*(.8+R()*.2)]],cols[Math.floor(R()*cols.length)],'stroke="#0003"');}
  const spot=(L,x,y,fill,shape)=>`<g>${shape}<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${hl===L?"#f2b632":"#4b2d7a"}" stroke-width="${hl===L?5:3}"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="17" font-weight="700" font-family="Fredoka,Lexend,sans-serif" fill="#4b2d7a">${L}</text></g>`;
  return`<svg class="granite" viewBox="0 0 320 170" role="img" aria-label="Close-up of Wichita Mountains granite with three spots labeled A, B and C"><rect width="320" height="170" fill="#c98a78"/>${g}
${spot("A",70,60,"",poly([[40,30],[105,26],[112,92],[46,98]],"#de9886",'stroke="#8a4c3c" stroke-width="2"'))}
${spot("B",170,110,"",`<path d="M140 80Q170 66 204 84Q212 116 190 140Q156 146 140 124Z" fill="#a7afb7" stroke="#5f6870" stroke-width="2"/>`+glint(186,96,5))}
${spot("C",262,58,"",[0,1,2,3].map(i=>poly([[238+i*2,30+i*7],[284-i*2,26+i*7],[288-i*2,34+i*7],[242+i*2,38+i*7]],i%2?"#3a3631":"#c8c0ae",'stroke="#1e1c19"')).join(""))}</svg>`;
}
function granite(i){
  const G=GRANITE[i],opts=shuffle(["feldspar","quartz","mica","magnetite"]);window.scrollTo(0,0);
  $("app").innerHTML=`<div class="card stage"><div class="hud"><span class="pill">⛰️ Wichita Mountains</span><span class="pill">🪨 Read the granite: ${i+1} of 3</span></div>
<h2>Granite is made of minerals</h2><p>Rocks are made of minerals. This is a close-up of the pink granite of the Wichita Mountains. You just tested the minerals in it.</p>
${graniteSVG(G.spot)}<p><b>Spot ${G.spot} has ${esc(G.d)}. Which mineral is it?</b></p><div class="opts" id="opts">${opts.map(k=>`<button type="button" data-o="${k}">${esc(M[k].n)}</button>`).join("")}</div><div id="qfb"></div></div>`;
  $("opts").onclick=e=>{const b=e.target.closest("[data-o]");if(!b||b.disabled)return;const ok=b.dataset.o===G.a;grade("gr"+i,ok,"5.PS1.3","q");
    if(!ok){b.disabled=true;b.classList.add("no");$("qfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> Think about the luster and break shape you saw at the bench.</div>`;say("Not quite.");return;}
    b.classList.add("ok");$("opts").querySelectorAll("button").forEach(x=>x.disabled=true);
    $("qfb").innerHTML=`<div class="fb ok"><b class="okt">Yes!</b> ${esc(M[G.a].n)}: ${esc(G.d)}.</div><div class="row end"><button type="button" id="nq">Next →</button></div>`;
    say("Yes. "+M[G.a].n);$("nq").onclick=()=>i<2?granite(i+1):siteQ(0);$("nq").focus();};
  $("opts").querySelector("button").focus();
}
/* a multiple-choice question; retry until right */
function qUI(q,tag,head,onDone){
  const order=shuffle(q.o.map((_,i)=>i));window.scrollTo(0,0);
  $("app").innerHTML=`<div class="card stage">${head}<p><b>${esc(q.q)}</b></p><div class="opts" id="opts">${order.map(i=>`<button type="button" data-o="${i}">${esc(q.o[i])}</button>`).join("")}</div><div id="qfb"></div></div>`;
  $("opts").onclick=e=>{const b=e.target.closest("[data-o]");if(!b||b.disabled)return;const ok=+b.dataset.o===q.a;grade(tag,ok,q.std,"q");
    if(!ok){b.disabled=true;b.classList.add("no");$("qfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> Think about what you saw at this site and try another answer.</div>`;say("Not quite. Try another answer.");return;}
    b.classList.add("ok");$("opts").querySelectorAll("button").forEach(x=>x.disabled=true);
    $("qfb").innerHTML=`<div class="fb ok"><b class="okt">Yes!</b> ${esc(q.why)}</div><div class="row end"><button type="button" id="nq">Next →</button></div>`;
    say("Correct. "+q.why);$("nq").onclick=onDone;$("nq").focus();};
  $("opts").querySelector("button").focus();
}
function siteQ(i){
  const S=cur.S;if(i>=S.q.length)return siteDone();
  qUI(S.q[i],"q"+i,`<div class="hud"><span class="pill">${S.e} ${esc(S.t)}</span><span class="pill">❓ Question ${i+1} of ${S.q.length}</span></div>`,()=>siteQ(i+1));
}
const okish=b=>!b||b[1]-b[0]<=1;
function siteDone(){
  const S=cur.S,sc=cur.sc,id=sc.id||[0,0];
  const st=[id[0]===id[1],okish(sc.rec),okish(sc.q)];const n=st.filter(Boolean).length;
  P.stars[S.id]=Math.max(P.stars[S.id]||0,n);saveP();
  GS.run(`${S.t}: ${n} star${n===1?"":"s"}`);
  const lab=["Every mineral named on the first try","Notebook right on the first try","Site questions right on the first try"];
  window.scrollTo(0,0);
  $("app").innerHTML=`<div class="card stage"><h2>${S.e} ${esc(S.t)} done!</h2><p class="big stars" aria-label="${n} of 3 stars">${ST(n)}</p>
<ul class="starlist">${st.map((ok,i)=>`<li>${ok?"⭐":"☆"} ${lab[i]}${ok?"":" (try again for this star)"}</li>`).join("")}</ul>
<p class="k">Minerals named first try: ${id[0]} of ${id[1]} · notebook entries first try: ${(sc.rec||[0,0])[0]} of ${(sc.rec||[0,0])[1]} · questions first try: ${(sc.q||[0,0])[0]} of ${(sc.q||[0,0])[1]}</p>
<div class="row end"><button type="button" class="g" id="again">Play again</button><button type="button" id="mp">Back to the map →</button></div></div>`;
  $("again").onclick=()=>startSite(cur.si);$("mp").onclick=menu;$("mp").focus();say(S.t+" done. "+n+" stars.");
}

/* ---------- Rock Sort Station ---------- */
function startSort(){
  cur={sort:1,S:{t:"Rock Sort Station",e:"🗂️",id:"s5"},order:shuffle(ROCKS.map(r=>r.k)),i:0,first:{},sc:{},placed:{I:[],S:[],M:[]}};
  window.scrollTo(0,0);
  $("app").innerHTML=`<div class="card stage intro"><h2>🗂️ Rock Sort Station</h2><p class="k">Mr. Walker's science room, Marble City</p>
<p>Minerals build rocks. Geologists sort rocks by <b>how they formed</b>:</p><ul>${Object.values(RT).map(t=>`<li><b>${t.e} ${t.n}:</b> ${esc(t.d)}</li>`).join("")}</ul>
<p>You'll sort 13 rocks from around Oklahoma, then answer 5 questions about the rock cycle.</p><p class="k">Stars: ⭐ finish · ⭐ two slips or fewer while sorting · ⭐ rock cycle questions right on the first try (one slip is OK).</p>
<div class="row"><button type="button" class="g" id="back">← Map</button><button type="button" id="go">Start sorting →</button></div></div>`;
  $("back").onclick=menu;$("go").onclick=sortStep;$("go").focus();
}
const CLUE={I:"Look for crystals that grew from melted rock (big crystals mean slow cooling, tiny ones or glass mean fast cooling) and gas holes.",S:"Look for layers, sand grains, shells, plant bits or crystals left by evaporating water.",M:"Look for flat sheets, stripes of lined-up crystals, or a rock that was clearly changed from another rock."};
function bins(){return`<div class="bins">${Object.keys(RT).map(t=>`<div class="bin"><b>${RT[t].e} ${RT[t].n}</b><div>${cur.placed[t].map(k=>`<span class="chip">${esc(ROCKS.find(r=>r.k===k).n)}</span>`).join("")||'<span class="k">none yet</span>'}</div></div>`).join("")}</div>`;}
function sortStep(){
  if(cur.i>=cur.order.length)return sortQ(0);
  const r=ROCKS.find(x=>x.k===cur.order[cur.i]);window.scrollTo(0,0);
  $("app").innerHTML=`<div class="card stage"><div class="hud"><span class="pill">🗂️ Rock Sort Station</span><span class="pill">🪨 Rock ${cur.i+1} of ${cur.order.length}</span></div>
<div class="fgrid">${rockSVG(r,1)}<div><h2>${esc(r.n)}</h2><p class="k">📍 Found in Oklahoma: ${esc(r.ok)}</p><p>🔍 <b>Look closer:</b> ${esc(r.look)}</p></div></div>
<p><b>How did this rock form?</b></p><div class="types" id="opts">${Object.keys(RT).map(t=>`<button type="button" data-o="${t}"><span class="e">${RT[t].e}</span><b>${RT[t].n}</b><small>${esc(RT[t].d)}</small></button>`).join("")}</div><div id="qfb"></div>${bins()}</div>`;
  $("opts").onclick=e=>{const b=e.target.closest("[data-o]");if(!b||b.disabled)return;const ok=b.dataset.o===r.t;grade("rock-"+r.k,ok,"6.ESS2.1","sort");
    if(!ok){b.disabled=true;b.classList.add("no");$("qfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> ${esc(CLUE[r.t])}</div>`;say("Not quite. "+CLUE[r.t]);return;}
    b.classList.add("ok");$("opts").querySelectorAll("button").forEach(x=>x.disabled=true);cur.placed[r.t].push(r.k);
    $("qfb").innerHTML=`<div class="fb ok"><b class="okt">Yes, ${RT[r.t].n.toLowerCase()}!</b> ${esc(r.why)}</div><div class="row end"><button type="button" id="nq">Next →</button></div>`;
    say(RT[r.t].n+". "+r.why);$("nq").onclick=()=>{cur.i++;sortStep();};$("nq").focus();};
  $("opts").querySelector("button").focus();
}
function sortQ(i){
  if(i>=SORTQ.length)return sortDone();
  qUI(SORTQ[i],"sq"+i,`<div class="hud"><span class="pill">🗂️ Rock Sort Station</span><span class="pill">♻️ Rock cycle question ${i+1} of ${SORTQ.length}</span></div>`,()=>sortQ(i+1));
}
function sortDone(){
  const s=cur.sc.sort||[0,0],q=cur.sc.q||[0,0],st=[true,s[1]-s[0]<=2,okish(q)],n=st.filter(Boolean).length;
  P.stars.s5=Math.max(P.stars.s5||0,n);saveP();GS.run(`Rock Sort Station: ${n} star${n===1?"":"s"}`);window.scrollTo(0,0);
  const lab=["Sorted all 13 rocks","Two slips or fewer while sorting","Rock cycle questions right on the first try"];
  $("app").innerHTML=`<div class="card stage"><h2>🗂️ Rock Sort Station done!</h2><p class="big stars" aria-label="${n} of 3 stars">${ST(n)}</p>
<ul class="starlist">${st.map((ok,i)=>`<li>${ok?"⭐":"☆"} ${lab[i]}</li>`).join("")}</ul><p class="k">Rocks sorted first try: ${s[0]} of ${s[1]} · questions first try: ${q[0]} of ${q[1]}</p>${bins()}
<div class="row end"><button type="button" class="g" id="again">Play again</button><button type="button" id="mp">Back to the map →</button></div></div>`;
  $("again").onclick=startSort;$("mp").onclick=menu;$("mp").focus();
}

menu();

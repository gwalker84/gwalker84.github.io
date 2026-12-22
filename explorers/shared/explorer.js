/* Standard Explorers engine. Each page sets window.EX = {...} and loads this file. */
(function(){
const X=window.EX,$=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add(X.dom);
document.title=X.title+" · "+X.code;
const app=document.getElementById("app");
const nav=[["top","Explore"]];
let html="";
/* ---------- hero ---------- */
const H=X.hero;
html+=`<header class="band top" id="top"><div class="wrap">
<div class="crumb"><a href="../">← Standard Explorers</a>${X.math?`<a href="../../#g${X.grade}">Math Lab</a><a href="../../test-center/">Math Test Center</a>`:X.ss?`<a href="../../#g${X.grade}">Social Studies Lab</a><a href="../../test-center/">Test Center</a>`:`<a href="../../virtual-labs/#g${X.grade}">Virtual Labs</a>`}<span class="std">${esc(X.code)}</span></div>
<h1>${esc(X.title)}</h1><p class="lede">${X.lede}</p>
${H.modes?`<div class="seg" id="hMode">${H.modes.map(([k,l],i)=>`<button data-m="${k}" aria-pressed="${i===0}">${esc(l)}</button>`).join("")}</div>`:""}
<div class="ex"><div><div class="frame" id="hSvg"></div><p class="tip">${H.tip||"Click any part of the picture, or use the buttons below."}</p><div class="chips" id="hChips"></div></div>
<div class="info" id="hInfo" aria-live="polite"></div></div></div></header>`;
/* ---------- sims ---------- */
(X.sims||[]).forEach((S,n)=>{const id="sim"+n;nav.push([id,S.nav||S.t]);
html+=`<section class="band ${n%2?"":"alt"}" id="${id}"><div class="wrap"><h2>${esc(S.t)}</h2><p class="sub">${S.sub}</p>
<div class="ex" style="margin-top:18px"><div class="frame" id="${id}Svg"></div><div>
${(S.btns||[]).length?`<div class="sim-btns" id="${id}Btns">${S.btns.map(([k,l],i)=>`<button data-b="${k}" aria-pressed="${i===0}">${esc(l)}</button>`).join("")}</div>`:""}
${(S.ctl||[]).map(c=>`<label class="rng">${esc(c.l)} <span id="${id}_${c.k}v"></span><input type="range" id="${id}_${c.k}" min="${c.min}" max="${c.max}" step="${c.step||1}" value="${c.v}"></label>`).join("")}
<div class="read" id="${id}Read"></div><div class="big" id="${id}Big"></div></div></div></div></section>`;});
const alt=i=>i%2?"alt":"";let si=(X.sims||[]).length;
/* ---------- sort ---------- */
if(X.sort){nav.push(["sort",X.sort.nav||"Sort it"]);html+=`<section class="band ${alt(si++)}" id="sort"><div class="wrap"><h2>${esc(X.sort.t)}</h2><p class="sub">${X.sort.sub}</p>
<div class="duo"><div class="panel"><div class="count" id="soCount"></div><div class="meter"><i id="soMeter"></i></div><div class="card-item" id="soItem"></div><div class="bins" id="soBins"></div><div class="fb msg" id="soFb" aria-live="polite"></div><div class="act" id="soAct"></div></div>
<div class="panel"><h3>How to decide</h3>${X.sort.help}</div></div></div></section>`;}
/* ---------- order ---------- */
if(X.order){nav.push(["order",X.order.nav||"Put in order"]);html+=`<section class="band ${alt(si++)}" id="order"><div class="wrap"><h2>${esc(X.order.t)}</h2><p class="sub">${X.order.sub}</p>
<div class="duo"><div class="panel"><h3>Steps</h3><p class="sub" style="font-size:15px">Click the steps in order. Click a placed step to send it back.</p><div class="pool" id="orPool"></div></div>
<div class="panel"><h3>Your order</h3><div class="ans" id="orAns"></div><div class="act"><button class="pri" id="orCheck">Check order</button><button class="sec" id="orReset">Start over</button></div><div class="fb msg" id="orFb" aria-live="polite"></div></div></div></div></section>`;}
/* ---------- CER ---------- */
nav.push(["cer","Build a CER"]);
html+=`<section class="band ${alt(si++)}" id="cer"><div class="wrap"><h2>Build a CER</h2><p class="sub"><b>Question:</b> ${X.cer.q} Pick one claim, every piece of evidence that really supports it, and the reasoning that connects them.</p>
<div class="cer" id="cerCols"></div><div class="act"><button class="pri" id="cerCheck">Check my CER</button><button class="sec" id="cerReset">Clear</button></div>
<div class="fb msg" id="cerFb" aria-live="polite"></div><div class="out" id="cerOut" hidden><h3>Your CER</h3><div id="cerText"></div><div class="act"><button class="sec" id="cerCopy">Copy my CER</button></div></div></div></section>`;
/* ---------- check ---------- */
nav.push(["check","Check yourself"]);
html+=`<section class="band ${alt(si++)}" id="check"><div class="wrap"><h2>Check yourself</h2>
<div class="duo"><div class="panel"><h3>Key words</h3><p class="sub" style="font-size:15px">Say what each word means, then click to flip it and check.</p><div class="words" id="words"></div></div><div class="panel" id="quiz" aria-live="polite"></div></div>
<h3 style="margin-top:28px">Keep going</h3><div class="links">${X.unit&&X.math?(()=>{const T="../../../tests/take/";return `<a href="${T}?u=${X.unit}&m=review">📝 Unit review</a><a href="${T}?u=${X.unit}&m=test">✅ Unit test</a>${X.vocab?`<a href="${T}?u=${X.vocab}&m=test">📖 Vocab test</a>`:""}${X.escape?`<a href="${X.escape}">🔐 Escape room</a>`:""}<a href="../../worksheets/#g${X.grade}">📄 Worksheets</a>`;})():X.unit?(()=>{const T=X.ss?"../../../tests/take/":"../../tests/take/",E=X.ss?"../../escape-rooms/room/":"../../virtual-labs/escape-rooms/room/";return `<a href="${T}?u=${X.unit}&m=review">📝 Unit review</a><a href="${T}?u=${X.unit}&m=test">✅ Unit test</a><a href="${T}?u=v-${X.unit}&m=test">📖 Vocab test</a><a href="${E}?u=${X.unit}">🔐 Escape room</a>${X.ss?`<a href="../../worksheets/#g${X.grade}">📄 Worksheets</a>`:`<a href="../../virtual-labs/worksheets/#g${X.grade}">📄 Worksheets</a>`}`;})():""}${(X.more||[]).map(([h,t])=>`<a href="${h}">${esc(t)}</a>`).join("")}</div><div id="xgames"></div></div></section>
<footer class="band"><div class="wrap">Mr. Walker's ${X.grade}th grade ${X.math?"math":X.ss?"social studies":"science"} · Standard Explorer · ${esc(X.code)}: ${esc(X.std)}</div></footer>`;
app.innerHTML=`<nav class="scroll" aria-label="Sections">${nav.map(([h,t])=>`<a href="#${h}">${esc(t)}</a>`).join("")}</nav>`+html;
/* move nav after header */
app.insertBefore(app.querySelector("nav"),app.querySelector("header").nextSibling);

/* ---------- hero logic ---------- */
let mode=H.modes?H.modes[0][0]:null,sel=null;
const spots=()=>Object.entries(H.spots).filter(([k,s])=>!s.mode||s.mode===mode);
function drawHero(){$("hSvg").innerHTML=H.svg(mode);
  $("hSvg").querySelectorAll("[data-s]").forEach(el=>{el.setAttribute("tabindex","0");el.setAttribute("role","button");el.setAttribute("aria-label",H.spots[el.dataset.s]?H.spots[el.dataset.s].n:el.dataset.s);if(el.dataset.s===sel)el.classList.add("sel");});
  $("hChips").innerHTML=spots().map(([k,s])=>`<button class="chip" data-s="${k}" aria-pressed="${k===sel}">${esc(s.n)}</button>`).join("");}
function show(k){sel=k;const s=H.spots[k];drawHero();
  $("hInfo").innerHTML=`<h3>${esc(s.n)}</h3>${s.tag?`<span class="badge">${esc(s.tag)}</span>`:""}<p>${s.t}</p>${s.dl?`<dl>${s.dl.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${b}</dd>`).join("")}</dl>`:""}${s.note?`<div class="note">${s.note}</div>`:""}`;}
document.addEventListener("click",e=>{const t=e.target.closest("#top [data-s]");if(t)show(t.dataset.s);const m=e.target.closest("#hMode button");if(m){mode=m.dataset.m;document.querySelectorAll("#hMode button").forEach(b=>b.setAttribute("aria-pressed",b===m));const first=spots()[0];show(H.modeStart&&H.modeStart[mode]||first[0]);}});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("svg [data-s]")){e.preventDefault();show(e.target.dataset.s);}});
show(H.start||spots()[0][0]);

/* ---------- sims logic ---------- */
(X.sims||[]).forEach((S,n)=>{const id="sim"+n,v={btn:S.btns?S.btns[0][0]:null};let t0=performance.now(),last=null,vis=true;
  if(S.mount){S.mount($(id+"Svg"),$(id+"Read"),$(id+"Big"));return;}
  (S.ctl||[]).forEach(c=>{const el=$(id+"_"+c.k);v[c.k]=+el.value;el.oninput=()=>{v[c.k]=+el.value;render(true);};});
  if(S.btns)$(id+"Btns").onclick=e=>{const b=e.target.closest("button");if(!b)return;v.btn=b.dataset.b;$(id+"Btns").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));render(true);};
  function render(full){const t=RM?0:(performance.now()-t0)/1000;const r=S.draw(v,t);$(id+"Svg").innerHTML=r.svg;
    if(full){(S.ctl||[]).forEach(c=>{$(id+"_"+c.k+"v").textContent=c.f?c.f(v[c.k]):v[c.k]+(c.u||"");});
      $(id+"Read").innerHTML=(r.read||[]).map(([a,b])=>`<div><small>${esc(a)}</small><b>${b}</b></div>`).join("");
      $(id+"Big").innerHTML=r.big?`<h3>${r.big[0]}</h3><p>${r.big[1]}</p>`:"";$(id+"Big").hidden=!r.big;}}
  render(true);
  if(S.anim&&!RM){const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;});io.observe($(id+"Svg"));
    (function loop(ts){if(vis&&!document.hidden&&(!last||ts-last>45)){last=ts;render(false);}requestAnimationFrame(loop);})();}
});

/* ---------- sort logic ---------- */
if(X.sort){const So=X.sort;let items,i,score,done;
  function start(){items=shuffle(So.items);i=0;score=0;done=false;next();}
  function next(){$("soAct").innerHTML="";$("soFb").className="fb msg";$("soFb").textContent="";
    if(i>=items.length){$("soItem").textContent=`You sorted ${score} of ${items.length} correctly!`;$("soBins").innerHTML="";$("soCount").textContent="Done";$("soMeter").style.width="100%";$("soAct").innerHTML=`<button class="pri" id="soAgain">Play again</button>`;$("soAgain").onclick=start;return;}
    done=false;$("soCount").textContent=`Card ${i+1} of ${items.length} · Score ${score}`;$("soMeter").style.width=i/items.length*100+"%";
    $("soItem").textContent=items[i][0];$("soBins").innerHTML=So.bins.map((b,k)=>`<button data-k="${k}">${esc(b)}</button>`).join("");}
  $("soBins").onclick=e=>{const b=e.target.closest("button");if(!b||done)return;done=true;const it=items[i],ok=+b.dataset.k===it[1];if(ok)score++;
    $("soFb").className="fb msg "+(ok?"ok":"bad");$("soFb").textContent=(ok?"Yes! ":"Not quite: it goes in “"+So.bins[it[1]]+".” ")+it[2];
    $("soAct").innerHTML=`<button class="pri" id="soNext">${i===items.length-1?"See score":"Next card"}</button>`;$("soNext").onclick=()=>{i++;next();};$("soNext").focus();};
  start();}

/* ---------- order logic ---------- */
if(X.order){const O=X.order;let pool,ans;
  function draw(){$("orPool").innerHTML=pool.map(k=>`<button data-k="${k}">${esc(O.steps[k])}</button>`).join("")||`<span class="sub">All placed. Check your order!</span>`;
    $("orAns").innerHTML=ans.map(k=>`<button data-k="${k}">${esc(O.steps[k])}</button>`).join("");}
  function reset(){pool=shuffle(O.steps.map((_,k)=>k));ans=[];$("orFb").className="fb msg";$("orFb").textContent="";draw();}
  $("orPool").onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=+b.dataset.k;pool=pool.filter(x=>x!==k);ans.push(k);draw();};
  $("orAns").onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=+b.dataset.k;ans=ans.filter(x=>x!==k);pool.push(k);draw();};
  $("orCheck").onclick=()=>{const f=$("orFb");if(pool.length){f.className="fb msg";f.textContent="Place every step first.";return;}
    const right=ans.filter((k,j)=>k===j).length;
    if(right===O.steps.length){f.className="fb msg ok";f.textContent="Perfect order! "+O.why;}
    else{f.className="fb msg bad";f.textContent=`${right} of ${O.steps.length} steps are in the right spot. Think about what has to happen first, then try again.`;}};
  $("orReset").onclick=reset;reset();}

/* ---------- CER logic ---------- */
const CER=[["Claim","#ffc23d","claim",false,X.cer.claim],["Evidence","#22a06b","ev",true,X.cer.ev],["Reasoning","#6c7bff","re",false,X.cer.re]].map(c=>{c[5]=shuffle(c[4].map((_,i)=>i));return c;});
const cs={claim:-1,ev:new Set(),re:-1};
function drawCer(){$("cerCols").innerHTML=CER.map(([t,c,k,multi,opts,ord])=>`<div class="panel c" style="--k:${c}"><h3>${t}</h3><p class="sub" style="font-size:15px">${multi?"Pick every piece that supports the claim.":"Pick one."}</p><div class="pick">${ord.map(i=>`<button data-k="${k}" data-i="${i}" aria-pressed="${multi?cs.ev.has(i):cs[k]===i}">${opts[i][0]}</button>`).join("")}</div></div>`).join("");}
$("cerCols").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k,i=+b.dataset.i;if(k==="ev"){cs.ev.has(i)?cs.ev.delete(i):cs.ev.add(i);}else cs[k]=i;$("cerFb").className="fb msg";$("cerFb").textContent="";$("cerOut").hidden=true;drawCer();});
$("cerCheck").onclick=()=>{const f=$("cerFb");if(cs.claim<0||cs.re<0||!cs.ev.size){f.className="fb msg";f.textContent="Pick a claim, at least one piece of evidence, and a reasoning.";return;}
  drawCer();const probs=[],E=X.cer.ev;if(!X.cer.claim[cs.claim][1])probs.push("claim");if([...cs.ev].some(i=>!E[i][1]))probs.push("evidence");if(!X.cer.re[cs.re][1])probs.push("reasoning");
  const missed=E.filter((x,i)=>x[1]&&!cs.ev.has(i)).length;
  document.querySelectorAll("#cerCols button[aria-pressed=true]").forEach(b=>{const o=CER.find(x=>x[2]===b.dataset.k)[4];if(!o[+b.dataset.i][1])b.classList.add("wrongpick");});
  if(probs.length){f.className="fb msg bad";f.textContent="Check your "+probs.join(" and ")+". The choices outlined in red don’t support the answer (or aren’t true).";return;}
  f.className="fb msg ok";f.textContent=missed?`Great CER! There ${missed===1?"is":"are"} ${missed} more piece${missed===1?"":"s"} of evidence you could add to make it even stronger.`:"Excellent! That is a strong, complete CER.";
  $("cerText").innerHTML=`<p><b>Claim:</b> ${X.cer.claim[cs.claim][0]}</p><p><b>Evidence:</b> ${[...cs.ev].sort().map(i=>E[i][0]).join(" ")}</p><p><b>Reasoning:</b> ${X.cer.re[cs.re][0]}</p>`;$("cerOut").hidden=false;};
$("cerReset").onclick=()=>{cs.claim=-1;cs.re=-1;cs.ev.clear();$("cerFb").className="fb msg";$("cerFb").textContent="";$("cerOut").hidden=true;drawCer();};
$("cerCopy").onclick=e=>{const t=$("cerText").innerText;try{navigator.clipboard.writeText(t).then(()=>{e.target.textContent="Copied!";},()=>{e.target.textContent="Select the text to copy";});}catch(_){e.target.textContent="Select the text to copy";}};
drawCer();

/* ---------- words ---------- */
$("words").innerHTML=X.words.map(([w,d],i)=>`<button data-i="${i}" aria-pressed="false"><b>${esc(w)}</b></button>`).join("");
$("words").onclick=e=>{const b=e.target.closest("button");if(!b)return;const on=b.getAttribute("aria-pressed")!=="true",[w,d]=X.words[+b.dataset.i];b.setAttribute("aria-pressed",on);b.innerHTML=on?`<b>${esc(w)}</b><br>${esc(d)}`:`<b>${esc(w)}</b>`;};

/* ---------- quiz ---------- */
let qs=[],qi=0,score=0,answered=false;const qEl=$("quiz");
function startQuiz(){qs=shuffle(X.quiz).map(([q,o,ex])=>({q,ex,a:o[0],o:shuffle(o)}));qi=0;score=0;showQ();}
function showQ(){answered=false;
  if(qi>=qs.length){qEl.innerHTML=`<h3>Quiz complete</h3><p class="q">You got ${score} out of ${qs.length}.</p><p class="sub">${score>=qs.length-1?"Outstanding work!":score>=qs.length*.7?"Nice job! Review the parts you missed above.":"Explore the sections above again, then try again."}</p><div class="act"><button class="pri" id="qAgain">Try again</button></div>`;$("qAgain").onclick=startQuiz;return;}
  const Q=qs[qi];
  qEl.innerHTML=`<h3>${esc(X.short||X.title)} quiz</h3><div class="count">Question ${qi+1} of ${qs.length} · Score ${score}</div><div class="meter"><i style="width:${qi/qs.length*100}%"></i></div><p class="q">${Q.q}</p><div class="opts">${Q.o.map(o=>`<button>${o}</button>`).join("")}</div><div class="fb msg" id="qFb"></div><div class="act" id="qNext"></div>`;
  qEl.querySelectorAll(".opts button").forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const ok=b.innerHTML===Q.a||b.textContent===Q.a;if(ok)score++;
    qEl.querySelectorAll(".opts button").forEach(x=>{if(x.innerHTML===Q.a||x.textContent===Q.a)x.classList.add("right");});if(!ok)b.classList.add("wrong");
    const fb=$("qFb");fb.className="fb msg "+(ok?"ok":"bad");fb.textContent=(ok?"Correct! ":"Not quite. ")+Q.ex;
    $("qNext").innerHTML=`<button class="pri" id="qN">${qi===qs.length-1?"See score":"Next question"}</button>`;$("qN").onclick=()=>{qi++;showQ();};});}
startQuiz();
/* ---------- games that fit this standard (from /shared/game-match.js) ---------- */
(function(){const box=$("xgames");if(!box)return;
 const draw=()=>{if(!window.MWGames)return;const list=MWGames.forCodes([X.code],{max:3,area:X.math?"math":X.ss?"ss":"sci",escape:false,skip:(X.more||[]).map(m=>m[0])});box.innerHTML=MWGames.html(list,{head:"🎮 Games that practice "+esc(X.code)})};
 if(window.MWGames){draw();return}
 const add=(src,cb)=>{const s=document.createElement("script");s.src=src;s.onload=s.onerror=cb;document.head.appendChild(s)};
 add("/shared/std-titles.js",()=>add("/shared/game-match.js?v=1",draw));})();
})();

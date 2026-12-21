/* Kitchen Chemistry game logic. Data (CLUE, MEALS, REV) is in index.html. */
let P={stars:{},best:{},notes:{},rev:0};try{P=Object.assign(P,JSON.parse(localStorage.getItem("kitchenChem1"))||{});}catch(e){}
function saveP(){try{localStorage.setItem("kitchenChem1",JSON.stringify(P));}catch(e){}}
let cur=null;const visitNotes={};
const GS=MWGame({name:"Kitchen Chemistry",key:"kchem",area:"sci",site:"Science Lab",
  where:()=>!cur?"Menu":cur.rev?`Mixed review, card ${cur.i+1} of ${cur.deck.length}`:`${MEALS[cur.m].t}, ${cur.where||""}`,
  notes:()=>Object.keys(visitNotes).map(id=>{const M=MEALS.find(x=>x.id===id);return `Chef's notebook, ${M.t}\nQ: ${M.note}\nA: ${visitNotes[id]}`;}).join("\n\n")});
GS.box($("save"));
const totalStars=()=>Object.values(P.stars).reduce((a,b)=>a+b,0);
const MAXST=MEALS.length*3;
const ST_=s=>"★".repeat(s)+"☆".repeat(3-s);
const RANKS=[[0,"🧽 Dishwasher"],[3,"🥄 Kitchen Helper"],[7,"🔪 Line Cook"],[11,"🍳 Sous Chef"],[15,"👩‍🍳 Head Chef"],[18,"🏆 Master Chef"]];
const rank=()=>RANKS.filter(r=>totalStars()>=r[0]).pop()[1];
const KN={p:"physical",c:"chemical"};
const chg=k=>`<span class="ch-${k}">${k==="p"?"Physical change":"Chemical change"}</span>`;

/* ---------- grading ---------- */
function grade(tag,ok,std,bucket){
  if(cur.first[tag]!==undefined)return false;cur.first[tag]=ok;
  GS.answer(std,ok);const b=cur.sc[bucket];b[1]++;if(ok)b[0]++;return true;
}
function hud(){
  if(cur.rev)return `<div class="hud"><span class="pill">🔀 Mixed review</span><span class="pill">Card ${Math.min(cur.i+1,cur.deck.length)} of ${cur.deck.length}</span><span class="pill">✅ ${cur.right} right</span></div>`;
  const M=MEALS[cur.m],n=M.steps.length;
  const where=cur.s<n?`Step ${cur.s+1} of ${n}`:"Chef's challenge";
  return `<div class="hud"><span class="pill">${M.e} ${esc(M.t)}</span><span class="pill">${where}</span><span class="pill">✅ ${cur.sc.sort[0]+cur.sc.clue[0]+cur.sc.chef[0]} first-try right</span></div>`;
}
function tableHTML(t){return `<div class="tw"><table class="dt"><thead><tr>${t[0].map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${t.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;}

/* multiple-choice question; retry until right; onDone after Next */
function qUI(q,tag,bucket,onDone,head){
  const order=shuffle(q.o.map((_,i)=>i));
  let extra="";
  if(q.scale)extra+=`<div class="scale" aria-label="Ingredient weights">${q.scale.map(s=>`<span>${esc(s)}</span>`).join("")}</div>`;
  if(q.table)extra+=tableHTML(q.table);
  if(q.eq)extra+=`<div class="eq">${esc(q.eq)}</div>`;
  $("stage").innerHTML=hud()+(head||"")+extra+`<p><b>${esc(q.q)}</b></p><div class="opts" id="opts">${order.map(i=>`<button type="button" data-o="${i}">${esc(q.o[i])}</button>`).join("")}</div><div id="qfb"></div>`;
  $("opts").onclick=e=>{const b=e.target.closest("button[data-o]");if(!b||b.disabled)return;const i=+b.dataset.o,ok=i===q.a;
    grade(tag,ok,q.std,bucket);
    if(!ok){b.classList.add("no","shake");b.disabled=true;$("qfb").innerHTML=`<div class="fb no"><b class="not">Not quite.</b> Think about it again and try another answer.</div>`;say("Not quite. Try another answer.");return;}
    b.classList.add("ok");$("opts").querySelectorAll("button").forEach(x=>x.disabled=true);
    $("qfb").innerHTML=`<div class="fb ok"><b class="okt">Yes!</b> ${esc(q.why)}</div><div class="row"><button type="button" id="nq">Next →</button></div>`;
    say("Correct. "+q.why);$("nq").onclick=onDone;$("nq").focus();};
  side();
}

/* ---------- menu ---------- */
function menu(){
  cur=null;
  $("stage").innerHTML=`<h2>What's cooking?</h2>
<p>Every step of a recipe changes the food. A <span class="ch-p">physical change</span> changes size, shape or state, but it's still the same substance. A <span class="ch-c">chemical change</span> makes a brand-new substance with new properties.</p>
<p class="k">Pick a meal. Each one has steps to sort, clues to find and a Chef's challenge at the end.</p>
<div class="meals" id="meals">${MEALS.map((M,i)=>`<button type="button" data-m="${i}" style="--c:${M.c}"><span class="e">${M.e}</span><b>${esc(M.t)}</b><small>${esc(M.sub)}</small><span class="row" style="margin:0;gap:6px"><span class="tag">${M.g}</span><span class="stars" aria-label="${P.stars[M.id]||0} of 3 stars">${ST_(P.stars[M.id]||0)}</span></span></button>`).join("")}
<button type="button" data-m="rev" style="--c:#2f6fde"><span class="e">🔀</span><b>Mixed Review</b><small>12 quick kitchen cards from all over the house. Sort each one: physical or chemical?</small><span class="row" style="margin:0;gap:6px"><span class="tag">All grades</span>${P.rev?`<span class="tag">Best: ${P.rev} of 12</span>`:""}</span></button></div>`;
  $("meals").onclick=e=>{const b=e.target.closest("button[data-m]");if(!b)return;b.dataset.m==="rev"?review():startMeal(+b.dataset.m);};
  side();
}

/* ---------- side panel ---------- */
const GUIDE=`<details><summary>Clue guide</summary><p><b class="ch-p">Physical change</b> (same substance):</p><ul><li>Size or shape changes (cut, grate, crack)</li><li>Changes state (melt, freeze, boil)</li><li>Dissolves or mixes</li><li>Gets warmer or colder</li><li>Can usually be changed back</li></ul><p><b class="ch-c">Chemical change</b> (new substance):</p><ul><li>A new gas forms (not just boiling)</li><li>New color or smell</li><li>Heat and light (burning)</li><li>A new solid forms from liquids</li><li>Can't be changed back</li></ul></details>`;
function side(){
  const s=$("side");
  if(!cur){s.innerHTML=`<h3>Chef rank</h3><p class="big" style="font-size:30px">${rank()}</p><p class="k">⭐ ${totalStars()} of ${MAXST} stars</p>
<h3 style="margin-top:10px">How to play</h3><ul><li>Read what happens in each step.</li><li>Sort it: <b class="ch-p">physical</b> or <b class="ch-c">chemical</b>?</li><li>Pick the <b>clue</b> that proves it.</li><li>Finish the <b>Chef's challenge</b>.</li></ul>
<p class="k">Stars: ⭐ Sorter (most steps sorted right on the first try) · ⭐ Detective (most clues right on the first try) · ⭐ Head Chef (most Chef's questions right on the first try). There's no timer, so take your time.</p>
${GUIDE}
<details><summary>For teachers</summary><p><b>5.PS1.4:</b> does mixing make a new substance (Pancakes, Lemonade mixing tests). <b>5.PS1.2:</b> weight stays the same when you mix, dissolve or react (batter scale, sugar water, sealed jar).</p><p><b>6.PS1.4:</b> particle motion when butter melts, lemonade freezes and soup boils (Grilled Cheese & Soup).</p><p><b>7.PS1.2:</b> before-and-after properties show a reaction (Cake, Pizza, Test Kitchen data tables). <b>7.PS1.5:</b> count atoms and the open cup vs. sealed bag test (Test Kitchen).</p><p>Scores save to your results sheet as Kitchen Chemistry. The Chef's notebook answer saves in the written column.</p></details>`;return;}
  if(cur.rev){s.innerHTML=`<h3>🔀 Mixed review</h3><p class="k">Sort each card. Read the reason, then go on.</p>${GUIDE}<div class="row"><button type="button" class="g" id="quit">← Meals</button></div>`;$("quit").onclick=leave;return;}
  const M=MEALS[cur.m];
  s.innerHTML=`<h3>${M.e} Recipe card</h3><ol class="recipe">${M.steps.map((st,i)=>{const done=i<cur.s||(i===cur.s&&cur.sorted);
    return `<li class="${i===cur.s?"now":i>cur.s?"todo":""}"><span>${done?st.e1:i===cur.s?"👉":"▫️"}</span><span>${esc(st.a)}</span><span>${done?(st.k==="p"?`<span class="ch-p" title="Physical">P</span>`:`<span class="ch-c" title="Chemical">C</span>`):""}</span></li>`;}).join("")}
<li class="${cur.s>=M.steps.length?"now":"todo"}"><span>🏅</span><span>Chef's challenge</span><span></span></li></ol>
<p class="k">P = physical change, C = chemical change</p>${GUIDE}<div class="row"><button type="button" class="g" id="quit">← Meals</button></div>`;
  $("quit").onclick=leave;
}
function leave(){if(cur&&!cur.done&&!confirm("Leave this meal? Your progress on it will be lost."))return;menu();}

/* ---------- a meal ---------- */
function startMeal(m){
  const M=MEALS[m];
  cur={m,s:0,first:{},sc:{sort:[0,0],clue:[0,0],chef:[0,0]},sorted:false,where:"Intro"};
  $("stage").innerHTML=hud()+`<h2>${M.e} ${esc(M.t)}</h2><p>${esc(M.intro)}</p>
<div class="fb tip"><b>For every step:</b> 1) sort it as a physical or chemical change, 2) pick the clue that proves it. Some steps have a bonus question.</div>
<div class="row"><button type="button" id="go">Start cooking →</button><button type="button" class="g" id="back">← Meals</button></div>`;
  $("go").onclick=step;$("back").onclick=menu;$("go").focus();side();
}
function stoveHTML(st){
  return `<div class="stove pop">${st.fx?`<span class="fx" aria-hidden="true" style="left:62%">${st.fx}</span>`:""}
<div class="side"><span class="em" aria-hidden="true">${st.e0}</span><small>Before: ${esc(st.n0)}</small></div>
<div class="arrow" aria-hidden="true"><b>➜</b></div>
<div class="side"><span class="em" aria-hidden="true">${st.e1}</span><small>After: ${esc(st.n1)}</small></div></div>`;
}
function step(){
  const M=MEALS[cur.m];
  if(cur.s>=M.steps.length)return challenge(0);
  const st=M.steps[cur.s],i=cur.s;cur.sorted=false;cur.where=`Step ${i+1}`;
  $("stage").innerHTML=hud()+`<p class="act">${esc(st.a)}</p>${stoveHTML(st)}
<p class="k" style="margin-bottom:0">What you notice:</p><div class="obs">${st.obs.map(o=>`<span>${esc(o)}</span>`).join("")}</div>
${st.data?tableHTML(st.data):""}${st.eq?`<div class="eq" aria-label="Equation">${esc(st.eq)}</div>`:""}
<p><b>Is this a physical change or a chemical change?</b></p>
<div class="bins" id="bins"><button type="button" class="bp" data-k="p">✂️ Physical change<small>Same substance</small></button><button type="button" class="bc" data-k="c">✨ Chemical change<small>New substance</small></button></div>
<div id="sfb"></div><div id="clue"></div>`;
  $("bins").onclick=e=>{const b=e.target.closest("button[data-k]");if(!b||b.disabled)return;
    const ok=b.dataset.k===st.k;grade("s"+i,ok,st.std,"sort");cur.sorted=true;
    $("bins").querySelectorAll("button").forEach(x=>{x.disabled=true;if(x.dataset.k===st.k)x.classList.add("pick");});
    $("bins").querySelectorAll("button").forEach(x=>x.style.opacity=x.dataset.k===st.k?"1":".45");
    $("sfb").innerHTML=ok?`<div class="fb ok"><b class="okt">Yes!</b> This is a ${chg(st.k)}.</div>`:`<div class="fb no"><b class="not">Not quite.</b> This is a ${chg(st.k)}. Find the clue that shows why.</div>`;
    say((ok?"Yes! ":"Not quite. ")+"This is a "+KN[st.k]+" change.");if(!ok)b.classList.add("shake");
    clueUI(st,i);side();};
  side();$("bins").querySelector("button").focus();
}
function clueUI(st,i){
  const keys=shuffle([st.ck].concat(st.cx));
  $("clue").innerHTML=`<p><b>Which clue proves it is a ${KN[st.k]} change?</b></p><div class="opts" id="copts">${keys.map(k=>`<button type="button" data-c="${k}">${esc(CLUE[k].t)}</button>`).join("")}</div><div id="cfb"></div>`;
  $("copts").onclick=e=>{const b=e.target.closest("button[data-c]");if(!b||b.disabled)return;const ok=b.dataset.c===st.ck;
    grade("c"+i,ok,st.std,"clue");
    if(!ok){b.classList.add("no","shake");b.disabled=true;
      const w=CLUE[b.dataset.c];
      $("cfb").innerHTML=`<div class="fb no"><b class="not">Not that clue.</b> ${w.k!==st.k?`That clue is evidence of a ${KN[w.k]} change.`:"That is a real clue, but it doesn't match what happened in this step."} Look at what you noticed and try again.</div>`;say("Not that clue. Try again.");return;}
    b.classList.add("ok");$("copts").querySelectorAll("button").forEach(x=>x.disabled=true);
    const last=cur.s===MEALS[cur.m].steps.length-1;
    $("cfb").innerHTML=`<div class="fb ok"><b class="okt">Right clue!</b> ${esc(st.why)}</div>${st.tip?`<div class="fb tip">💡 ${esc(st.tip)}</div>`:""}<div class="row"><button type="button" id="nx">${st.q?"Bonus question →":last?"Chef's challenge →":"Next step →"}</button></div>`;
    say("Right clue. "+st.why);
    $("nx").onclick=()=>{if(st.q){cur.where=`Step ${i+1} bonus`;qUI(st.q,"q"+i,"chef",()=>{cur.s++;step();},`<p class="k">Bonus question: ${esc(st.a)}</p>`);}else{cur.s++;step();}};
    $("nx").focus();};
}
function challenge(j){
  const M=MEALS[cur.m];cur.where="Chef's challenge";
  if(j>=M.chal.length)return notebook();
  qUI(M.chal[j],"x"+j,"chef",()=>challenge(j+1),`<h2>🏅 Chef's challenge</h2><p class="k">Question ${j+1} of ${M.chal.length}</p>`);
}
function notebook(){
  const M=MEALS[cur.m];cur.where="Chef's notebook";
  $("stage").innerHTML=hud()+`<h2>📓 Chef's notebook</h2><p>${esc(M.note)}</p><label class="sr" for="nb">Your answer</label><textarea id="nb" placeholder="Write one or two sentences. Use a clue as your evidence.">${esc(P.notes[M.id]||"")}</textarea>
<p class="k">Your answer saves for Mr. Walker with your scores. You can skip it.</p><div class="row"><button type="button" id="fin">See my results →</button></div>`;
  $("fin").onclick=()=>{const v=$("nb").value.trim();if(v){P.notes[M.id]=v.slice(0,600);visitNotes[M.id]=v.slice(0,600);}results();};
  $("nb").focus();side();
}
const pct=b=>b[1]?b[0]/b[1]:1;
function results(){
  const M=MEALS[cur.m],sc=cur.sc;cur.done=true;cur.where="Results";
  const got=[pct(sc.sort)>=.8,pct(sc.clue)>=.8,pct(sc.chef)>=.75],n=got.filter(Boolean).length;
  const before=P.stars[M.id]||0;P.stars[M.id]=Math.max(before,n);P.best[M.id]=Math.max(P.best[M.id]||0,sc.sort[0]+sc.clue[0]+sc.chef[0]);saveP();
  GS.run(`${M.t}: ${n} stars (sort ${sc.sort[0]}/${sc.sort[1]}, clues ${sc.clue[0]}/${sc.clue[1]}, chef ${sc.chef[0]}/${sc.chef[1]})`);
  const lab=["⭐ Sorter","⭐ Detective","⭐ Head Chef"],det=[`${sc.sort[0]} of ${sc.sort[1]} steps sorted right on the first try`,`${sc.clue[0]} of ${sc.clue[1]} clues right on the first try`,`${sc.chef[0]} of ${sc.chef[1]} Chef's questions right on the first try`];
  $("stage").innerHTML=hud()+`<div style="text-align:center"><p class="big pop" aria-hidden="true">${M.e}</p><h2>${esc(M.t)} is served!</h2><p class="stars" style="font-size:30px" aria-label="${n} of 3 stars">${ST_(n)}</p>${n>before?`<p><b>New best!</b> Chef rank: ${rank()}</p>`:""}</div>
<ul>${got.map((g,i)=>`<li>${g?"✅":"⬜"} <b>${lab[i]}:</b> ${det[i]}</li>`).join("")}</ul>
<h3>Your recipe card</h3><div class="tw"><table class="dt"><thead><tr><th>Step</th><th>Change</th><th>Clue</th></tr></thead><tbody>${M.steps.map(st=>`<tr><td>${st.e1} ${esc(st.a)}</td><td>${chg(st.k)}</td><td>${esc(CLUE[st.ck].t)}</td></tr>`).join("")}</tbody></table></div>
<p class="k">${M.steps.filter(s=>s.k==="p").length} physical changes and ${M.steps.filter(s=>s.k==="c").length} chemical changes in this meal.</p>
<div class="row"><button type="button" id="again">↻ Cook it again</button>${cur.m+1<MEALS.length?`<button type="button" id="next">Next meal: ${MEALS[cur.m+1].e} ${esc(MEALS[cur.m+1].t)} →</button>`:""}<button type="button" class="g" id="back">← Meals</button></div>`;
  say(`${M.t} is served. ${n} of 3 stars.`);
  const m=cur.m;$("again").onclick=()=>startMeal(m);$("back").onclick=menu;if($("next"))$("next").onclick=()=>startMeal(m+1);
  $("again").focus();side();
}

/* ---------- mixed review ---------- */
function review(){
  cur={rev:true,deck:shuffle(REV).slice(0,12),i:0,right:0,first:{},sc:{rev:[0,0]}};
  revCard();
}
function revCard(){
  if(cur.i>=cur.deck.length)return revEnd();
  const c=cur.deck[cur.i];
  $("stage").innerHTML=hud()+`<div class="stove pop" style="grid-template-columns:1fr"><div class="side"><span class="em" aria-hidden="true">${c.e}</span></div></div><p class="act" style="text-align:center">${esc(c.t)}</p>
<div class="bins" id="bins"><button type="button" class="bp" data-k="p">✂️ Physical change<small>Same substance</small></button><button type="button" class="bc" data-k="c">✨ Chemical change<small>New substance</small></button></div><div id="sfb"></div>`;
  $("bins").onclick=e=>{const b=e.target.closest("button[data-k]");if(!b||b.disabled)return;const ok=b.dataset.k===c.k;
    if(grade("r"+cur.i,ok,c.k==="c"?"7.PS1.2":"5.PS1.4","rev")&&ok)cur.right++;
    $("bins").querySelectorAll("button").forEach(x=>{x.disabled=true;x.style.opacity=x.dataset.k===c.k?"1":".45";if(x.dataset.k===c.k)x.classList.add("pick");});
    if(!ok)b.classList.add("shake");
    $("sfb").innerHTML=`<div class="fb ${ok?"ok":"no"}"><b class="${ok?"okt":"not"}">${ok?"Yes!":"Not quite."}</b> It's a ${chg(c.k)}. ${esc(c.why)}</div><div class="row"><button type="button" id="nx">${cur.i+1<cur.deck.length?"Next card →":"See my score →"}</button></div>`;
    say((ok?"Yes! ":"Not quite. ")+"It's a "+KN[c.k]+" change. "+c.why);
    $("nx").onclick=()=>{cur.i++;revCard();};$("nx").focus();};
  side();$("bins").querySelector("button").focus();
}
function revEnd(){
  cur.done=true;P.rev=Math.max(P.rev||0,cur.right);saveP();GS.run(`Mixed review: ${cur.right} of ${cur.deck.length}`);
  $("stage").innerHTML=hud()+`<div style="text-align:center"><p class="big pop" aria-hidden="true">${cur.right>=10?"🏆":cur.right>=7?"👍":"📚"}</p><h2>${cur.right} of ${cur.deck.length} right</h2><p>${cur.right>=10?"Kitchen pro! You can spot a new substance anywhere.":cur.right>=7?"Nice work. Check the Clue guide for the ones you missed.":"Keep practicing. Cook a meal to learn the clues step by step."}</p></div>
<div class="row" style="justify-content:center"><button type="button" id="again">↻ New cards</button><button type="button" class="g" id="back">← Meals</button></div>`;
  say(`${cur.right} of ${cur.deck.length} right.`);
  $("again").onclick=review;$("back").onclick=menu;$("again").focus();side();
}
menu();

/* Mr. Walker's Test Center — test and review engine.
   Data: window.UNITS = [{id,g,d:'p|l|e',t,s,desc,mc:[[q,correct,w1,w2,w3,why]],fib:[[sentence with ___,ans|alt]],bonus:[q,correct,w1,w2,w3,why]}] */
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim().replace(/^(the|a|an) /,"");
function lev(a,b){const m=[];for(let i=0;i<=a.length;i++){m[i]=[i];for(let j=1;j<=b.length;j++)m[i][j]=i?Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1)):j}return m[a.length][b.length]}
function fibOk(v,acc){const n=norm(v);if(!n)return false;return acc.some(x=>{const a=norm(x);if(n===a)return true;const k=lev(n,a);return a.length>=9?k<=2:a.length>=5?k<=1:false})}
const blankHtml=s=>esc(s).replace(/_{3,}/,'<span class="blank"></span>');
const GR={"5":"5th Grade","6":"6th Grade","7":"7th Grade","8":"8th Grade"};
const subjName=u=>u.subj==="geo"?"Geography":u.subj==="vocab"?"Science Vocabulary":"Science";

const P=new URLSearchParams(location.search);
const id=P.get("u"),mm=P.get("m");
const U=(window.UNITS||[]).find(x=>x.id===id);
const app=$("app");
if(!U){app.innerHTML=`<div class="card"><h2>Test not found</h2><p>Go back to the <a href="../">Test Center</a> and pick a unit.</p></div>`;}
else{
const hasSheet=!!(U.words&&U.words.length);
const mode=mm==="review"?"review":mm==="sheet"&&hasSheet?"sheet":"test";
document.body.className=U.d;
document.title=`${U.t} ${mode==="review"?"Review":mode==="sheet"?"Vocab Sheet":"Test"}`;
$("title").textContent=`${U.t} · ${mode==="review"?"Review":mode==="sheet"?"Vocab Sheet":U.subj==="vocab"?"Vocab Test":"Unit Test"}`;
$("meta").textContent=`${GR[U.g]} ${subjName(U)} · ${U.s}`;
$("mRev").href=`?u=${encodeURIComponent(id)}&m=review`;$("mTest").href=`?u=${encodeURIComponent(id)}&m=test`;
if(hasSheet&&$("mSheet")){$("mSheet").hidden=false;$("mSheet").href=`?u=${encodeURIComponent(id)}&m=sheet`;}
$(mode==="review"?"mRev":mode==="sheet"?"mSheet":"mTest").classList.add("on");
const MC=U.mc.map(m=>({q:m[0],o:m.slice(1,5),ex:m[5]||""}));
const FIB=U.fib.map(f=>({s:f[0],a:f[1].split("|")}));
const BON={q:U.bonus[0],o:U.bonus.slice(1,5),ex:U.bonus[5]||""};
if(mode==="test")test();else if(mode==="sheet")sheet();else review();

/* ---------------- VOCABULARY SHEET (vocab tests) ----------------
   Students write each word to memorize it before the test. Saved on this device; can be printed. */
function vsheetHtml(){
  const W=U.words;
  const tts="speechSynthesis" in window;
  const say=(t,lbl)=>tts?`<button type="button" class="say" data-say="${esc(t)}" aria-label="${esc(lbl)}">🔊</button>`:"";
  return `<section class="card vsheet" id="vsheet"><div class="vhead"><h2>📝 Vocabulary Sheet</h2><p class="sub">Write each word 3 times and tell what it means in your own words. This helps you memorize the words before the test.${tts?" Tap 🔊 to hear a word or its meaning read out loud.":""}</p></div>
  <div class="who vwho"><label>Your name<input id="vname" type="text" autocomplete="name" placeholder="First and last name"></label>
    <label>Class hour<select id="vhour"><option value="">Choose…</option>${["1st","2nd","3rd","4th","5th","6th","7th","8th"].map(h=>`<option>${h}</option>`).join("")}</select></label></div>
  <div class="vtools row"><span class="sub" id="vcount"></span><button type="button" id="vprint">🖨️ Print this sheet</button><button type="button" id="vclear">Clear my writing</button></div>
  <ol class="vlist">${W.map((w,i)=>`<li class="vrow" id="vr${i}"><div class="vterm"><div class="vw"><b>${esc(w[0])}</b>${say(w[0],"Hear the word "+w[0])}</div><div class="vm"><span>${esc(w[1])}</span>${say(w[1],"Hear what "+w[0]+" means")}</div></div>
    <div class="vwrite"><span class="vl">Write the word 3 times</span><div class="v3">${[0,1,2].map(k=>`<input type="text" id="vw${i}_${k}" data-i="${i}" autocomplete="off" spellcheck="false" aria-label="Write ${esc(w[0])}, try ${k+1}">`).join("")}</div>
    <label class="vl" for="vo${i}">What it means, in my own words</label><input type="text" id="vo${i}" class="vown" autocomplete="off"></div></li>`).join("")}</ol></section>
  <section class="card vturn"><h2>Turn in my sheet</h2><p class="sub">When you finish, turn in your sheet so Mr. Walker can see your work.</p>
    <div class="row"><button type="button" class="pri" id="vsend">📤 Turn in my sheet</button></div><p class="msg" id="vmsg" aria-live="polite"></p></section>
  <section class="card"><div class="row"><a class="btnlink pri" href="?u=${encodeURIComponent(id)}&m=review">Practice in Review →</a><a class="btnlink" href="?u=${encodeURIComponent(id)}&m=test">Take the test →</a></div></section>`;
}
function vsheetWire(){
  const W=U.words,KEY="vocabSheet-"+id,box=$("vsheet");
  const done=()=>W.filter((w,i)=>[0,1,2].every(k=>norm($("vw"+i+"_"+k).value)===norm(w[0]))).length;
  const paint=i=>{[0,1,2].forEach(k=>{const e=$("vw"+i+"_"+k),v=norm(e.value);e.classList.toggle("vok",!!v&&v===norm(W[i][0]))});};
  const count=()=>{$("vcount").textContent=`${done()} of ${W.length} words written 3 times`;};
  try{const o=JSON.parse(localStorage.getItem(KEY)||"null");if(o)for(const k in o){const e=$(k);if(e)e.value=o[k]}}catch(e){}
  W.forEach((w,i)=>paint(i));count();
  box.addEventListener("input",e=>{e.stopPropagation();const t=e.target;if(t.dataset.i!==undefined)paint(+t.dataset.i);count();
    try{const o={};box.querySelectorAll(".vlist input").forEach(x=>{if(x.value)o[x.id]=x.value});localStorage.setItem(KEY,JSON.stringify(o))}catch(err){}});
  $("vclear").addEventListener("click",()=>{if(!confirmClear())return;box.querySelectorAll(".vlist input").forEach(x=>x.value="");W.forEach((w,i)=>paint(i));count();try{localStorage.removeItem(KEY)}catch(e){}});
  $("vprint").addEventListener("click",()=>{document.body.classList.add("ps");window.print();});
  window.addEventListener("afterprint",()=>document.body.classList.remove("ps"));
  // read aloud
  if("speechSynthesis" in window){
    let voice=null;const pick=()=>{const v=speechSynthesis.getVoices();voice=v.find(x=>/^en[-_]US/i.test(x.lang)&&/google|natural|samantha|aria|jenny/i.test(x.name))||v.find(x=>/^en[-_]US/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null};
    pick();speechSynthesis.addEventListener?.("voiceschanged",pick);
    box.addEventListener("click",e=>{const b=e.target.closest(".say");if(!b)return;speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(b.dataset.say);if(voice)u.voice=voice;u.lang=voice?voice.lang:"en-US";u.rate=.9;
      box.querySelectorAll(".say.on").forEach(x=>x.classList.remove("on"));b.classList.add("on");u.onend=u.onerror=()=>b.classList.remove("on");speechSynthesis.speak(u);});
  }
  // name and hour (shared with the tests)
  try{const ms=JSON.parse(localStorage.getItem("mwStudent")||"null");if(ms){$("vname").value=ms.name||"";$("vhour").value=ms.hour||"";}}catch(e){}
  const keepWho=()=>{try{const ms=JSON.parse(localStorage.getItem("mwStudent")||"{}")||{};ms.name=$("vname").value.trim();ms.hour=$("vhour").value;localStorage.setItem("mwStudent",JSON.stringify(ms))}catch(e){}};
  $("vname").addEventListener("change",keepWho);$("vhour").addEventListener("change",keepWho);
  // turn in
  const own=()=>W.filter((w,i)=>$("vo"+i).value.trim().length>=3).length;
  const ov=$("over"),msg=$("vmsg");
  async function send(){
    const nm=$("vname").value.trim(),hr=$("vhour").value,d=done(),o=own(),n=W.length;
    $("vsend").disabled=true;msg.className="msg";msg.textContent=window.RESULTS_URL?"Turning in your sheet…":"";
    const st=window.sendResult?await window.sendResult({id:"sheet:"+U.id,grade:U.subj==="geo"?U.g+" Geography":U.subj==="vocab"?U.g+" Vocab":U.g,test:U.t+" — Vocab Sheet",standards:U.s,name:nm,hour:hr,
      mc:d,fib:n,score:Math.round(100*(d+o)/(2*n)),missed:`${d} of ${n} words written 3 times; ${o} of ${n} meanings in own words`}):"off";
    msg.className="msg "+(st==="saved"?"ok":"");
    msg.textContent=st==="saved"?`✓ Your sheet was turned in for Mr. Walker (${d} of ${n} words, ${o} of ${n} meanings).`:st==="queued"?"Your sheet could not be sent right now. It will try again the next time you open a test or sheet.":"Turning in is off right now. Show your sheet to Mr. Walker.";
    $("vsend").disabled=false;$("vsend").textContent="📤 Turn in again";
  }
  $("vsend").addEventListener("click",()=>{
    const nm=$("vname").value.trim(),hr=$("vhour").value,d=done(),o=own(),n=W.length;
    $("yes").style.display="";$("no").textContent="Keep working";
    if(!nm||!hr){$("ovT").textContent="Add your name and hour";$("ovMsg").textContent="Type your name and pick your class hour at the top of the sheet first.";$("yes").style.display="none";$("no").textContent="OK";ov.style.display="grid";return}
    $("ovT").textContent="Turn in your sheet?";
    $("ovMsg").textContent=(d<n||o<n?`You have written ${d} of ${n} words 3 times and ${o} of ${n} meanings. `:"You finished every word. ")+"You can keep working and turn it in again later.";
    $("yes").textContent="Yes, turn it in";ov.style.display="grid";$("yes").focus();
  });
  $("no").addEventListener("click",()=>{ov.style.display="none";if(!$("vname").value.trim())$("vname").focus()});
  $("yes").addEventListener("click",()=>{ov.style.display="none";send()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")ov.style.display="none"});
  function confirmClear(){const b=$("vclear");if(b.dataset.sure){delete b.dataset.sure;b.textContent="Clear my writing";return true}b.dataset.sure="1";b.textContent="Tap again to clear";setTimeout(()=>{delete b.dataset.sure;b.textContent="Clear my writing"},3000);return false}
}

function sheet(){app.innerHTML=vsheetHtml();vsheetWire();}

/* ---------------- TEST MODE ---------------- */
function test(){
  const KEY="sciTest-"+id;let done=false;
  const optsHtml=(name,opts)=>shuffle(opts.map((t,i)=>({t,i}))).map(o=>`<label class="opt"><input type="radio" name="${name}" value="${o.i}"><span>${esc(o.t)}</span></label>`).join("");
  const bank=shuffle(FIB.map(f=>f.a[0]));
  const today=new Date().toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"});
  app.innerHTML=`<section class="card res" id="results" hidden aria-live="polite"></section>
  <section class="card"><div class="who">
    <label>Your name<input id="name" type="text" autocomplete="name" placeholder="First and last name"></label>
    <label>Class hour<select id="hour"><option value="">Choose…</option>${["1st","2nd","3rd","4th","5th","6th","7th","8th"].map(h=>`<option>${h}</option>`).join("")}</select></label>
    <label>Date<input type="text" value="${esc(today)}" readonly></label></div>
    <p class="sub" style="margin:12px 0 0">Multiple choice 60 pts · Fill in the blank 40 pts · Bonus +10 pts</p></section>
  <section class="card"><h2>Part A · Multiple choice</h2><p class="sub">Pick the best answer. 6 points each.</p>
    ${MC.map((m,i)=>`<fieldset id="mcf${i}"><legend><span class="q">${i+1}.</span><span>${esc(m.q)}</span></legend><div class="opts">${optsHtml("mc"+i,m.o)}</div></fieldset>`).join("")}</section>
  <section class="card"><h2>Part B · Fill in the blank</h2><p class="sub">Use the word bank. Each word is used once. Small spelling mistakes are forgiven. 8 points each.</p>
    <div class="bank" id="bank"><b>Word bank</b>${bank.map(w=>`<span class="chip" data-w="${esc(norm(w))}">${esc(w)}</span>`).join("")}</div>
    ${FIB.map((f,i)=>`<div class="fib" id="fr${i}"><label for="fb${i}"><b>${i+11}.</b> ${blankHtml(f.s)}</label><div class="r"><input type="text" id="fb${i}" autocomplete="off" spellcheck="false"><span class="mk" aria-hidden="true"></span></div></div>`).join("")}</section>
  <section class="card bonus"><h2>Bonus <span class="pill">+10 points</span></h2><p class="sub">Extra credit. Think it through.</p>
    <fieldset id="bonf"><legend><span class="q">B.</span><span>${esc(BON.q)}</span></legend><div class="opts">${optsHtml("bonus",BON.o)}</div></fieldset></section>`;
  $("bar").hidden=false;
  const radio=n=>{const r=document.querySelector(`input[name="${n}"]:checked`);return r?r.value:""};
  const TOTAL=MC.length+FIB.length+1;
  function update(){
    const used=new Set(FIB.map((f,i)=>norm($("fb"+i).value)).filter(Boolean));
    document.querySelectorAll("#bank .chip").forEach(c=>c.classList.toggle("used",used.has(c.dataset.w)));
    let n=0;MC.forEach((m,i)=>{if(radio("mc"+i))n++});FIB.forEach((f,i)=>{if($("fb"+i).value.trim())n++});if(radio("bonus"))n++;
    $("count").textContent=`${n} of ${TOTAL} answered`;$("fill").style.width=(n/TOTAL*100)+"%";return TOTAL-n;
  }
  function save(){if(done)return;try{const o={name:$("name").value,hour:$("hour").value,f:{},r:{}};
    FIB.forEach((f,i)=>o.f[i]=$("fb"+i).value);document.querySelectorAll("input[type=radio]:checked").forEach(r=>o.r[r.name]=r.value);
    localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
  try{const o=JSON.parse(localStorage.getItem(KEY)||"null");if(o){$("name").value=o.name||"";$("hour").value=o.hour||"";
    for(const i in o.f){const e=$("fb"+i);if(e)e.value=o.f[i]}
    for(const n in o.r){const r=document.querySelector(`input[name="${n}"][value="${o.r[n]}"]`);if(r)r.checked=true}}}catch(e){}
  try{const ms=JSON.parse(localStorage.getItem("mwStudent")||"null");if(ms){if(!$("name").value)$("name").value=ms.name||"";if(!$("hour").value)$("hour").value=ms.hour||"";}}catch(e){}
  update();
  app.addEventListener("input",()=>{update();save()});app.addEventListener("change",()=>{update();save()});
  function grade(){
    done=true;let mc=0,fb=0,bo=0;
    MC.forEach((m,i)=>{const ok=radio("mc"+i)==="0";if(ok)mc+=6;$("mcf"+i).classList.add(ok?"ok":"no")});
    FIB.forEach((f,i)=>{const ok=fibOk($("fb"+i).value,f.a);if(ok)fb+=8;$("fr"+i).classList.add(ok?"ok":"no")});
    const bok=radio("bonus")==="0";if(bok)bo=10;$("bonf").classList.add(bok?"ok":"no");
    app.querySelectorAll("input,select").forEach(e=>e.disabled=true);
    const base=mc+fb,tot=base+bo,nm=$("name").value.trim(),hr=$("hour").value;
    try{localStorage.setItem("mwStudent",JSON.stringify({name:nm,hour:hr,grade:U.g}))}catch(e){}
    const when=new Date().toLocaleString(undefined,{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"});
    const txt=`${GR[U.g]} ${subjName(U)}: ${U.t} Test (${U.s}) | ${nm} | ${hr} hour | Score: ${base}/100 + bonus ${bo} = ${tot} | Multiple choice ${mc}/60, Fill in the blank ${fb}/40, Bonus ${bo}/10 | Submitted ${when}`;
    const r=$("results");r.hidden=false;
    r.innerHTML=`<h2>${esc(nm)}, your test is graded</h2><p class="sub">${esc(hr)} hour · ${esc(U.t)} · submitted ${esc(when)}</p>
      <div class="big">${tot}<small> points (${base}/100${bo?" + 10 bonus":""})</small></div>
      <div class="brk"><div>Multiple choice<b>${mc}/60</b></div><div>Fill in the blank<b>${fb}/40</b></div><div>Bonus<b>${bo}/10</b></div></div>
      <p>Green ✓ marks are correct and red ✗ marks are wrong. Copy your results and turn them in the way your teacher asked.</p>
      <div class="row"><button class="pri" id="copy">Copy my results</button><a href="?u=${encodeURIComponent(id)}&m=review">Practice this unit in Review</a></div>
      <p class="msg" id="smsg" style="font-size:16px;font-weight:600"></p><p class="msg" id="cmsg"></p><textarea id="ctext" rows="3" readonly>${esc(txt)}</textarea>`;
    $("copy").addEventListener("click",()=>{navigator.clipboard.writeText(txt).then(()=>{$("cmsg").className="msg ok";$("cmsg").textContent="Copied! Paste it where your teacher asked."}).catch(()=>{$("ctext").style.display="block";$("ctext").select();$("cmsg").textContent="Copy did not work here. Select the text below and copy it."})});
    $("submit").disabled=true;$("submit").textContent="Submitted";
    try{localStorage.removeItem(KEY)}catch(e){}
    const miss=[];MC.forEach((m,i)=>{if(radio("mc"+i)!=="0")miss.push(i+1)});FIB.forEach((f,i)=>{if(!fibOk($("fb"+i).value,f.a))miss.push(i+11)});
    if(window.sendResult){$("smsg").textContent=window.RESULTS_URL?"Saving your score…":"";
      window.sendResult({id:U.id,grade:U.subj==="geo"?U.g+" Geography":U.subj==="vocab"?U.g+" Vocab":U.g,test:U.t,standards:U.s,name:nm,hour:hr,mc,fib:fb,bonus:bo,score:base,total:tot,missed:(miss.length?"#"+miss.join(", #"):"none")+(bok?"":"; bonus")})
      .then(st=>{const e=$("smsg");e.textContent=window.resultStatusText(st);e.className="msg "+(st==="saved"?"ok":"")});}
    r.scrollIntoView({behavior:"smooth"});
  }
  const ov=$("over");
  $("submit").addEventListener("click",()=>{
    if(done)return;
    if(!$("name").value.trim()||!$("hour").value){$("ovT").textContent="Add your name and hour";$("ovMsg").textContent="Type your name and pick your class hour at the top before you submit.";$("yes").style.display="none";$("no").textContent="OK";ov.style.display="grid";return}
    const left=update();$("ovT").textContent="Submit your test?";$("yes").style.display="";$("no").textContent="Keep working";
    $("ovMsg").textContent=(left?`You still have ${left} unanswered question${left>1?"s":""}. Blank answers are marked wrong. `:"")+"Once you submit, you cannot change your answers.";
    ov.style.display="grid";$("yes").focus();
  });
  $("no").addEventListener("click",()=>{ov.style.display="none";if(!$("name").value.trim())$("name").focus()});
  $("yes").addEventListener("click",()=>{ov.style.display="none";grade()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")ov.style.display="none"});
}

/* ---------------- REVIEW MODE ---------------- */
function review(){
  const all=[...shuffle(MC.map((m,i)=>({k:"mc",i,...m}))),...shuffle(FIB.map((f,i)=>({k:"fib",i,...f}))),{k:"bon",...BON}];
  let list=all,pos=0,right=0,missed=[];
  const bank=FIB.map(f=>f.a[0]);
  function show(){
    const it=list[pos];
    const head=`<div class="prog"><span>Question ${pos+1} of ${list.length}${it.k==="bon"?" · Challenge":""}</span><span class="tally"><span>✓ ${right}</span><span>✗ ${missed.length}</span></span></div>`;
    if(it.k==="fib"){
      app.innerHTML=`<section class="card rv">${head}<p class="q">${blankHtml(it.s)}</p>
        <div class="bank"><b>Word bank (tap a word or type it)</b>${shuffle(bank).map(w=>`<button class="chip" data-w="${esc(w)}">${esc(w)}</button>`).join("")}</div>
        <div class="row"><input id="ans" type="text" autocomplete="off" spellcheck="false" style="flex:1;min-width:200px" aria-label="Your answer"><button class="pri" id="chk">Check</button></div>
        <div class="fb" id="fb"></div></section>`;
      const inp=$("ans");inp.focus();
      app.querySelectorAll(".bank .chip").forEach(c=>c.addEventListener("click",()=>{inp.value=c.dataset.w;inp.focus()}));
      const check=()=>{if(!inp.value.trim()||inp.disabled)return;const ok=fibOk(inp.value,it.a);inp.disabled=true;$("chk").disabled=true;
        app.querySelectorAll(".bank .chip").forEach(c=>c.disabled=true);
        feedback(ok,ok?`The answer is “${it.a[0]}.”`:`The correct answer is “${it.a[0]}.”`)};
      $("chk").addEventListener("click",check);inp.addEventListener("keydown",e=>{if(e.key==="Enter")check()});
    }else{
      const opts=shuffle(it.o.map((t,i)=>({t,i})));
      app.innerHTML=`<section class="card rv${it.k==="bon"?" bonus":""}">${head}<p class="q">${esc(it.q)}</p>
        <div class="choices">${opts.map(o=>`<button data-i="${o.i}">${esc(o.t)}</button>`).join("")}</div><div class="fb" id="fb"></div></section>`;
      const bs=app.querySelectorAll(".choices button");
      bs.forEach(b=>b.addEventListener("click",()=>{const ok=b.dataset.i==="0";
        bs.forEach(x=>{x.disabled=true;if(x.dataset.i==="0")x.classList.add("right")});if(!ok)b.classList.add("wrong");
        feedback(ok,(ok?"":`The correct answer is “${it.o[0]}.” `)+it.ex)}));
      bs[0].focus();
    }
  }
  function feedback(ok,text){
    const it=list[pos];if(ok)right++;else missed.push(it);
    const f=$("fb");f.className="fb show "+(ok?"ok":"no");
    f.innerHTML=`<b>${ok?"Correct!":"Not quite."}</b>${esc(text)}<div class="row" style="margin-top:12px"><button class="pri" id="nx">${pos+1<list.length?"Next question":"See my results"}</button></div>`;
    $("nx").focus();$("nx").addEventListener("click",()=>{pos++;pos<list.length?show():end()});
  }
  function end(){
    const n=list.length;
    app.innerHTML=`<section class="card res"><h2>Review complete</h2><div class="big">${right}<small> of ${n} correct</small></div>
      <p>${missed.length?`You missed ${missed.length}. Practice those again until you get them all.`:"You got every one right. You are ready for the test!"}</p>
      <div class="row">${missed.length?`<button class="pri" id="again">Practice the ${missed.length} I missed</button>`:""}<button id="restart">Start over</button><a href="?u=${encodeURIComponent(id)}&m=test">Take the test →</a></div></section>`;
    if(missed.length)$("again").addEventListener("click",()=>{list=shuffle(missed);missed=[];pos=0;right=0;show()});
    $("restart").addEventListener("click",()=>{list=all;missed=[];pos=0;right=0;show()});
  }
  show();
}
}
}

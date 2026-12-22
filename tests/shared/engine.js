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
const SUBJ=u=>({geo:"Geography",ush:"U.S. History",vocab:"Science Vocabulary",ssvocab:"Social Studies Vocabulary",ela:"ELA",elavocab:"ELA Vocabulary",math:+u.g===8?"Pre-Algebra":"Math",mathvocab:"Math Vocabulary"}[u.subj]||"Science");
const subjName=SUBJ;

const P=new URLSearchParams(location.search);
const id=P.get("u"),mm=P.get("m"),FOCUS=(P.get("w")||"").split(",").filter(v=>/^\d+$/.test(v)).map(Number);
const U=(window.UNITS||[]).find(x=>x.id===id);
const app=$("app");
if(!U){document.title="Test not found";$("title").textContent="Test not found";app.innerHTML=`<div class="card"><h2>Test not found</h2><p>Go back to the <a href="../">Test Center</a> and pick a unit.</p></div>`;}
else{
const hasSheet=!!(U.words&&U.words.length);
const mode=mm==="review"?"review":mm==="sheet"&&hasSheet?"sheet":"test";
document.body.className=U.d;
document.title=`${U.t} ${mode==="review"?"Review":mode==="sheet"?"Vocab Sheet":"Test"}`;
$("title").textContent=`${U.t} · ${mode==="review"?"Review":mode==="sheet"?"Vocab Sheet":/vocab/.test(U.subj||"")?"Vocab Test":"Unit Test"}`;
$("meta").textContent=`${GR[U.g]} ${subjName(U)} · ${U.s}`;
if(/^(ela|elavocab|math|mathvocab)$/.test(U.subj||"")){const bk=document.querySelector("a.back"),A=/^ela/.test(U.subj)?"ela":"math";if(bk){bk.href="../../"+A+"/test-center/#"+(/vocab/.test(U.subj)?"vocab":"g"+U.g);bk.textContent="← "+(A==="ela"?"ELA":"Math")+" Test Center";}}
if(/^(geo|ush|ssvocab)$/.test(U.subj||"")){const bk=document.querySelector("a.back");if(bk){bk.href="../../geography/test-center/#"+(U.subj==="ssvocab"?"ssvocab":(U.subj==="ush"?"us":"geo")+U.g);bk.textContent="← Social Studies Test Center";}}
$("mRev").href=`?u=${encodeURIComponent(id)}&m=review`;$("mTest").href=`?u=${encodeURIComponent(id)}&m=test`;
if(hasSheet&&$("mSheet")){$("mSheet").hidden=false;$("mSheet").href=`?u=${encodeURIComponent(id)}&m=sheet`;}
$(mode==="review"?"mRev":mode==="sheet"?"mSheet":"mTest").classList.add("on");
const MC=U.mc.map(m=>({q:m[0],o:m.slice(1,5),ex:m[5]||""}));const ACN=window.MWACC&&MWACC.s.choices;if(ACN)MC.forEach(m=>{const k=[m.o[0],...m.o.slice(1).sort(()=>Math.random()-.5).slice(0,ACN-1)];m.o=k});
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
    const st=window.sendResult?await window.sendResult({id:"sheet:"+U.id,grade:U.g+({geo:" Geography",ush:" U.S. History",vocab:" Vocab",ssvocab:" SS Vocab",ela:" ELA",elavocab:" ELA Vocab",math:" Math",mathvocab:" Math Vocab"}[U.subj]||""),test:U.t+" — Vocab Sheet",standards:U.s,name:nm,hour:hr,
      mc:d,fib:n,score:Math.round(100*(d+o)/(2*n)),missed:`${d} of ${n} words written 3 times; ${o} of ${n} meanings in own words`}):"off";
    msg.className="msg "+(st==="saved"?"ok":"");
    msg.textContent=st==="saved"?`✓ Your sheet was turned in for Mr. Walker (${d} of ${n} words, ${o} of ${n} meanings).`:st==="queued"?"📶 No Wi-Fi right now. Your sheet is saved on this device and will send to Mr. Walker by itself when the Wi-Fi is back.":"Turning in is off right now. Show your sheet to Mr. Walker.";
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

function sheet(){
  const W=U.words,F=FOCUS.filter(i=>i<W.length);
  app.innerHTML=(F.length?`<section class="card vfocus"><h2>🎯 Words to practice</h2><p class="sub">These are the ${F.length} word${F.length>1?"s":""} you missed on the test. Write them, then practice them with the flashcards and matching game below.</p><div class="row"><a class="btnlink" href="?u=${encodeURIComponent(id)}&m=sheet">Show all ${W.length} words</a></div></section>`:"")+vsheetHtml();
  if(F.length)W.forEach((w,i)=>{if(!F.includes(i))$("vr"+i).hidden=true});
  vsheetWire();
  const P=F.length?F:W.map((w,i)=>i);
  $("vsheet").insertAdjacentHTML("afterend",pracHtml(P));pracWire(P);
}
/* ---------------- FLASHCARDS + MATCHING GAME ---------------- */
function pracHtml(P){
  return `<section class="card vprac" id="vprac"><h2>🎴 Practice the words</h2><p class="sub">Flip through flashcards, or race the clock to match each word to its meaning.</p>
  <div class="ptabs" role="tablist"><button type="button" role="tab" class="on" id="tFlash" aria-selected="true">Flashcards</button>${P.length>=2?`<button type="button" role="tab" id="tMatch" aria-selected="false">Matching game</button>`:""}</div>
  <div id="pFlash"><div class="fcwrap"><button type="button" class="fcard" id="fcard" aria-live="polite"></button></div>
    <div class="row fcnav"><button type="button" id="fPrev">← Back</button><span class="sub" id="fPos"></span><button type="button" class="pri" id="fNext">Next →</button></div>
    <div class="row fcopt"><button type="button" id="fShuf">🔀 Shuffle</button><button type="button" id="fSide">Show meanings first</button>${"speechSynthesis" in window?`<button type="button" id="fSay">🔊 Read card</button>`:""}<span class="sub">Tip: tap the card or press the space bar to flip it. Use the arrow keys to move.</span></div></div>
  <div id="pMatch" hidden><div class="row mhead"><span class="mstat" id="mTime">⏱ 0.0 s</span><span class="mstat" id="mMiss">Misses: 0</span><span class="mstat" id="mBest"></span><button type="button" id="mNew" style="margin-left:auto">New round</button></div>
    <p class="sub">Tap a word, then tap the meaning that goes with it.</p><div class="mgrid"><div id="mL" class="mcol"></div><div id="mR" class="mcol"></div></div><p class="msg" id="mMsg" aria-live="polite"></p></div></section>`;
}
function pracWire(P){
  const W=U.words;
  // flashcards
  let order=P.slice(),pos=0,flip=false,meanFirst=false;
  const card=$("fcard");
  const showCard=()=>{const w=W[order[pos]],front=meanFirst?w[1]:w[0],back=meanFirst?w[0]:w[1];
    card.classList.toggle("back",flip);card.classList.toggle("term",flip?meanFirst:!meanFirst);
    card.innerHTML=`<span class="fside">${flip?(meanFirst?"Word":"Meaning"):(meanFirst?"Meaning":"Word")}</span><span class="ftext">${esc(flip?back:front)}</span><span class="fhint">${flip?"Tap to flip back":"Tap to flip"}</span>`;
    card.setAttribute("aria-label",(flip?"Back of card: ":"Front of card: ")+(flip?back:front));
    $("fPos").textContent=`Card ${pos+1} of ${order.length}`;$("fPrev").disabled=pos===0;$("fNext").textContent=pos+1<order.length?"Next →":"Start over";};
  const go=d=>{if(d>0&&pos+1>=order.length)pos=0;else pos=Math.max(0,Math.min(order.length-1,pos+d));flip=false;showCard()};
  card.addEventListener("click",()=>{flip=!flip;showCard()});
  $("fPrev").addEventListener("click",()=>go(-1));$("fNext").addEventListener("click",()=>go(1));
  $("fShuf").addEventListener("click",()=>{order=shuffle(order);pos=0;flip=false;showCard()});
  $("fSide").addEventListener("click",()=>{meanFirst=!meanFirst;$("fSide").textContent=meanFirst?"Show words first":"Show meanings first";flip=false;showCard()});
  if($("fSay"))$("fSay").addEventListener("click",()=>{const w=W[order[pos]];const t=flip?(meanFirst?w[0]:w[1]):(meanFirst?w[1]:w[0]);speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=.9;speechSynthesis.speak(u)});
  document.addEventListener("keydown",e=>{if($("pFlash").hidden||/input|select|textarea/i.test((e.target.tagName||"")))return;
    if(e.key===" "&&e.target===card)return;
    if(e.key==="ArrowRight")go(1);else if(e.key==="ArrowLeft")go(-1);else if(e.key===" "&&e.target===document.body){e.preventDefault();flip=!flip;showCard()}});
  showCard();
  // tabs
  const tab=m=>{$("pFlash").hidden=m!=="f";$("pMatch").hidden=m!=="m";$("tFlash").classList.toggle("on",m==="f");$("tFlash").setAttribute("aria-selected",m==="f");
    if($("tMatch")){$("tMatch").classList.toggle("on",m==="m");$("tMatch").setAttribute("aria-selected",m==="m")}if(m==="m"&&!started)round();};
  $("tFlash").addEventListener("click",()=>tab("f"));if($("tMatch"))$("tMatch").addEventListener("click",()=>tab("m"));
  // matching
  let started=false,sel=null,left=0,miss=0,t0=0,timer=0,pool=[],bestKey="vMatchBest-"+id+(FOCUS.length?"-f":"");
  const best=()=>{try{return +localStorage.getItem(bestKey)||0}catch(e){return 0}};
  const showBest=()=>{const b=best();$("mBest").textContent=b?`Best: ${b.toFixed(1)} s`:""};
  function round(){
    started=true;clearInterval(timer);t0=0;miss=0;sel=null;$("mMsg").textContent="";$("mMsg").className="msg";
    if(pool.length<2)pool=shuffle(P.slice());const pick=pool.splice(0,Math.min(6,pool.length));if(pick.length<2&&P.length>=2){pool=shuffle(P.filter(i=>!pick.includes(i)));while(pick.length<Math.min(6,P.length)&&pool.length)pick.push(pool.shift())}
    left=pick.length;$("mTime").textContent="⏱ 0.0 s";$("mMiss").textContent="Misses: 0";showBest();
    $("mL").innerHTML=shuffle(pick).map(i=>`<button type="button" class="mb" data-k="${i}" data-s="w">${esc(W[i][0])}</button>`).join("");
    $("mR").innerHTML=shuffle(pick).map(i=>`<button type="button" class="mb mdef" data-k="${i}" data-s="m">${esc(W[i][1])}</button>`).join("");
  }
  $("pMatch").addEventListener("click",e=>{const b=e.target.closest(".mb");if(!b||b.disabled)return;
    if(!t0){t0=performance.now();timer=setInterval(()=>{$("mTime").textContent=`⏱ ${((performance.now()-t0)/1000).toFixed(1)} s`},100)}
    if(!sel||sel.dataset.s===b.dataset.s){if(sel)sel.classList.remove("sel");sel=b;b.classList.add("sel");return}
    const a=sel;sel=null;a.classList.remove("sel");
    if(a.dataset.k===b.dataset.k){[a,b].forEach(x=>{x.classList.add("done");x.disabled=true});left--;
      if(!left){clearInterval(timer);const t=(performance.now()-t0)/1000,old=best();$("mTime").textContent=`⏱ ${t.toFixed(1)} s`;const _=0,nb=!old||t<old;if(nb)try{localStorage.setItem(bestKey,t.toFixed(1))}catch(e){}
        showBest();$("mMsg").className="msg ok";$("mMsg").textContent=`🎉 All matched in ${t.toFixed(1)} seconds with ${miss} miss${miss===1?"":"es"}${nb&&old?". New best time!":"."} Press New round to play again.`;}}
    else{miss++;$("mMiss").textContent="Misses: "+miss;[a,b].forEach(x=>{x.classList.add("bad");setTimeout(()=>x.classList.remove("bad"),500)})}
  });
  $("mNew").addEventListener("click",round);
}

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
    $("count").textContent=`${n} of ${TOTAL} answered`+(n?" · ✓ Saved":"");$("count").title=n?"Your answers save on this device as you work":"";$("fill").style.width=(n/TOTAL*100)+"%";return TOTAL-n;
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
    try{const o=JSON.parse(localStorage.getItem("mwStudent")||"null"),keep=o&&o.stok&&window.MWSignIn&&MWSignIn.same(o.name,nm)&&o.hour===hr;localStorage.setItem("mwStudent",JSON.stringify(keep?o:{name:nm,hour:hr,grade:U.g}))}catch(e){}
    const when=new Date().toLocaleString(undefined,{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"});
    const txt=`${GR[U.g]} ${subjName(U)}: ${U.t} Test (${U.s}) | ${nm} | ${hr} hour | Score: ${base}/100 + bonus ${bo} = ${tot} | Multiple choice ${mc}/60, Fill in the blank ${fb}/40, Bonus ${bo}/10 | Submitted ${when}`;
    const r=$("results");r.hidden=false;
    r.innerHTML=`<h2>${esc(nm)}, your test is graded</h2><p class="sub">${esc(hr)} hour · ${esc(U.t)} · submitted ${esc(when)}</p>
      <div class="big">${tot}<small> points (${base}/100${bo?" + 10 bonus":""})</small></div>
      <div class="brk"><div>Multiple choice<b>${mc}/60</b></div><div>Fill in the blank<b>${fb}/40</b></div><div>Bonus<b>${bo}/10</b></div></div>
      <p>Green ✓ marks are correct and red ✗ marks are wrong. Copy your results and turn them in the way your teacher asked.</p>
      <div class="row"><button class="pri" id="copy">Copy my results</button><a href="?u=${encodeURIComponent(id)}&m=review">Practice this unit in Review</a></div>
      <p class="msg" id="smsg" style="font-size:16px;font-weight:600"></p><p class="msg" id="cmsg"></p><textarea id="ctext" rows="3" readonly>${esc(txt)}</textarea>`;
    if(U.words&&U.words.length){const mw=missedWords();if(mw.length){const W=U.words;
      r.insertAdjacentHTML("beforeend",`<div class="mwords"><h3>🎯 Words to practice</h3><p>You missed questions about these word${mw.length>1?"s":""}: ${mw.map(i=>`<b>${esc(W[i][0])}</b>`).join(", ")}.</p><a class="btnlink pri" href="?u=${encodeURIComponent(id)}&m=sheet&w=${mw.join(",")}">📝 Practice just these words</a></div>`);}}
    {const codes=String(U.s||"").split(/[,;]\s*/).map(x=>x.trim()).filter(Boolean);if(codes.length&&base<85)r.insertAdjacentHTML("beforeend",`<div class="mwords"><h3>📚 Standards to practice</h3><p>This test covers ${codes.length>1?"these standards":"this standard"}. Practice ${codes.length>1?"them":"it"} with a worksheet, lab, or review, then check My Progress to see your mastery grow.</p><div class="row">${codes.map(c=>`<a class="btnlink" href="/search/?q=${encodeURIComponent(c)}">${esc(c)}${window.MW_STDT&&MW_STDT[c]?" · "+esc(MW_STDT[c]):""}</a>`).join("")}<a class="btnlink" href="/labs/progress/?tab=std">My standards</a></div></div>`);}
    $("copy").addEventListener("click",()=>{navigator.clipboard.writeText(txt).then(()=>{$("cmsg").className="msg ok";$("cmsg").textContent="Copied! Paste it where your teacher asked."}).catch(()=>{$("ctext").style.display="block";$("ctext").select();$("cmsg").textContent="Copy did not work here. Select the text below and copy it."})});
    $("submit").disabled=true;$("submit").textContent="Submitted";
    try{localStorage.removeItem(KEY)}catch(e){}
    const miss=[];MC.forEach((m,i)=>{if(radio("mc"+i)!=="0")miss.push(i+1)});FIB.forEach((f,i)=>{if(!fibOk($("fb"+i).value,f.a))miss.push(i+11)});
    if(window.sendResult){$("smsg").textContent=window.RESULTS_URL?"Saving your score…":"";
      window.sendResult({id:U.id,grade:U.g+({geo:" Geography",ush:" U.S. History",vocab:" Vocab",ssvocab:" SS Vocab",ela:" ELA",elavocab:" ELA Vocab",math:" Math",mathvocab:" Math Vocab"}[U.subj]||""),test:U.t,standards:U.s,name:nm,hour:hr,mc,fib:fb,bonus:bo,score:base,total:tot,missed:(miss.length?"#"+miss.join(", #"):"none")+(bok?"":"; bonus")})
      .then(st=>{const e=$("smsg");e.textContent=window.resultStatusText(st);e.className="msg "+(st==="saved"?"ok":"")});}
    r.scrollIntoView({behavior:"smooth"});
  }
  function missedWords(){
    const W=U.words,nw=W.map(w=>norm(w[0].replace(/\s*\(.*?\)\s*/g," "))),out=new Set();
    const find=(ans,q)=>{const a=norm(ans);let k=nw.indexOf(a);if(k>=0)return k;
      const inc=t=>{let b=-1;nw.forEach((w,i)=>{if(w&&(" "+t+" ").includes(" "+w+" ")&&(b<0||w.length>nw[b].length))b=i});return b};
      k=inc(a);if(k>=0)return k;return inc(norm(q))};
    MC.forEach((m,i)=>{if(radio("mc"+i)!=="0"){const k=find(m.o[0],m.q);if(k>=0)out.add(k)}});
    FIB.forEach((f,i)=>{if(!fibOk($("fb"+i).value,f.a)){const k=find(f.a[0],f.s);if(k>=0)out.add(k)}});
    if(radio("bonus")!=="0"){const k=find(BON.o[0],BON.q);if(k>=0)out.add(k)}
    return [...out].sort((a,b)=>a-b);
  }
  const ov=$("over");
  $("submit").addEventListener("click",()=>{
    if(done)return;
    if(!$("name").value.trim()||!$("hour").value){$("ovT").textContent="Add your name and hour";$("ovMsg").textContent="Type your name and pick your class hour at the top before you submit.";$("yes").style.display="none";$("no").textContent="OK";ov.style.display="grid";return}
    const left=update();$("ovT").textContent="Submit your test?";$("yes").style.display="";$("no").textContent="Keep working";
    $("ovMsg").textContent=(left?`You still have ${left} unanswered question${left>1?"s":""}. Blank answers are marked wrong. `:"")+"Once you submit, you cannot change your answers.";
    if(left){const blank=[];MC.forEach((m,i)=>{if(!radio("mc"+i))blank.push(["mcf"+i,i+1])});FIB.forEach((f,i)=>{if(!$("fb"+i).value.trim())blank.push(["fr"+i,i+11])});if(!radio("bonus"))blank.push(["bonf","Bonus"]);
      const w=document.createElement("span");w.style.cssText="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;align-items:center";w.innerHTML=`<b style="width:100%">Go to a blank question:</b>`+blank.map(b=>`<button type="button" data-go="${b[0]}" style="min-width:48px">${b[1]}</button>`).join("");
      w.onclick=e=>{const b=e.target.closest("[data-go]");if(!b)return;ov.style.display="none";const el=$(b.dataset.go);el.scrollIntoView({block:"center",behavior:"smooth"});const f=el.querySelector("input");if(f)setTimeout(()=>f.focus({preventScroll:true}),300)};
      $("ovMsg").appendChild(w)}
    ov.style.display="grid";$(left?"no":"yes").focus();
  });
  $("no").addEventListener("click",()=>{ov.style.display="none";if(!$("name").value.trim())$("name").focus()});
  $("yes").addEventListener("click",()=>{ov.style.display="none";grade()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")ov.style.display="none"});
}

/* ---------------- REVIEW MODE ---------------- */
function review(){
  /* Review uses its own practice questions (tests/data/review/) when the unit has them, so the unit test stays new to students. */
  const RV=window.REVIEW&&window.REVIEW[id]||null;
  const RMC=RV?RV.mc.map(m=>({q:m[0],o:m.slice(1,5),ex:m[5]||""})):MC;if(RV&&ACN)RMC.forEach(m=>{m.o=[m.o[0],...m.o.slice(1).sort(()=>Math.random()-.5).slice(0,ACN-1)]});
  const RFIB=RV?RV.fib.map(f=>({s:f[0],a:f[1].split("|")})):FIB;
  const all=[...shuffle(RMC.map((m,i)=>({k:"mc",i,...m}))),...shuffle(RFIB.map((f,i)=>({k:"fib",i,...f}))),...(RV?[]:[{k:"bon",...BON}])];
  let list=all,pos=0,right=0,missed=[];
  const bank=RFIB.map(f=>f.a[0]);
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
        feedback(ok,(ok?"":`The correct answer is “${it.o[0]}.” `)+it.ex,ok||!window.MWExplain?"":MWExplain.wrong({q:it.q,answer:it.o[0],wrong:it.o.slice(1),why:it.ex,std:U.s,area:/^(geo|ush|ssvocab)$/.test(U.subj||"")?"ss":/^ela/.test(U.subj||"")?"ela":/^math/.test(U.subj||"")?"math":"sci",from:U.t+" review"}))}));
      bs[0].focus();
    }
  }
  function feedback(ok,text,box){
    const it=list[pos];if(ok)right++;else missed.push(it);
    const f=$("fb");f.className="fb show "+(ok?"ok":"no");
    f.innerHTML=`<b>${ok?"Correct!":"Not quite."}</b>${box||esc(text)}<div class="row" style="margin-top:12px"><button class="pri" id="nx">${pos+1<list.length?"Next question":"See my results"}</button></div>`;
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

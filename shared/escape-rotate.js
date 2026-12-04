/* Rotates escape-room questions so every game is different.
   A room page loads this file plus a bank, then calls escRotate(R) on its lock list (and again on restart).
   Bank format (window.ESC_BANK, all optional):
     mc:    [[question, RIGHT, wrong, wrong, wrong], ...]
     tf:    [[statement, true|false], ...]
     words: [[clue, "WORD"], ...]          (one word, 4-14 letters)
     seqs:  [[instructions, [first, ..., last], hint], ...]
   window.ESC_GEN (optional): function returning extra {mc,tf,seqs} made fresh each game (used by math rooms).
   window.UNITS (optional): Test Center units; their MC and one-word fill-in answers join the bank. */
(function(){
const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const scr=w=>{let s=w;for(let k=0;k<20&&s===w;k++)s=sh(w.split("")).join("");return s.split("").join(" ");};
function bank(){const B=window.ESC_BANK||{},o={mc:(B.mc||[]).slice(),tf:(B.tf||[]).slice(),words:(B.words||[]).slice(),seqs:(B.seqs||[]).slice()};
  (window.UNITS||[]).filter(u=>!window.ESC_UNITS||window.ESC_UNITS(u)).forEach(u=>{
    (u.mc||[]).forEach(m=>{if(m[1].length<70&&!/^(All|Both|None) of/i.test(m[1]))o.mc.push(m.slice(0,5));});
    (u.fib||[]).forEach(f=>{const a=f[1].split("|")[0];if(/^[a-z]{4,14}$/i.test(a))o.words.push([f[0].replace(/_{2,}/,"____"),a.toUpperCase()]);});
    const W=u.words||[];W.forEach(([w,d],i)=>{if(/^[a-z]{4,14}$/i.test(w))o.words.push([d,w.toUpperCase()]);if(W.length>2){o.tf.push([`<b>${w}</b>: ${d}`,true]);const x=W[(i+1+Math.floor(Math.random()*(W.length-1)))%W.length];if(x[0]!==w)o.tf.push([`<b>${w}</b>: ${x[1]}`,false]);}});});
  if(window.ESC_GEN){const g=window.ESC_GEN();["mc","tf","seqs"].forEach(k=>o[k]=o[k].concat(g[k]||[]));}
  if(o.tf.length<8)o.mc.forEach(m=>{o.tf.push([m[0]+" <b>Answer: "+m[1]+"</b>",true]);o.tf.push([m[0]+" <b>Answer: "+m[2+Math.floor(Math.random()*3)]+"</b>",false]);});
  return o;}
window.escRotate=function(R){window.__escR=R;
  if(!R.__orig)Object.defineProperty(R,"__orig",{value:R.map(r=>r)});
  const O=R.__orig,B=bank(),used=new Set();
  const take=(arr,n)=>{const out=[];for(const x of sh(arr)){const key=JSON.stringify(x[0]);if(used.has(key))continue;used.add(key);out.push(x);if(out.length===n)break;}return out.length===n?out:null;};
  O.forEach((orig,i)=>{let r=orig;
    if(window.ESC_ALWAYS||Math.random()<0.75){
      if(orig.type==="digits"){const qs=take(B.mc,3);if(qs){const items=qs.map(m=>{const opts=sh(m.slice(1,5));return{q:m[0],opts,ans:opts.indexOf(m[1])+1};});
        r={n:orig.n,type:"digits",sol:items.map(x=>x.ans),intro:"A keypad lock with 3 digits. Set each dial to the NUMBER (1–4) of the correct answer.",qs:items.map((x,k)=>`<b>Digit ${k+1}:</b> ${x.q}<br><span style="font-size:15px">${x.opts.map((o,j)=>`${j+1}) ${o}`).join(" &nbsp;·&nbsp; ")}</span>`),hint:"The first digit is "+items[0].ans+"."};}}
      if(orig.type==="word"){const w=take(B.words,1);if(w){const W=w[0][1].toUpperCase();r={n:orig.n,type:"word",sol:W,intro:"A word lock. Type the secret word.",qs:[w[0][0],"Scrambled letters: "+scr(W)],hint:`It starts with “${W[0]}” and has ${W.length} letters.`};}}
      if(orig.type==="arrows"){const t=take(B.tf,4);if(t)r={n:orig.n,type:"arrows",sol:t.map(x=>x[1]?"up":"down"),intro:"A direction lock. For each statement: ↑ if TRUE, ↓ if FALSE.",qs:t.map((x,k)=>`${k+1}. ${x[0]}`),hint:"Statement 1 is "+(t[0][1]?"TRUE.":"FALSE.")};}
      if(orig.type==="seq"&&B.seqs.length){const q=sh(B.seqs)[0];r={n:orig.n,type:"seq",sol:q[1].slice(),intro:"A sequence lock. "+q[0],qs:[],hint:q[2]||("Start with: "+q[1][0])};}
      if(orig.type==="letters"){const qs=take(B.mc,4);if(qs){const L="ABCD";const items=qs.map(m=>{const opts=sh(m.slice(1,5));return{q:m[0],opts,a:L[opts.indexOf(m[1])]};});
        r={n:orig.n,type:"letters",sol:items.map(x=>x.a),intro:"The final lock uses 4 letters. Answer each question; the letters of the right answers open the door.",qs:items.map(x=>[x.q,x.opts.map((o,j)=>`${L[j]}. ${o}`).join(" · ")]),hint:"The first letter is "+items[0].a+"."};}}
    }
    R[i]=r;});
  return R;};
})();

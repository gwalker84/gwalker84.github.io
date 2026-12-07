/* Builds a 9 Weeks or Semester test from worksheet questions. Shared by the student test page and the teacher answer key, so both always get the same questions. */
(function(){
function rng(seed){let h=1779033703^seed.length;for(const c of seed){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19}return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296}}
const shuf=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
window.buildBench=function(B,WS,seed){
  const r=rng(seed),S=B.standards;
  const pools=S.map(std=>{const ws=WS.filter(w=>w.std===std);
    return {mc:shuf(ws.flatMap(w=>w.mc.map((q,i)=>({k:"mc",std,q:q[0],a:q[1],o:q.slice(1),src:w.id+"m"+i}))),r),
            fb:shuf(ws.flatMap(w=>{const bank=w.fib.map(x=>x[1]).concat(w.bk||[]);return w.fib.map((q,i)=>({k:"fb",std,q:q[0],a:q[1],o:bank,src:w.id+"f"+i}))}),r)}});
  const CTX=/\b(the class|the passage|the students?|in the model|3d model|the model|trial \d|table \d|evidence \d|situation \d|layer [a-e]\b|wave [ab]\b|the cup|the egg|study \d|example \d|choice \d|generation \d|the graph|the data|this passage|the reading)\b/i;
  pools.forEach(p=>{["mc","fb"].forEach(k=>{p[k]=p[k].filter(q=>!CTX.test(q.q)).concat(p[k].filter(q=>CTX.test(q.q)))})});
  const take=(key,n)=>{const out=[];let i=0,guard=0;while(out.length<n&&guard<n*S.length+S.length){const p=pools[i%S.length][key];if(p.length)out.push(p.shift());i++;guard++}return out};
  const mc=shuf(take("mc",B.mc),r).map(q=>Object.assign(q,{o:shuf(q.o,r)}));
  const fb=shuf(take("fb",B.fib),r).map(q=>Object.assign(q,{o:shuf(q.o,r)}));
  return mc.concat(fb);
};
})();

/* Fresh math problems for the math escape rooms. Set window.MATH_GRADE before loading. */
(function(){
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const uniq=(right,ws)=>{const out=[];for(const w of ws){const s=String(w);if(s!==String(right)&&!out.includes(s))out.push(s);}let k=1;while(out.length<3){const s=String(typeof right==="number"?right+k*(k%2?1:-1)*2:right+"?"+k);if(!out.includes(s)&&s!==String(right))out.push(s);k++;}return out.slice(0,3);};
const mc=(q,r,ws)=>[q,String(r)].concat(uniq(r,ws));
const f2=x=>Number(x.toFixed(2));
const G={
5(){const o={mc:[],tf:[],seqs:[]};for(let i=0;i<6;i++){const a=ri(11,89)/10,b=ri(11,89)/10;o.mc.push(mc(`${a} + ${b} = ?`,f2(a+b),[f2(a+b+1),f2(a+b-0.1),f2(a+b+0.1)]));
  const n=ri(2,9),d=ri(2,9)/10;o.mc.push(mc(`${n} × ${d} = ?`,f2(n*d),[f2(n*d*10),f2(n+d),f2(n*d+0.1)]));
  const l=ri(2,9),w=ri(2,6),h=ri(2,5);o.mc.push(mc(`Volume of a ${l} × ${w} × ${h} box (cubic units)?`,l*w*h,[l+w+h,l*w,l*w*h+l]));
  const den=ri(5,12),x=ri(1,den-2),y=ri(1,den-x-1);o.mc.push(mc(`${x}/${den} + ${y}/${den} = ?`,`${x+y}/${den}`,[`${x+y}/${den*2}`,`${x*y}/${den}`,`${x+y+1}/${den}`]));
  const p=ri(10,99)/100,q=ri(1,9)/10;o.tf.push([`${p} > ${q}`,p>q]);const m=ri(2,9),k=ri(2,9);o.tf.push([`${m} × ${k} = ${m*k+(i%2?0:1)}`,i%2===1]);}
  for(let i=0;i<2;i++){const v=[...new Set(Array.from({length:5},()=>ri(1,99)/100))];while(v.length<5)v.push(ri(1,9)/10+0.005);const s=v.slice(0,5).sort((a,b)=>a-b);o.seqs.push(["Tap the decimals from LEAST to GREATEST.",s.map(String),"Compare the tenths place first."]);}
  return o;},
6(){const o={mc:[],tf:[],seqs:[]};for(let i=0;i<6;i++){const u=ri(2,9),n=ri(2,8);o.mc.push(mc(`${u*n} miles in ${n} hours. Miles per hour?`,u,[u*n,u+n,u*2]));
  const p=[10,20,25,50][ri(0,3)],b=ri(2,12)*20;o.mc.push(mc(`${p}% of ${b} = ?`,b*p/100,[p,b/p,b*p/10]));
  const x=ri(2,9),y=ri(2,9);o.mc.push(mc(`Evaluate 3x + ${y} when x = ${x}.`,3*x+y,[3+x+y,3*(x+y),x+y]));
  const d=[ri(1,9),ri(1,9),ri(1,9)];const s=d[0]+d[1]+d[2];const dd=[...d,3*Math.ceil(s/3)-s+ri(0,2)*3];const mean=(dd.reduce((a,b)=>a+b))/4;if(Number.isInteger(mean))o.mc.push(mc(`Mean of ${dd.join(", ")}?`,mean,[mean+1,mean-1,Math.max(...dd)]));
  const a=ri(-9,9),c=ri(-9,9);if(a!==c)o.tf.push([`${a} > ${c}`,a>c]);const r=ri(2,6);o.tf.push([`The ratio ${r}:${r*2} is equivalent to 1:2`,true]);o.tf.push([`|${-r}| = ${-r}`,false]);}
  for(let i=0;i<2;i++){const v=[...new Set(Array.from({length:8},()=>ri(-12,12)))].slice(0,5).sort((a,b)=>a-b);if(v.length===5)o.seqs.push(["Tap the integers from LEAST to GREATEST.",v.map(String),"Negative numbers farther from 0 are smaller."]);}
  return o;},
7(){const o={mc:[],tf:[],seqs:[]};for(let i=0;i<6;i++){const a=ri(-9,-1),b=ri(2,12);o.mc.push(mc(`${a} + ${b} = ?`,a+b,[a-b,-(a+b),b-a]));
  const x=ri(2,9),m=ri(2,5),c=ri(1,9);o.mc.push(mc(`Solve ${m}x + ${c} = ${m*x+c}.`,x,[x+1,m*x+c,x*m]));
  const bill=ri(2,8)*10,t=[10,15,20][ri(0,2)];o.mc.push(mc(`$${bill} meal with a ${t}% tip. Tip amount?`,"$"+f2(bill*t/100),["$"+t,"$"+f2(bill*t/10),"$"+f2(bill+t)]));
  const p=ri(1,5),tot=p+ri(2,6);o.mc.push(mc(`A bag has ${p} red and ${tot-p} blue marbles. P(red)?`,`${p}/${tot}`,[`${p}/${tot-p}`,`${tot-p}/${tot}`,`1/${tot}`]));
  const ang=ri(20,80);o.tf.push([`${ang}° and ${90-ang}° are complementary`,true]);o.tf.push([`${ang}° and ${180-ang+5}° are supplementary`,false]);const n=ri(2,9);o.tf.push([`(−${n}) × (−3) = ${3*n}`,true]);}
  for(let i=0;i<2;i++){const v=[...new Set([ri(-9,-1)/2,ri(-9,9)/4,ri(1,9)/2,ri(-5,5),0.75,-0.25])].slice(0,5).sort((a,b)=>a-b);if(v.length===5)o.seqs.push(["Tap the numbers from LEAST to GREATEST.",v.map(String),"Negatives come first."]);}
  return o;},
8(){const o={mc:[],tf:[],seqs:[]};for(let i=0;i<6;i++){const r=ri(4,15);o.mc.push(mc(`√${r*r} = ?`,r,[r*r/2,r+1,r*2]));
  const x1=ri(-4,2),y1=ri(-4,4),dx=ri(1,4),m=ri(-3,4);o.mc.push(mc(`Slope through (${x1}, ${y1}) and (${x1+dx}, ${y1+m*dx})?`,m,[-m,m*dx,dx]));
  const T=[[3,4,5],[5,12,13],[6,8,10],[8,15,17]][ri(0,3)];o.mc.push(mc(`Right triangle legs ${T[0]} and ${T[1]}. Hypotenuse?`,T[2],[T[0]+T[1],T[2]+1,T[2]-2]));
  const b=ri(2,5),e1=ri(2,4),e2=ri(2,4);o.mc.push(mc(`${b}^${e1} × ${b}^${e2} = ${b}^?`,e1+e2,[e1*e2,e1+e2+1,Math.abs(e1-e2)]));
  const k=ri(2,9);o.tf.push([`√${k*k} is rational`,true]);o.tf.push([`√${[2,3,5,7][ri(0,3)]} is rational`,false]);o.tf.push([`y = ${k}x + 1 has slope ${k}`,true]);}
  for(let i=0;i<2;i++){const v=[["√4",2],["√10",Math.sqrt(10)],["π",Math.PI],["2.5",2.5],["√2",Math.SQRT2],["1.5",1.5],["√20",Math.sqrt(20)]].sort(()=>Math.random()-.5).slice(0,5).sort((a,b)=>a[1]-b[1]);o.seqs.push(["Tap the numbers from LEAST to GREATEST.",v.map(x=>x[0]),"√2 ≈ 1.41, √10 ≈ 3.16, π ≈ 3.14."]);}
  return o;}};
window.ESC_GEN=()=>G[window.MATH_GRADE]();
})();

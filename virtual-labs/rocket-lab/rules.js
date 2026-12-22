/* Rocket Launch Lab: turn a design into numbers, fly it, and check the mission goals. Needs data.js and sim.js. */
"use strict";
(function(root){
const N=typeof module!=="undefined";
const D=N?require("./data.js"):{MISSIONS,DESIGN,MOTORS,DOCK,MA,WA,SA}, S=N?require("./sim.js"):{rlFly};
function pick(mi,k,id){return D.DESIGN[D.MISSIONS[mi].cats].find(c=>c.k===k).o.find(o=>o.id===id);}
/* Build: returns sim params plus numbers for the side panel */
function rlBuild(mi,d){
  const M=D.MISSIONS[mi],p=k=>pick(mi,k,d[k]);
  if(M.kind==="water"){
    const w=p("water"),ps=p("psi"),no=p("nose"),fi=p("fins");
    const dry=0.12+no.kg+fi.kg;
    return {r:{kind:"water",dry,Cd:no.cd+fi.cd,A:D.WA,tumble:!!fi.tumble,water:{L:w.L,psi:ps.psi},chute:0,wind:0},
      mass:dry+w.L,thrust:2*ps.psi*6895*3.46e-4,tumble:!!fi.tumble};
  }
  if(M.kind==="motor"){
    const bo=p("body"),no=p("nose"),fi=p("fins"),re=p("rec");
    let stages,payload=M.payload||0,pad=null,extra=0;
    if(M.cats==="stage"){const a=D.MOTORS[d.m1];stages=d.m2==="none"?[a]:[a,D.MOTORS[d.m2]];if(stages.length>1)extra=0.012;} /* coupler + second tube */
    else stages=[D.MOTORS[d.motor]];
    if(M.cats==="egg"){pad=p("pad");payload+=pad.kg;}
    const dry=bo.kg+no.kg+fi.kg+re.kg+payload+extra;
    const mass=dry+stages.reduce((a,s)=>a+s.case+s.prop,0);
    return {r:{kind:"motor",dry,Cd:no.cd+fi.cd+(M.payload?0.05:0),A:D.MA,tumble:!!fi.tumble,motor:{stages},chute:re.cda,wind:M.wind},
      mass,thrust:stages[0].F,tumble:!!fi.tumble,eggLim:pad?pad.lim:null,stages:stages.length};
  }
  if(M.kind==="engine"){
    const en=p("eng"),tk=p("tank"),no=p("nose"),st=p("steer");
    const dryT=10+3+tk.prop/10+en.eng*1.5+no.kg+st.kg;
    const cost=en.eng*8+tk.c+no.c+st.c;
    return {r:{kind:"engine",dry:dryT*1000,Cd:no.cd+st.cd+0.1,A:D.SA,tumble:!!st.tumble,engine:{F:en.eng*1e6,ve:2500,prop:tk.prop*1000},thin:true,chute:0},
      mass:(dryT+tk.prop)*1000,thrust:en.eng*1e6,tumble:!!st.tumble,cost};
  }
  return null;
}
/* Check goals for a finished flight: returns [{k,n,ok,val}] */
function rlCheck(mi,b,f){
  const M=D.MISSIONS[mi];
  return M.goals.map(g=>{
    let ok=false,val="";
    if(g.k==="alt"){ok=f.liftoff&&f.apogee>=(g.min||0)&&(g.max==null||f.apogee<=g.max)&&!b.tumble;val=f.apogee;}
    else if(g.k==="land"){ok=f.liftoff&&f.land<=g.max;val=f.land;}
    else if(g.k==="drift"){ok=f.liftoff&&Math.abs(f.drift)<=g.max;val=f.drift;}
    else if(g.k==="egg"){ok=f.liftoff&&f.land<=b.eggLim;val=f.land;}
    else if(g.k==="g"){ok=f.liftoff&&f.maxG<=g.max;val=f.maxG;}
    else if(g.k==="cost"){ok=b.cost<=g.max;val=b.cost;}
    return {k:g.k,n:g.n,ok,val};
  });
}
function rlRun(mi,d){const b=rlBuild(mi,d),f=S.rlFly(b.r);return {b,f,goals:rlCheck(mi,b,f)};}
/* Docking mission numbers */
function rlPush(d){const F=+d.force,t=+d.time,J=F*t;return {J,vBag:J/D.DOCK.bag,vAstro:J/D.DOCK.astro};}
function rlDock(d){const v=+d.speed,ring=D.DOCK.ring.find(r=>r.id===d.ring),m=D.DOCK.cap;
  const F=m*v*v/(2*ring.dist),tStop=2*ring.dist/v,vStation=m*v/(m+D.DOCK.station);
  const latch=v>=D.DOCK.latch&&!ring.bounce&&F<=D.DOCK.limit;
  return {v,ring,F,tStop,vStation,slow:v<D.DOCK.latch,bounce:ring.bounce,tooHard:F>D.DOCK.limit,latch};}
const api={rlBuild,rlCheck,rlRun,rlPush,rlDock};
if(N)module.exports=api;else Object.assign(root,api);
})(typeof window!=="undefined"?window:globalThis);

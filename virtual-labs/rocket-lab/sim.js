/* Rocket Launch Lab physics. One straight-up flight, worked out in small time steps.
   Forces each step: thrust (the exhaust's push back on the rocket), weight (m × g) and air drag (against the motion).
   Used by game.js in the browser; also runs in Node for testing. */
"use strict";
const RL_G=9.8, RL_RHO=1.2, RL_PATM=101325;
function rlRho(h,thin){return thin?RL_RHO*Math.exp(-h/8500):RL_RHO;}
/* r = {kind:'water'|'motor'|'engine', dry kg, Cd, A m², tumble bool,
        water: {L, psi}   motor: {stages:[{F,t,prop,case}]}  engine: {F,ve,prop}
        chute: CdA m² or 0, thin: bool, wind m/s}
   returns samples [{t,h,v,F,W,D,m,burn,chute,stage}] and summary */
function rlFly(r){
  const out={pts:[],apogee:0,vmax:0,tApogee:0,liftoff:true,land:0,tFlight:0,drift:0,burnTime:0,stageAt:null,maxF:0,maxG:0,m0:0,thrust0:0};
  let t=0,h=0,v=0,chuteOpen=false,stage=0;
  let m=r.dry;
  const Cd=r.Cd*(r.tumble?4:1);
  /* water rocket state */
  const VB=0.002,AN=3.46e-4;let Vw=0,Va0=0,P0=0;
  if(r.kind==="water"){Vw=r.water.L/1000;Va0=VB-Vw;P0=r.water.psi*6895;m+=Vw*1000;}
  let st=null,stT=0;
  if(r.kind==="motor"){r.motor.stages.forEach(s=>{m+=s.case+s.prop;});st=r.motor.stages[0];}
  let eProp=0;if(r.kind==="engine"){eProp=r.engine.prop;m+=eProp;}
  out.m0=m;
  const thrustNow=()=>{
    if(r.kind==="water"){if(Vw<=0)return 0;const Va=VB-Vw,Pg=(P0+RL_PATM)*Math.pow(Va0/Va,1.4)-RL_PATM;return Pg>0?2*Pg*AN:0;}
    if(r.kind==="motor"){return st&&stT<st.t?st.F:0;}
    if(r.kind==="engine"){return eProp>0?r.engine.F:0;}
    return 0;};
  out.thrust0=thrustNow();
  if(out.thrust0<=m*RL_G){out.liftoff=false;out.pts.push({t:0,h:0,v:0,F:out.thrust0,W:m*RL_G,D:0,m,burn:out.thrust0>0,chute:false,x:0});return out;}
  let x=0,lastRec=-1;
  for(let i=0;i<4e6;i++){
    const F=thrustNow(),burning=F>0;
    const dt=r.kind==="water"&&burning?0.0002:(r.kind==="engine"?0.05:0.002);
    const rho=rlRho(h,r.thin);
    let D=0.5*rho*Cd*r.A*v*v;
    if(chuteOpen)D+=0.5*rho*r.chute*v*v;
    const g=r.thin?RL_G*Math.pow(6371000/(6371000+h),2):RL_G;
    const W=m*g,Dsign=v>0?-1:1;
    const a=(F-W+Dsign*D)/m;
    /* record */
    if(t-lastRec>=(r.kind==="engine"?1:burning&&r.kind==="water"?0.002:burning?0.01:0.02)||i===0){out.pts.push({t,h,v,F,W,D,m,burn:burning,chute:chuteOpen,x,stage});lastRec=t;}
    if(F>out.maxF)out.maxF=F;
    if(burning){const gf=(F-D)/m/RL_G;if(gf>out.maxG)out.maxG=gf;}
    v+=a*dt;h+=v*dt;t+=dt;
    if(chuteOpen&&r.wind)x+=r.wind*dt;
    /* use up propellant */
    if(r.kind==="water"&&burning){const Va=VB-Vw,Pg=(P0+RL_PATM)*Math.pow(Va0/Va,1.4)-RL_PATM;const ve=Math.sqrt(Math.max(0,2*Pg/1000));const dV=AN*ve*dt;Vw=Math.max(0,Vw-dV);m-=dV*1000;out.burnTime=t;}
    if(r.kind==="motor"&&st){
      if(stT<st.t){const dm=st.prop/st.t*dt;m-=dm;stT+=dt;out.burnTime=t;}
      else if(stage+1<r.motor.stages.length){ /* drop the empty lower stage, light the next */
        m-=st.case;stage++;st=r.motor.stages[stage];stT=0;out.stageAt={t,h,v};}
    }
    if(r.kind==="engine"&&burning){const dm=r.engine.F/r.engine.ve*dt;eProp=Math.max(0,eProp-dm);m-=dm;out.burnTime=t;}
    if(h>out.apogee){out.apogee=h;out.tApogee=t;}
    if(v>out.vmax)out.vmax=v;
    if(!burning&&v<=0&&!chuteOpen&&h>0&&(r.chute>0)&&(!st||stage===r.motor.stages.length-1||r.kind!=="motor")){chuteOpen=true;}
    if(h<=0&&t>0.05){out.land=-v;h=0;break;}
    if(r.kind==="engine"&&t>4000)break;
  }
  out.tFlight=t;out.drift=x;
  out.pts.push({t,h:0,v,F:0,W:m*RL_G,D:0,m,burn:false,chute:chuteOpen,x,stage});
  return out;
}
if(typeof module!=="undefined")module.exports={rlFly,RL_G};

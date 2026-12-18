import {DT,CEILING,TAU} from '../core/constants.js'
import {approach,clamp,mix,orientation,smooth} from '../core/math.js'
import {floorAt,constrain} from '../core/basin.js'
export function fixedClock(){
 let debt=0
 return (elapsed,step)=>{
   debt+=Math.min(.25,Math.max(0,elapsed))
   while(debt+1e-10>=DT){step(DT);debt-=DT}
 }
}
export function pilot(pos=[0,0,12]){
 return {pos:[...pos],q:orientation(0),velocity:[0,14,0],heading:0,turn:0,pitch:0,bank:0,phase:0,
   speed:14,vertical:0,energy:1,charge:0,bend:0,flex:0,boost:0,skim:0,slip:0,
   rollTime:0,rollSide:0,rollSpark:0,streak:0,slow:0,breachAge:10,breach:[0,0,0,30],breachSpeed:0,
   stroke:0,tapped:false}
}
export function roll(w,side){
 if(w.rollTime>0)return false
 w.rollSide=side;w.rollTime=1.02;return true
}
export function simulate(w,input,dt,emit=()=>{}){
 const pos=w.pos,z=pos[2],wet=z<0
 const thrust=input.boost&&w.energy>.001
 const oldPitch=w.pitch
 w.breach[3]+=dt;w.breachAge+=dt
 w.turn=approach(w.turn,(input.turn||0)*(wet?1.49:1.31),6.4,dt)
 w.heading+=w.turn*dt
 w.pitch=approach(w.pitch,1.14*(input.pitch||0),wet?4.6:4.1,dt)
 w.bend=approach(w.bend,w.turn*.64,5,dt)
 w.flex=approach(w.flex,clamp((oldPitch-w.pitch)/dt*.34,-1,1),6,dt)
 let spin=0
 if(w.rollTime>0){
   w.rollTime=Math.max(0,w.rollTime-dt)
   spin=w.rollSide*TAU*smooth(1.02,0,w.rollTime)
   if(w.rollTime===0)emit('roll')
 }
 w.rollSpark=Math.sin(Math.PI*w.rollTime/1.02)
 w.bank=approach(w.bank,-.56*w.turn,5,dt)
 w.q=orientation(w.heading,w.pitch,w.bank+spin)
 const climb=Math.sin(w.pitch),dive=Math.max(0,-climb)
 const phase=w.phase
 w.phase+=dt*(1.34+.074*w.speed+.64*w.boost)
 const beat=Math.floor(w.phase/TAU)!==Math.floor(phase/TAU)
 if(beat)emit('stroke')
 if(thrust&&(!w.tapped||beat)&&Math.cos(w.phase)>.37)w.stroke=.42
 w.tapped=thrust;w.stroke=Math.max(0,w.stroke-dt)
 w.boost=approach(w.boost,thrust?1:0,5,dt)
 w.skim=approach(w.skim,!wet&&z<3.5?1:0,6,dt)
 w.energy=clamp(w.energy+dt*((thrust?-.25:.087)+w.skim*.45+w.slip*.09))
 const current=clamp(input.current||0)
 const cruise=input.brake?3.6:14+4.5*w.skim+10*current+2*w.slip
 const boost=w.boost*(w.stroke>0||thrust?1.25:1)
 const drag=wet?.42:.21
 const jet=current*(24-w.speed)*1.18
 const accel=wet?6.5*dive:8.8*dive-2.2*Math.max(0,climb)
 w.speed=clamp(w.speed+dt*((cruise-w.speed)*(input.brake?2.2:drag)+Math.max(0,jet)+accel+boost*9.4),3,38)
 if(wet){
   w.charge=clamp(w.charge+dt*clamp(-z/50)*w.speed*.032)
   w.vertical=approach(w.vertical,1.8*(1-dive)/2,2,dt)
 }else{
   const lift=5.8*clamp(w.speed/14)*(1-.26*Math.max(0,climb))
   const gravity=current>.55?0:5.8
   w.vertical+=dt*((lift-gravity)*(1-current)-w.vertical*(w.vertical>0?.64:1.5))
 }
 const h=w.speed*Math.cos(w.pitch)
 w.velocity=[h*Math.sin(w.heading),h*Math.cos(w.heading),clamp(w.speed*climb+w.vertical,-38,49)]
 for(let i=0;i<3;i++)pos[i]+=dt*w.velocity[i]
 if(wet&&pos[2]>=0&&w.velocity[2]>3.5){
   const c=w.charge
   w.vertical+=(4.5+14*c)*clamp(climb,.25,1)
   w.speed=Math.min(38,w.speed+8*c)
   w.slow=c>.5?.085:0;w.breachAge=0;w.breach=[pos[0],pos[1],w.heading,0]
   w.breachSpeed=w.speed;w.charge=0
   emit('breach',c)
 }
 if(!wet&&pos[2]<0)emit('plunge')
 constrain(pos)
 const floor=floorAt(pos[0],pos[1])+3.4
 if(pos[2]<floor){
   pos[2]=floor;w.vertical=Math.max(0,w.vertical);w.velocity[2]=Math.max(0,w.velocity[2])
 }
 if(pos[2]>CEILING){pos[2]=CEILING;w.vertical=Math.min(0,w.vertical)}
}
export function timeFactor(w,dt){
 const scale=mix(1,.45,w.slow/.085)
 w.slow=Math.max(0,w.slow-dt)
 return scale
}

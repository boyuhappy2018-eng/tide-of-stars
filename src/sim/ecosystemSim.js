import {GROVE_RADIUS,SONAR_MAX_RADIUS,SONAR_SPEED} from '../core/constants.js'
import {distance,sub,add,scale,lerp,clamp,rotate,approach} from '../core/math.js'
import {floorAt} from '../core/basin.js'
export function sonarRadius(age){
 return age>=0&&age<=SONAR_MAX_RADIUS/SONAR_SPEED?Math.min(SONAR_MAX_RADIUS,age*SONAR_SPEED):0
}
export const reached=(pos,sonar)=>sonar[3]>0&&distance(pos,sonar)<=Math.min(SONAR_MAX_RADIUS,sonar[3])
function rand(x,y,z){
 let h=Math.imul(x,1911520717)^Math.imul(y,1481932313)^Math.imul(z+1,837731)
 h=Math.imul(h^(h>>>16),2246822519)
 return ((h^(h>>>13))>>>0)/4294967296
}
export function grove(x,y){
 const cx=26*(x+rand(x,y,1)),cy=26*(y+rand(x,y,2))
 const z=Math.max(floorAt(cx,cy)+6,-6-rand(x,y,3)*32)
 if(z>-3)return null
 return {pos:[cx,cy,z],seed:rand(x,y,4),last:-20}
}
export function touchBell(w,bell,sonar,time){
 if(time-bell.last<3.2)return false
 if(distance(w.pos,bell.pos)>GROVE_RADIUS&&!reached(bell.pos,sonar))return false
 bell.last=time
 w.vertical+=6;w.charge=clamp(w.charge+.25)
 return true
}
export function ecosystem(){
 const cells=new Map()
 const pod=[]
 let center='',nearby=[]
 function updateCells(w){
   const x=Math.floor(w.pos[0]/26),y=Math.floor(w.pos[1]/26)
   if(x+','+y===center)return
   center=x+','+y;nearby=[]
   for(let i=x-3;i<=x+3;i++)for(let j=y-3;j<=y+3;j++){
     const key=i+','+j
     if(!cells.has(key))cells.set(key,grove(i,j))
     const bell=cells.get(key)
     if(bell)nearby.push(bell)
   }
 }
 return {
   summon(w){
     if(pod.length)return
     for(const sign of [-1,1])pod.push({pos:add(w.pos,rotate(w.q,[-15,sign*13,-3])),q:w.q,sign,phase:w.phase})
   },
   step(w,sonar,time,dt,flare,emit){
     updateCells(w)
     if(w.pos[2]<30)for(const bell of nearby){
       if(touchBell(w,bell,sonar,time))emit('bloom',bell.pos)
     }
     for(const calf of pod){
       const j=calf.sign,a=time*1.42+j*1.6
       const leap=w.breachAge<1.65
       const play=flare*Math.sin(time*4+j)*5
       const goal=add(w.pos,rotate(w.q,[leap?-1:-4.7+1.83*Math.sin(a)+play,j*(7.4+1.1*Math.cos(a))+play,.82*Math.sin(a*2)+play]))
       calf.pos=lerp(calf.pos,goal,1-Math.exp(-dt*(leap?12:5)))
       calf.pos[2]=Math.max(floorAt(...calf.pos)+1.8,calf.pos[2])
       calf.phase=w.phase*1.22+j;calf.q=w.q;calf.bend=w.bend;calf.flex=w.flex;calf.boost=w.boost
     }
     w.slip=approach(w.slip,pod.length===2&&pod.every(c=>distance(w.pos,c.pos)<15)?1:0,3,dt)
   },
   present(s){
     s.pod=pod;s.podBonus=s.whale.slip
     s.jellies=[]
     for(const b of nearby)if(distance(s.camera.pos,b.pos)<76){
       s.jellies.push(...b.pos,b.seed,Math.exp(-1.55*(s.time-b.last)))
     }
   }
 }
}

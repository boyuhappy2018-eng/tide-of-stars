import {lookAt,orientation} from './math.js'
export function baseScene(){
 return {whale:{pos:[0,0,7],q:orientation(0),speed:12,phase:2.2,bend:0,flex:0,boost:0},
   rings:[.075,.64,1.1,.23],awake:[0,0,0,0],time:12,sonar:[0,0,0,0],breach:[0,0,0,30],burst:[0,0,0,30]}
}
export function coverScene(aspect,time=0,orbit=0,tilt=0){
 const s=baseScene(),wide=aspect>1.19
 const x=wide?-5.85:-2.1
 const dist=wide?21.8:21.2/Math.min(1,aspect*1.2)
 s.cover=true;s.dial=[0,40,10.5,14.5]
 s.whale.pos=[-2.31,0,4.46+.21*Math.sin(time*.92)];s.whale.q=orientation(1.71,.681+.035*Math.sin(time),-.324)
 s.whale.phase=1.7+time*1.21
 s.time=13.54+time
 s.rings[1]+=time*.038;s.rings[2]-=time*.062
 s.breach=[-4.4,0,1.72,2.6+.38*Math.sin(time*.83)];s.breachSpeed=11.5
 s.camera=lookAt([x+dist*Math.sin(orbit),-dist*Math.cos(orbit),2.15+tilt],[x,0,wide?4.8:3.7],wide?.794:1.05,.019)
 return s
}

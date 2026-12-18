import {lookAt,rotate,add,orientation,approach,clamp,deltaAngle,length,sub} from '../core/math.js'
import {floorAt} from '../core/basin.js'
export function crown(w){
 return add(w.pos,rotate(w.q,[3.25,0,2.35+.075*Math.sin((w.phase+.39*3.25)*1.17)]))
}
function compose(a,b){
 const [x,y,z,h]=a,[i,j,k,l]=b
 return [h*i+x*l+y*k-z*j,h*j+y*l+z*i-x*k,h*k+z*l+x*j-y*i,h*l-x*i-y*j-z*k]
}
export function cameraRig(){
 return {zoom:0,view:0,yaw:0,pitch:0,fov:.87,look:[0,0],orbit:0,tilt:.24,range:22,photoFov:.86}
}
export function frame(r,w,dt,aspect,photo=false){
 const extra=clamp(1.12-aspect,0,.72)
 const yaw=r.look[0],pitch=r.look[1]
 if(photo){
   const q=orientation(r.orbit,r.tilt)
   const pos=add(w.pos,rotate(q,[r.range,0,0]))
   return lookAt(pos,w.pos,r.photoFov)
 }
 const jump=Math.exp(-1.28*w.breachAge)
 r.yaw+=deltaAngle(r.yaw,w.heading)*(1-Math.exp(-6.5*dt))
 r.pitch=approach(r.pitch,w.pitch,6.5,dt)
 r.fov=approach(r.fov,.81+.19*clamp((w.speed-12)/26)+.083*w.boost+.112*jump,4,dt)
 if(r.view===1){
   return {pos:crown(w),q:compose(w.q,orientation(Math.PI/2+yaw,pitch)),vfov:r.fov+.21+extra*.33,first:true}
 }
 const wing=r.view===2
 const span=(wing?23:18.8)+extra*13+r.zoom+jump*4.6
 const orbit=orientation(r.yaw+yaw+(wing?1.31:0),(wing?0:r.pitch*.83)+pitch)
 const pos=add(w.pos,rotate(orbit,[-span,0,wing?3.15:4.21]))
 pos[2]=Math.max(floorAt(pos[0],pos[1])+1.7,pos[2])
 const focus=add(w.pos,rotate(orbit,[wing?0:4.2,0,wing?.42:1.95]))
 return lookAt(pos,focus,r.fov+extra*.38,w.bank*.16)
}
export function enterPhoto(r,w,cam){
 const [x,y,z]=sub(cam.pos,w.pos)
 r.orbit=Math.atan2(x,y);r.tilt=Math.atan2(z,Math.hypot(x,y));r.range=Math.max(14,length([x,y,z]))
 r.photoFov=cam.vfov
}

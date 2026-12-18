import {NEAR,FAR} from './constants.js'
export const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
export const mix=(a,b,f)=>a+(b-a)*f
export const smooth=(a,b,x)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
export const approach=(a,b,rate,dt)=>mix(b,a,Math.exp(-dt*rate))
export const deltaAngle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const scale=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const length=a=>Math.hypot(a[0],a[1],a[2])
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export const unit=a=>scale(a,1/(length(a)||1))
export const lerp=(a,b,f)=>add(a,scale(sub(b,a),f))
export function orientation(heading,pitch=0,bank=0){
  const h=(Math.PI/2-heading)*.5,p=-pitch*.5,r=bank*.5
  const {cos,sin}=Math
  return [sin(r)*cos(p)*cos(h)-cos(r)*sin(p)*sin(h),
    cos(r)*sin(p)*cos(h)+sin(r)*cos(p)*sin(h),
    cos(r)*cos(p)*sin(h)-sin(r)*sin(p)*cos(h),
    cos(r)*cos(p)*cos(h)+sin(r)*sin(p)*sin(h)]
}
export function rotate(q,v){
  const twice=scale(cross(q,v),2)
  return add(add(v,scale(twice,q[3])),cross(q,twice))
}
export function lookAt(pos,target,vfov=.85,roll=0){
  const [x,y,z]=sub(target,pos)
  return {pos,q:orientation(Math.atan2(x,y),Math.atan2(z,Math.hypot(x,y)),roll),vfov}
}
export function multiply(a,b,out=new Float32Array(16)){
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)
    out[i*4+j]=a[j]*b[i*4]+a[j+4]*b[i*4+1]+a[j+8]*b[i*4+2]+a[j+12]*b[i*4+3]
  return out
}
export function matrices({pos,q,vfov,tile},aspect){
  // Local +X is forward, -Y is camera-right. No cross with world-up at the poles.
  const right=rotate(q,[0,-1,0]),up=rotate(q,[0,0,1]),back=rotate(q,[-1,0,0])
  const view=[right[0],up[0],back[0],0,right[1],up[1],back[1],0,right[2],up[2],back[2],0,-dot(right,pos),-dot(up,pos),-dot(back,pos),1]
  const inverseView=[...right,0,...up,0,...back,0,...pos,1]
  const [sx,sy,cx,cy]=tile||[1,1,0,0]
  const fy=sy/Math.tan(vfov/2),fx=fy/aspect,a=(FAR+NEAR)/(NEAR-FAR),b=2*FAR*NEAR/(NEAR-FAR)
  const proj=[fx,0,0,0,0,fy,0,0,cx,cy,a,-1,0,0,b,0]
  const inverseProj=[1/fx,0,0,0,0,1/fy,0,0,0,0,0,1/b,cx/fx,cy/fy,-1,a/b]
  return {view,proj,vp:multiply(proj,view),inverse:multiply(inverseView,inverseProj)}
}

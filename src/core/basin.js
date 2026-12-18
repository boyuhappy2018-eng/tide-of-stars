import {mix,smooth,clamp} from './math.js'
import {ARCHES,SEA_FLOOR} from './constants.js'
// Same lattice and cubic interpolation as the GPU height bake. No framebuffer readback.
export const lattice=new Uint8Array(256*256*4)
let seed=417
for(let i=0;i<lattice.length;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;lattice[i]=seed>>>24}
function point(i,j){return lattice[((i&255)+256*(j&255))*4]/255}
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j)
 return mix(mix(point(i,j),point(i+1,j),u),mix(point(i,j+1),point(i+1,j+1),u),v)
}
function height(x,y){
 let u=.015*x,v=.015*y,ridge=0,amp=.71
 for(let j=0;j<6;j++){
   const a=1-Math.abs(noise(u,v)*2-1)
   ridge+=amp*a*a;amp*=.53
   const prev=u
   u=1.6*u-1.2*v+14.52;v=1.2*prev+1.6*v+14.52
 }
 const border=Math.max((Math.abs(x)-56*Math.sin(.012*y)-51*noise(.011*x,.011*y))*.95,
    (Math.abs(y-550)-485)*smooth(15,305,Math.abs(x)))
 const canyon=Math.sin(.035*x+.85*Math.sin(.019*y))
 return mix(-54+(.45+.55*canyon*canyon)*(12*ridge+9*noise(.026*x,.026*y)),
   18+(58+132*noise(.006*x,.006*y))*ridge,smooth(231,365,border))
}
const heights=new Map()
function vertex(i,j){
 const key=i+j*1024
 if(!heights.has(key)){
   let z=0
   for(const a of [-2,2])for(const b of [-2,2])z+=.25*height(i*4+a,j*4+550+b)
   heights.set(key,z)
 }
 return heights.get(key)
}
export function floorAt(x,y){
 const i=Math.floor(x/4),j=Math.floor((y-550)/4)
 const a=x/4-i,b=(y-550)/4-j
 const z=a+b<=1?vertex(i,j)*(1-a-b)+a*vertex(i+1,j)+b*vertex(i,j+1):
   vertex(i+1,j+1)*(a+b-1)+(1-a)*vertex(i,j+1)+(1-b)*vertex(i+1,j)
 return Math.max(SEA_FLOOR,z)
}
export function constrain(pos){
 pos[0]=clamp(pos[0],-775,775);pos[1]=clamp(pos[1],-395,1480)
 for(const [x,y,angle] of ARCHES){
   const dx=pos[0]-x,dy=pos[1]-y
   if(Math.abs(dx)>65||Math.abs(dy)>65||pos[2]<-9)continue
   const c=Math.cos(angle),s=Math.sin(angle),u=dx*c+dy*s,v=-dx*s+dy*c,w=(pos[2]+5)/1.09
   const k=42/(Math.hypot(u,w)||1)
   const dist=Math.hypot(u*(1-k),v,w*(1-k))
   if(dist>0&&dist<16){
     const f=16/dist-1
     pos[0]+=f*(c*u*(1-k)-s*v);pos[1]+=f*(s*u*(1-k)+c*v);pos[2]+=f*w*(1-k)*1.09
   }
 }
}
// Governs which side of the interface the camera sees. Matches sea.vert.
const waves=[[.8,.6,22,.29,1.62],[-.6,.8,13,.176,2.18],[.28,-.96,6.8,.091,2.9],[-.96,-.28,3.45,.052,3.74],[.6,.8,1.75,.025,5.73]]
export function waveHeight(x,y,t){
 let dx=0,dy=0,z=0
 for(const [a,b,len,amp,speed] of waves){
   const q=.44*amp*Math.cos(Math.PI*2/len*(x*a+y*b)-speed*t)
   dx+=a*q;dy+=b*q
 }
 for(const [a,b,len,amp,speed] of waves)z+=amp*Math.sin(Math.PI*2/len*((x-dx)*a+(y-dy)*b)-speed*t)
 return z
}

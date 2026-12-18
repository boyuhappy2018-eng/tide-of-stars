import {load,save} from '../core/storage.js'
import {clamp} from '../core/math.js'
const stride=7
export function recorder(){
 const data=[]
 return {
   push(w,time){
     if(data.length>=15*1200*stride||time*15<data.length/stride)return
     data.push(...w.pos.map(x=>Math.round(x*20)),...w.q.map(x=>Math.round(x*32767)))
   },
   finish(duration,pure){
     if(duration>=1200||duration>=(load('best')?.time||Infinity))return false
     const bytes=new Uint8Array(new Int16Array(data).buffer)
     let binary=''
     for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
     return save('best',{time:duration,pure,track:btoa(binary)})
   }
 }
}
export function playGhost(best=load('best')){
 if(!best?.track)return ()=>null
 let data
 try{data=new Int16Array(Uint8Array.from(atob(best.track),c=>c.charCodeAt(0)).buffer)}catch{return ()=>null}
 const last=Math.floor(data.length/stride)-1
 return time=>{
   const index=time*15,i=Math.floor(index),u=index-i
   if(i>=last||i<0)return null
   const at=(offset,k)=>data[clamp(i+offset,0,last)*stride+k]
   const pos=[0,1,2].map(k=>{
     const a=at(-1,k),b=at(0,k),c=at(1,k),d=at(2,k)
     return (2*b+u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*b-a-3*c+d))))/40
   })
   const components=[3,4,5,6]
   const sign=components.reduce((n,k)=>n+at(0,k)*at(1,k),0)<0?-1:1
   const q=components.map(k=>(1-u)*at(0,k)+u*at(1,k)*sign)
   const mag=Math.hypot(...q)||1
   return {pos,q:q.map(x=>x/mag),phase:time*2.8}
 }
}

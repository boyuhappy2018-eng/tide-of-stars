import {load,save} from '../core/storage.js'
import {add,distance,rotate,unit,scale} from '../core/math.js'
import {line} from './worldSim.js'
import {download} from '../render/photoExport.js'
const valid=strokes=>Array.isArray(strokes)&&strokes.every(stroke=>Array.isArray(stroke)&&stroke.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)))
export function studio(){
 let strokes=load('sky',[]),current=null,dirty=false
 if(!valid(strokes))strokes=[]
 try{
   if(location.hash.startsWith('#sky=')){
     const shared=JSON.parse(atob(location.hash.slice(5)))
     if(valid(shared))strokes=strokes.concat(shared)
   }
 }catch{}
 function finish(){current=null;dirty=false;return save('sky',strokes)}
 function place(p,threshold){
   if(!current){current=[];strokes.push(current)}
   if(current.length&&distance(current.at(-1),p)<threshold)return
   current.push(p.map(x=>Math.round(x*100)/100));dirty=true
 }
 function paint(e,camera,depth){
   const f=Math.tan(camera.vfov/2)
   const ray=rotate(camera.q,unit([1,-f*(2*e.clientX-innerWidth)/innerHeight,f*(1-2*e.clientY/innerHeight)]))
   place(add(camera.pos,scale(ray,depth)),depth*.006)
 }
 return {
   finish,paint,
   trail(w){place(add(w.pos,rotate(w.q,[-7.42,0,0])),1.4)},
   undo(){strokes.pop();finish()},
   clear(){strokes=[];finish()},
   json(){download(new Blob([JSON.stringify(strokes)],{type:'application/json'}),'星潮-星图.json')},
   async share(){
     const url=location.href.split('#')[0]+'#sky='+btoa(JSON.stringify(strokes))
     await navigator.clipboard.writeText(url)
   },
   present(s){
     for(const stroke of strokes)stroke.forEach((point,i)=>{
       if(i)line(s,stroke[i-1],point,[1,.49,.16],1.24,5,i*2)
       if(i%6===0||i===stroke.length-1)s.motes.push(...point,1.36,1,.69,.24,2.2)
     })
     if(dirty&&Math.floor(s.time*60)%120===0)save('sky',strokes)
   }
 }
}

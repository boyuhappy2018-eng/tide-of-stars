import {asset} from './assets.js'
import {baseScene} from './scenes.js'
import {orientation,lookAt,mix} from './math.js'
export async function prologue(){
 const [data,sound]=await Promise.all([asset('cameras.bin'),asset('score.m4a')])
 const frames=new Float32Array(data)
 const url=URL.createObjectURL(new Blob([sound],{type:'audio/mp4'}))
 const audio=new Audio(url)
 const scene=baseScene();scene.dial=[0,40,10.5,14.5]
 return {
   audio,
   dispose(){audio.pause();URL.revokeObjectURL(url)},
   frame(t,aspect){
     const k=Math.min(frames.length/16-2,Math.floor(t*48))
     const a=Array.from({length:16},(_,j)=>mix(frames[k*16+j],frames[k*16+16+j],t*48%1))
     scene.camera=lookAt(a.slice(0,3),a.slice(4,7),2*Math.atan(a[3]/Math.max(1,aspect)),a[7])
     Object.assign(scene.whale,{pos:a.slice(8,11),q:orientation(Math.PI/2-a[13],a[11],a[12]),phase:t*1.72})
     scene.rings=[.12*t,-.062*t,.04*t,-.047*t];scene.time=t
     scene.breach=[-4,0,1.45,t>9.86?t-9.86:30];scene.breachSpeed=12
     scene.climax=Math.exp(-Math.abs(t-21.8))
     return scene
   }
 }
}

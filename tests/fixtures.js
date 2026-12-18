import {renderer} from '../src/render/renderer.js'
import {asset} from '../src/core/assets.js'
import {baseScene} from '../src/core/scenes.js'
import {orientation,lookAt} from '../src/core/math.js'
async function boot(){
 const r=renderer(document.querySelector('canvas'),await asset('sculpture_v2.bin'))
 const gate={pos:[7,9,6],right:[1,0,0],up:[0,0,1],intensity:1.5,radius:5}
 window.picture=name=>{
   const s=baseScene(),w=s.whale
   s.goals=[gate]
   w.phase=4.7
   s.camera=lookAt([-.7,-17,12.8],[0,.9,7],.82)
   if(name==='reflection'||name==='water'){
     w.pos=[-2,1,name==='water'?0:4];w.q=orientation(1.32,.36,-.25)
     s.camera=lookAt([-3,-22,3],[0,0,1.2],.92)
   }
   if(name==='under'){
     w.pos=[-6,-2,-7];w.q=orientation(1.2,.39)
     s.camera=lookAt([0,0,-15],[0,1,0],1.98)
   }
   if(name==='reef'){
     w.pos=[-1,15,-28];w.q=orientation(.9,-.3)
     s.camera=lookAt([0,0,-25],[0,21,-32],.84)
   }
   if(name==='fjord'){
     w.pos=[-112,410,20]
     s.camera=lookAt([-110,390,27],[-115,480,12],.86)
   }
   if(name==='heart'||name==='alignment')finale(s,name==='heart'?47:44)
   r.resize(innerWidth,innerHeight,name==='chase'?'ultra':'auto');r.draw(s)
   if(r.gl.getError())throw Error('WebGL error in '+name)
 }
 document.body.dataset.ready='true'
}
boot()
import {voicePool} from '../src/audio/adaptiveScore.js'
import {worldSim} from '../src/sim/worldSim.js'
import {pilot} from '../src/sim/whalePhysics.js'
import {DT} from '../src/core/constants.js'
import {clamp,sub,deltaAngle} from '../src/core/math.js'
window.audioStress=async()=>{
 const ctx=new OfflineAudioContext(1,44100*43,44100)
 const pool=voicePool(ctx),chord=[0,7,12,15,19,24,27]
 const starts=Array.from({length:500},()=>pool.chime(ctx.destination,chord))
 const result=await ctx.startRendering()
 await new Promise(resolve=>setTimeout(resolve,120))
 const audio=result.getChannelData(0)
 return {left:pool.live.size,played:starts.filter(t=>audio.subarray(Math.round(t*44100),Math.round((t+.07)*44100)).some(x=>Math.abs(x)>.012)).length}
}
function finale(s,progress){
 const sim=worldSim('story')
 const w=pilot()
 for(let i=0;i<350/DT&&sim.earned<progress;i++){
   const [x,y,z]=sub(sim.node.pos,w.pos)
   sim.step(w,s,{turn:clamp(deltaAngle(w.heading,Math.atan2(x,y))*2.41,-1,1),
     pitch:clamp((Math.atan2(z,Math.hypot(x,y))-.66*w.vertical/w.speed)/1.14,-1,1)},DT,true)
 }
 if(sim.index!==progress)throw Error('Course failed at '+sim.index)
 s.whale=w
 s.camera=lookAt([w.pos[0]+10,w.pos[1]-45,w.pos[2]+11],w.pos,1.08)
 sim.present(w,s,!sim.finished)
}

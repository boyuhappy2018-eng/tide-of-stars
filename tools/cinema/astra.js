// Capture-only entry. Every shot is drawn by the shipping renderer.
import {renderer} from '../../src/render/renderer.js'
import {asset} from '../../src/core/assets.js'
import {baseScene,coverScene} from '../../src/core/scenes.js'
import {lookAt,orientation,add,scale,smooth,mix} from '../../src/core/math.js'
import {worldSim} from '../../src/sim/worldSim.js'
import {pilot} from '../../src/sim/whalePhysics.js'
import {grove} from '../../src/sim/ecosystemSim.js'
async function boot(){
 const canvas=document.querySelector('canvas')
 const gpu=renderer(canvas,await asset('sculpture_v2.bin'))
 gpu.resize(innerWidth,innerHeight,'cinema')
 const W=canvas.width,H=canvas.height
 const title=document.createElement('canvas');title.width=W;title.height=H
 const ctx=title.getContext('2d',{alpha:false})
 const world=worldSim('story')
 const bells=[]
 for(let i=-5;i<5;i++)for(let j=0;j<10;j++){
   const b=grove(i,j)
   if(b)bells.push(b)
 }
 function shot(time){
   const s=baseScene(),w=pilot();s.whale=w
   const {sin,cos,PI}=Math
   const aim=(offset,target,fov,roll=0)=>lookAt(add(w.pos,offset),add(w.pos,target),fov,roll)
   const companions=()=>s.pod=[-1,1].map(sign=>({
     pos:add(w.pos,[sign*(7+sin(time*1.7)),sign*1.8-4,1.5*cos(time*1.43+sign)]),
     q:orientation(.07*sin(time+sign),w.pitch+.1*cos(time+sign),.24*sin(time*1.86+sign)),phase:w.phase*1.21+sign
   }))
   s.time=time+5;w.phase=2.05*time;w.speed=18;w.boost=.29
   s.rings=[time*.018,-time*.052,time*.064,-time*.038]
   if(time<3.35){
     w.pos=[0,40+time*5,-19];w.q=orientation(0,.025,-.095)
     s.camera=aim([5.47+time*.85,4.31+1.38*time,.81+time*.27],[1.3,2.85,.08],.62+time*.038,.042)
     s.dof=.48;s.focus=4+time*1.1
   }else if(time<7.4){
     const a=time-3.35
     w.pos=[0,93+10*a,-24-3*sin(a*.8)]
     w.q=orientation(0,-.19*cos(a*.8),.33*sin(a*1.5))
     s.camera=aim([-10+a*3.6,-12-a*2.6,6.7],[0,4,-.3],.94,.13*sin(a))
     s.sonar=[0,104,-26,Math.min(28,Math.max(0,(a-1.1)*29))]
     companions()
   }else if(time<10.04){
     const a=time-7.4
     w.pos=[2,231+5*a,-22+8.5*a]
     w.q=orientation(0,1.03,.36*sin(a*2))
     s.camera=aim([10-a*2,-10,-10],[0,1,3.7],1.06,-.09)
   }else if(time<13.9){
     const a=time-10.04
     w.pos=[0,355+a*4,1+a*7.1-.98*a*a]
     w.q=orientation(0,1.04-a*.248,-.56+.25*sin(time*1.64))
     s.camera=aim([-15.6-1.7*a,-9+3.5*a,1-w.pos[2]*.68],[0,.12,-1.9],.83,.054)
     s.breach=[0,355,0,a+.19];s.breachSpeed=21
   }else if(time<17.35){
     const a=time-13.9
     w.pos=[-112,467+16.8*a,3.1+3.8*sin(a*.87)]
     w.q=orientation(.03,.162*cos(a*.87),-.27*cos(a*1.3))
     s.camera=aim([7-2.67*a,-21+a,5.2],[0,2,2],.81,.06*cos(a*1.4))
     s.skim=1;companions()
     world.index=16;world.present(w,s,true);companions()
   }else if(time<20.3){
     const a=time-17.35
     w.pos=[0,783+18*a,41+a*7];w.pitch=.31
     w.q=orientation(.035,.31,.3*sin(time*1.4)+Math.PI*2*smooth(.1,2.9,a))
     s.threads=[];s.motes=[]
     for(let k=0;k<8;k++){
       const angle=k*Math.PI*.25
       const prev=(k-1)*Math.PI*.25
       const point=angle=>[29*Math.cos(angle),820,56+22*Math.sin(angle)]
       s.threads.push(...point(prev),...point(angle),1,.47,.12,.85,3.5,0)
       s.motes.push(...point(angle),3,1,.53,.13,2.5)
     }
     s.threads.push(29,820,56,...add(w.pos,[0,-7,0]),1,.53,.16,1.2,4,0)
     s.rollSpark=.89
     s.camera=aim([10-6*a,-23,7.4-3*a],[0,3.7,2],.79,-.18*sin(a*1.7))
     companions()
   }else if(time<24.28){
     const a=time-20.3
     w.pos=[0,974+48*a,72+6*a];w.pitch=.115
     w.q=orientation(0,.115,.11*sin(a*2))
     s.camera=aim([6.2*cos(a),-28+2.4*a,4],[0,8,3],.95,-.125*cos(a))
     companions()
     s.climax=.65;s.awake=[1,1,1,1];s.rings=s.rings.map(x=>x*(1-smooth(0,3.1,a)))
     s.burst=[0,1150,95,a>3.3?a-3.3:30]
     s.flash=.49*smooth(3.51,4.,a)
   }else return coverScene(16/9,time-24.28,.02*Math.sin(time),.07)
   if(time<10.04){
     s.jellies=[]
     for(const b of bells)s.jellies.push(...b.pos,b.seed,.3*Math.exp(-Math.abs(5.1-time)))
   }
   return s
 }
 window.capture=async time=>{
   const scene=shot(time)
   gpu.draw(scene)
   if(gpu.gl.getError())throw Error('Capture GL error')
   ctx.drawImage(canvas,0,0)
   ctx.save();ctx.scale(W/1920,H/1080)
   const veil=ctx.createLinearGradient(0,0,0,1080)
   veil.addColorStop(0,'#00081777');veil.addColorStop(.28,'#00081700')
   veil.addColorStop(.73,'#00081700');veil.addColorStop(1,'#00081799')
   ctx.fillStyle=veil;ctx.fillRect(0,0,1920,1080)
   ctx.shadowColor='#00162b';ctx.shadowBlur=18;ctx.textAlign='center'
   function write(text,x,y,size,spacing,color,face='Songti SC'){
     ctx.font=size+'px "'+face+'", serif';ctx.letterSpacing=spacing+'px'
     ctx.fillStyle=color;ctx.fillText(text,x+spacing/2,y)
   }
   for(const [i,[start,cue,english]] of [[.43,'听见深海的回声','AN OCEAN THAT SINGS'],[4.12,'与幼鲸同行','CALL YOUR POD'],[10.76,'乘潮破浪','DIVE TO SOAR'],[14.23,'掠过镜海','SKIM THE MIRROR SEA'],[17.78,'将航迹织成星座','WEAVE THE STARS'],[20.73,'唤醒日食星盘','AWAKEN THE ASTROLABE']].entries()){
     const age=time-start
     if(age<0||age>2.41)continue
     ctx.globalAlpha=smooth(0,.37,age)*(1-smooth(1.91,2.39,age))
     write(cue,960,923,43,13,'#fff3da')
     write(english,960,969,18,6,'#ffda95','Baskerville')
   }
   if(time>24.28){
     ctx.globalAlpha=smooth(24.28,24.89,time)
     const shade=ctx.createLinearGradient(0,0,1150,0)
     shade.addColorStop(0,'#00081aed');shade.addColorStop(1,'#00081a00')
     ctx.fillStyle=shade;ctx.fillRect(0,0,1150,1080)
     write('星  潮',445,503,174,25,'#ffedc6')
     write('TIDE OF STARS',445,596,38,12,'#ffedc6','Baskerville')
     write('驾驶星鲸  ·  即刻启航',445,697,26,6,'#dfedff')
   }
   ctx.globalAlpha=Math.max(1-smooth(0,.59,time),smooth(27.48,28,time))
   ctx.fillStyle='#010611';ctx.fillRect(0,0,1920,1080);ctx.restore()
   return title.toDataURL('image/jpeg',.965).split(',')[1]
 }
}
boot()

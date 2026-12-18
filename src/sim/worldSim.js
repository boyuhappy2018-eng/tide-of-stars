import {ASTROLABE} from '../core/constants.js'
import {distance,lerp,add,scale,sub,dot,rotate,clamp,smooth,approach,deltaAngle} from '../core/math.js'
import {story,infinite,swept,spline} from './course.js'
import {ecosystem,reached,sonarRadius} from './ecosystemSim.js'
import {playGhost,recorder} from './ghostRecorder.js'
import {simulate,timeFactor} from './whalePhysics.js'
const light=[1,.59,.18],ice=[.16,.78,1]
export function line(s,a,b,color=light,strength=1,width=4,phase=0){
 s.threads.push(...a,...b,...color,strength,width,phase)
}
function pearls(nodes){
 return nodes.flatMap((node,i)=>{
   const prev=nodes[i-1]?.pos||[0,0,12]
   return Array.from({length:5},(_,k)=>{
     const p=spline(nodes[i-2]?.pos||prev,prev,node.pos,nodes[i+1]?.pos||node.pos,(k+1)/6)
     const pos=add(p,scale(node.right,1.9*Math.sin(k*1.2+i)))
     return {pos,at:null,hidden:k%3===2}
   })
 })
}
export function worldSim(mode='story',emit=()=>{}){
 const endless=mode==='endless',race=mode==='trial'
 const eco=ecosystem(),track=recorder(),play=playGhost()
 let route=endless?[...infinite(0),...infinite(1)]:story()
 let beads=pearls(route),since=20,lock=0,callDelay=0,beam=null,streak=0
 const pillars=story().filter(n=>n.pos[2]>=50&&!n.heart)
 const world={route,mode,race,endless,index:0,group:0,act:0,score:0,combo:0,elapsed:0,sonar:[0,0,0,0],
   earned:0,pearlCount:0,cd:0,finished:false,best:false,pure:true,edge:[],flare:0,shift:0,boost:0,
   get node(){return route[this.index]},
   pulse(w){
     if(world.cd>0)return false
     world.cd=2.5;since=0;world.sonar=[...w.pos,0];emit('sonar');return true
   },
   sing(w,voyage){
     if(callDelay>0)return
     if(voyage&&world.act===0&&!world.finished){emit('locked');return}
     eco.summon(w);callDelay=4;emit('sing')
   },
   abandon(){if(race&&!world.finished)world.pure=false},
   step,present
 }
 function reward(type,value){
   world.combo=Math.min(8,world.combo+1)
   streak=6.5;world.score+=value*world.combo;emit(type,world.combo)
 }
 function capture(w,s,g){
   const i=world.index
   world.index++;world.earned++
   if(i)world.edge.push([route[i-1].pos,g.pos,g.group])
   w.energy=clamp(w.energy+.26)
   s.burst=[...g.pos,0];reward('node',250)
   if(g.last){
     world.flare=1;lock=0
     beam=g.pos;s.flash=.44;emit('ignite',g.name)
     s.awake[[1,2,3][g.act]]=1
     if(!endless){
       if(g.group===2){world.act=1;eco.summon(w);emit('act',1)}
       if(g.group===5){world.act=2;s.awake[3]=1;s.awake[0]=1;emit('act',2)}
       if(g.heart){
         world.finished=true;world.boost=0
         world.medal=world.elapsed<175?'星冕 S':world.elapsed<235?'辉光 A':'微芒 B'
         if(race&&world.pure)world.best=track.finish(world.elapsed,true)
         emit('finish',world.medal)
       }
     }else{
       world.shift=[-1,1,0][g.group%3]
       const next=infinite(g.group+2)
       beads.push(...pearls([route.at(-1),...next]).slice(5));route.push(...next)
       if(world.index>12){
         route.splice(0,6);world.index-=6;beads.splice(0,30)
         if(world.edge.length>66)world.edge.splice(0,6)
       }
     }
   }
   world.group=g.group
 }
 function step(w,s,input,d,voyage,assist=false){
   const dt=d*timeFactor(w,d)
   const g=world.node,prev=w.pos.slice(),routing=voyage&&g&&!world.finished
   const control={...input}
   const column=pillars.some(p=>Math.hypot(w.pos[0]-p.pos[0],w.pos[1]-p.pos[1])<12&&Math.abs(w.pos[2]-62)<22)
   control.current=column?1:0
   if(routing){
     if(assist)world.pure=false
     world.elapsed+=d
     streak-=dt
     if(streak<=0)world.combo=0
     const [x,y,z]=sub(g.pos,w.pos),dist=Math.hypot(x,y,z)
     const side=dot(sub(w.pos,g.pos),g.normal)
     const away=side>0&&dist<52
     const correction=away?sub(sub(g.pos,scale(g.normal,30)),w.pos):[x,y,z]
     const [a,b,c]=correction
     const yaw=deltaAngle(w.heading,Math.atan2(a,b))
     const tilt=Math.atan2(c,Math.hypot(a,b))
     const pull=assist?.49:dist<36&&!away&&Math.abs(yaw)<.36?.115:0
     if(pull){
       control.turn=clamp((input.turn||0)+clamp(yaw*2.6,-1,1)*pull,-1,1)
       control.pitch=clamp((input.pitch||0)+clamp(tilt*1.8,-1,1)*pull,-1,1)
     }
     const crossTrack=Math.hypot(dot([x,y,z],g.right),dot([x,y,z],g.up))
     control.current=column||(w.pos[2]>40||g.heart)&&dist<77&&crossTrack<16?1:0
   }
   world.boost=control.current
   simulate(w,control,dt,(type,value)=>{
     if(type==='roll'&&routing)reward('style',85)
     emit(type,value)
   })
   s.time+=dt;s.burst[3]+=dt;s.flash=approach(s.flash||0,0,6,dt)
   since+=dt;callDelay-=dt;world.cd=Math.max(0,world.cd-dt);lock+=dt
   world.flare=Math.exp(-1.13*lock)*(beam?1:0)
   world.sonar[3]=sonarRadius(since)
   s.sonar=world.sonar
   if(routing&&race)track.push(w,world.elapsed)
   if(routing&&swept(prev,w.pos,g))capture(w,s,g)
   if(routing&&race)s.ghost=play(world.elapsed)
   if(!routing)s.ghost=null
   eco.step(w,world.sonar,s.time,dt,world.flare,emit)
   for(const b of beads){
     if(b.done)continue
     if(b.at===null){
       const near=distance(b.pos,w.pos)<3.15&&!b.hidden
       if(near||reached(b.pos,world.sonar))b.at=s.time
       else continue
     }
     if(s.time-b.at>=.45){
       b.done=true;world.pearlCount++;w.energy=clamp(w.energy+.042)
       if(routing)reward('pearl',35)
       else emit('pearl',1)
     }
   }
   s.combo=world.combo;s.ignition=world.flare
   s.climax=world.act===2?smooth(300,8,distance(w.pos,ASTROLABE)):0
   for(let j=0;j<4;j++){
     const rate=[.017,-.038,.044,-.016][j]
     s.rings[j]+=rate*dt*(1+s.awake[j]*1.7)
     if(s.climax)s.rings[j]=approach(s.rings[j],0,s.climax*2.5,dt)
   }
   if(endless)s.palette=approach(s.palette||0,world.shift,.5,dt)
 }
 function present(w,s,voyage){
   s.threads=[];s.motes=[];s.goals=[]
   eco.present(s)
   const spark=(p,r,color,a)=>s.motes.push(...p,r,...color,a)
   for(const [a,b,group] of world.edge){
     line(s,a,b,light,.69+(group===world.group?3*world.flare:0),4.2)
     spark(a,1.72,light,1.7)
   }
   const i=world.index
   if(i>0&&voyage&&!world.finished){
     const tail=add(w.pos,rotate(w.q,[-7.4,w.bend*2.3,1.15*Math.sin(w.phase-2.88)+w.flex]))
     line(s,route[i-1].pos,tail,light,1.34,5)
   }
   if(world.finished&&lock<8){
     // Radiant polar crown spreads beyond the exit. World-space stars persist
     // through the transition to free flight while the wake dissipates.
     const radius=3+Math.min(115,lock*23),lightness=1-smooth(2,8,lock)
     for(let k=0;k<144;k++){
       const a=k*2.39996+lock*.065
       const radial=[Math.cos(a),.28*Math.sin(k*1.14)+.55,Math.sin(a)]
       const scale0=radius*(.45+.55*(k%12)/11)
       const p=add(ASTROLABE,scale(radial,scale0))
       const color=k%3?light:ice
       line(s,add(ASTROLABE,scale(radial,scale0*.73)),p,color,lightness*.6,3)
       spark(p,radius*.053,color,lightness*2)
     }
   }
   if(beam&&lock<2.7){
     const ring=add(ASTROLABE,[0,0,[98,141,139][world.act]])
     line(s,beam,lerp(beam,ring,smooth(0,.67,lock)),light,world.flare*2.7,13)
   }
   for(const b of beads){
     if(b.done||distance(b.pos,w.pos)>142||b.at===null&&b.hidden)continue
     const f=b.at===null?0:clamp((s.time-b.at)/.45)
     const pos=lerp(b.pos,w.pos,smooth(0,1,f)),r=1.5*Math.sin(Math.PI*f)
     pos[0]+=Math.sin(f*10)*r;pos[2]+=Math.cos(f*10)*r
     spark(pos,1.31+f,ice,1.58+f)
   }
   for(const p of pillars){
     if(distance(w.pos,p.pos)>270)continue
     for(let k=0;k<10;k++){
       let prev
       for(let m=0;m<=14;m++){
         const angle=k*.6283+m*.28+s.time*.44
         const r=9+2*Math.cos(.74*m+s.time)
         const a=add(p.pos,[r*Math.sin(angle),r*Math.cos(angle),3.7*m-25])
         if(m)line(s,prev,a,k%2?[.22,1,.87]:[.53,.44,1],.21*Math.sin(m*Math.PI/14),34,m*3)
         prev=a
       }
     }
   }
   if(!voyage||!world.node)return
   for(let j=i;j<Math.min(route.length,i+4);j++){
     const n=route[j]
     s.goals.push({...n,intensity:j===i?1.67:-.57/(j-i)})
     spark(n.pos,n.heart?11:2.4,j===i?light:ice,1.76)
     const start=route[j-1]?.pos||[0,0,12]
     const before=route[j-2]?.pos||start,end=route[j+1]?.pos||n.pos
     for(let k=-1;k<=1;k++){
       let a=start
       for(let m=1;m<=20;m++){
         const f=m/20,p=spline(before,start,n.pos,end,f)
         const wave=Math.sin(Math.PI*f)*(k*2.8+1.51*Math.sin(f*9+s.time*.9+k))
         p[0]+=wave;p[2]+=Math.sin(f*13-s.time+k)*wave*.57
         line(s,a,p,n.pos[2]>40?[.51,.71,1]:ice,.39/(1+j-i),k===0?7:4,m*3)
         a=p
       }
     }
   }
 }
 return world
}

import test from 'node:test'
import assert from 'node:assert/strict'
import {DT,SONAR_SPEED,SONAR_MAX_RADIUS,ASTROLABE} from '../src/core/constants.js'
import {clamp,distance,deltaAngle,sub,unit} from '../src/core/math.js'
import {pilot} from '../src/sim/whalePhysics.js'
import {baseScene} from '../src/core/scenes.js'
import {stateMachine} from '../src/core/stateMachine.js'
import {worldSim} from '../src/sim/worldSim.js'
import {disk,swept} from '../src/sim/course.js'
import {sonarRadius,reached,touchBell,grove} from '../src/sim/ecosystemSim.js'
test('40 m/s sweeps an oblique disk and rejects reverse / lateral misses',()=>{
 const g=disk([0,0,0],unit([0,1,1]),.12)
 const d=40/15
 assert.ok(swept([0,-.1,0],[0,d-.1,0],g))
 assert.ok(!swept([0,d,0],[0,-d,0],g))
 assert.ok(!swept([.13,-1,0],[.13,1,0],g))
})
test('sonar uses identical sphere for render and collision at all 105 steps',()=>{
 const sim=worldSim(),w=pilot(),s=baseScene();sim.pulse(w)
 for(let i=1;i<=105;i++){
   sim.step(w,s,{},DT,false)
   assert.equal(s.sonar,sim.sonar)
   const r=s.sonar[3];assert.ok(Math.abs(r-i*DT*SONAR_SPEED)<1e-8)
   assert.ok(reached([r,0,12],s.sonar));assert.ok(!reached([r+.00001,0,12],s.sonar))
 }
 assert.equal(sonarRadius(.875),SONAR_MAX_RADIUS)
 assert.ok(!sim.pulse(w))
})
test('deterministic bells, 4.5m contact or ping, no duplicate impulse',()=>{
 const bell=grove(0,0);assert.deepEqual(bell,grove(0,0))
 const w=pilot(bell.pos);w.pos[0]+=4.5
 assert.ok(touchBell(w,bell,[0,0,0,0],1));assert.equal(w.vertical,6);assert.equal(w.charge,.25)
 assert.ok(!touchBell(w,bell,[0,0,0,0],1.2))
 w.pos[0]+=7
 assert.ok(touchBell(w,bell,[...w.pos,12],6));assert.equal(w.vertical,12)
})
test('closed-loop test pilot flies all three acts without teleporting or assist',()=>{
 const m=stateMachine();m.send('start')
 const log=[]
 const sim=worldSim('story',(type,a)=>{if(type==='act'||type==='finish')log.push(type);if(type==='finish')m.send('finish')})
 const w=pilot(),s=baseScene();let last=0,mark=0
 for(let i=0;i<400/DT&&!sim.finished;i++){
   const g=sim.node,[x,y,z]=sub(g.pos,w.pos)
   const turn=clamp(deltaAngle(w.heading,Math.atan2(x,y))*2.41,-1,1)
   const pitch=clamp((Math.atan2(z,Math.hypot(x,y))-.66*w.vertical/w.speed)/1.14,-1,1)
   sim.step(w,s,{turn,pitch},DT,true)
   if(last!==sim.index){last=sim.index;mark=i}
   if(i-mark>18/DT)break
 }
 console.log('nodes',sim.index,sim.elapsed.toFixed(1),'s',w.pos.map(Math.round))
 assert.equal(sim.index,sim.route.length)
 assert.deepEqual(log,['act','act','finish']);assert.equal(m.mode,'SANCTUARY')
 assert.ok(distance(w.pos,ASTROLABE)<45);assert.equal(sim.edge.length,sim.route.length-1)
 assert.deepEqual(s.awake,[1,1,1,1])
})
test('steady five-pearl sweep, no duplicate claims or combo decay while roaming',()=>{
 const events=[],sim=worldSim('story',e=>events.push(e))
 const w=pilot([0,30,10]),s=baseScene()
 sim.pulse(w)
 for(let i=0;i<195;i++)sim.step(w,s,{},DT,true)
 assert.ok(sim.pearlCount>=5)
 assert.equal(events.filter(e=>e==='pearl').length,sim.pearlCount)
 const combo=sim.combo,index=sim.index
 for(let i=0;i<1000;i++)sim.step(w,s,{},DT,false)
 assert.equal(sim.combo,combo);assert.equal(sim.index,index)
})
test('compressed 15 Hz local best interpolates a full pose and rejects slower runs',async()=>{
 const {recorder,playGhost}=await import('../src/sim/ghostRecorder.js')
 const items={}
 globalThis.localStorage={setItem:(key,value)=>items[key]=value,getItem:key=>items[key]}
 const w=pilot(),track=recorder()
 for(let i=0;i<60;i++){w.pos[0]=i;track.push(w,i/15)}
 assert.ok(track.finish(4,true));assert.ok(!track.finish(5,true))
 const ghost=playGhost()(.5)
 assert.ok(Math.abs(ghost.pos[0]-7.5)<.02)
 assert.ok(Math.abs(Math.hypot(...ghost.q)-1)<1e-5)
 delete globalThis.localStorage
})

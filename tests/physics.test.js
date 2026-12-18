import test from 'node:test'
import assert from 'node:assert/strict'
import {pilot,simulate,fixedClock,roll,timeFactor} from '../src/sim/whalePhysics.js'
import {cameraRig,frame} from '../src/sim/cameraRig.js'
import {stateMachine} from '../src/core/stateMachine.js'
import {DT} from '../src/core/constants.js'
import {distance,rotate,sub,orientation} from '../src/core/math.js'
function flight(hz){
 const w=pilot(),clock=fixedClock()
 let i=0
 for(let n=0;n<12*hz;n++)clock(1/hz,dt=>{
   simulate(w,{turn:.34*Math.cos(i*dt),pitch:i<350?-.71:i<730?.96:0,boost:i>800},timeFactor(w,dt))
   i++
 })
 assert.equal(i,1440)
 return w
}
test('same 1440 simulation steps at 15 / 30 / 60 / 120 / 144 Hz',()=>{
 const reference=flight(120)
 for(const hz of [15,30,60,144])assert.deepEqual(flight(hz),reference)
})
test('air dive converts height to speed',()=>{
 const w=pilot([0,0,50])
 while(w.pos[2]>5)simulate(w,{pitch:-1},DT)
 assert.ok(w.speed>26)
})
test('one deep dive powers a markedly higher breach with 85ms slowdown',()=>{
 function launch(deep){
   const w=pilot([0,0,deep?3:-4])
   if(deep)for(let n=0;n<480;n++)simulate(w,{pitch:-1},DT)
   let c=0
   for(let n=0;n<1200&&w.pos[2]<0;n++)simulate(w,{pitch:1},DT,(event,k)=>{if(event==='breach')c=k})
   assert.equal(w.charge,0)
   if(deep){assert.ok(c>.5);assert.equal(w.slow,.085)}
   for(let i=0;i<400;i++)simulate(w,{pitch:0},timeFactor(w,DT))
   return w.pos[2]
 }
 const fromDeep=launch(true),shallow=launch(false)
 console.log('breach altitude m',fromDeep.toFixed(1),shallow.toFixed(1))
 assert.ok(fromDeep>shallow*1.55)
})
test('mirror skim recharges faster than cruising',()=>{
 const a=pilot([0,0,2]),b=pilot([0,0,48])
 a.energy=b.energy=.01
 for(let i=0;i<120;i++){simulate(a,{},DT);simulate(b,{},DT)}
 assert.ok(a.energy>b.energy+.28&&a.speed>b.speed)
})
test('quaternion crown anchor does not drift during max bank and pitch',()=>{
 const r=cameraRig(),w=pilot([67,945,29])
 r.view=1
 for(const pitch of [-1.14,1.14])for(let i=0;i<361;i++){
   w.phase=i*.14;w.q=orientation(.71,pitch,i*Math.PI/180+.96)
   const camera=frame(r,w,DT,1.78)
   const [x,y,z,h]=w.q
   const local=rotate([-x,-y,-z,h],sub(camera.pos,w.pos))
   assert.ok(distance(local,[3.25,0,2.35+.075*Math.sin((w.phase+1.2675)*1.17)])<.01)
 }
})
test('invalid transitions are rejected, photo and pause restore previous mode',()=>{
 const m=stateMachine()
 assert.ok(!m.send('photo'));m.send('start');m.send('switch');m.send('photo')
 assert.ok(!m.send('switch'));m.send('back');assert.equal(m.mode,'SANCTUARY')
 m.send('pause');assert.ok(!m.send('start'));m.send('back');m.send('switch');assert.equal(m.mode,'VOYAGE')
})
test('only one roll is committed per cycle',()=>{
 const w=pilot();let n=0
 assert.ok(roll(w,-1));assert.ok(!roll(w,1))
 for(let i=0;i<180;i++)simulate(w,{},DT,e=>{if(e==='roll')n++})
 assert.equal(n,1)
})

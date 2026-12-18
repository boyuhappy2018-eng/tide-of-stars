import test from 'node:test'
import assert from 'node:assert/strict'
import {voicePool} from '../src/audio/adaptiveScore.js'
test('voice pool releases 500 chimes, five simultaneous notes schedule in order',()=>{
 const ended=[],nodes=new Set()
 const param={setValueAtTime(){},exponentialRampToValueAtTime(){}}
 function node(){
   const n={connect:x=>x,disconnect(){nodes.delete(n)},gain:param,frequency:param,start(){},stop(){ended.push(n)}}
   nodes.add(n);return n
 }
 const ctx={createGain:node,createOscillator:node,currentTime:0}
 const pool=voicePool(ctx),chord=[0,7,12,15,19,24,27]
 const starts=Array.from({length:500},()=>pool.chime({},chord))
 assert.equal(pool.live.size,1000)
 for(let i=1;i<5;i++)assert.ok(Math.abs(starts[i]-starts[i-1]-.08)<1e-8)
 for(const n of ended)n.onended()
 assert.equal(pool.live.size,0);assert.equal(nodes.size,0)
})

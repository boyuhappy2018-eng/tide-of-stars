import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {qualitySettings,maxRatio} from '../src/render/quality.js'
const caps={limit:32768,samples:[2,4,8,16]}
test('original high-poly model pack and 32-bit index buffer',()=>{
 const a=readFileSync('assets/sculpture_v2.bin')
 const {parts,stride}=JSON.parse(a.subarray(8,8+a.readUInt32LE(4)))
 assert.equal(stride,28)
 assert.equal(parts[0].count/3,130972)
 assert.equal(parts.slice(1).reduce((v,p)=>v+p.count,0)/3,82024)
 assert.ok(parts[0].vertices>65535)
 for(const p of parts)assert.equal(p.lod,0)
})
test('SSAA and quality are constrained by actual GL formats',()=>{
 const best=qualitySettings('cinema',caps)
 assert.equal(maxRatio([1920,1080],caps),32768/1920)
 assert.equal(best.reflection,1);assert.equal(best.samples,16)
 assert.equal(qualitySettings('ultra',caps).reflection,1)
 assert.equal(qualitySettings('cinema',caps,8,8192).atlas,8192)
 assert.equal(qualitySettings('cinema',{limit:2048,samples:[]}).atlas,2048)
})

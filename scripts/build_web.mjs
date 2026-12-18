import {build} from 'esbuild'
import {readFile, writeFile, mkdir, cp, readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
const begin=performance.now()
const template=await readFile('src/shell.html','utf8')
const css=await readFile('src/style.css','utf8')
const options={entryPoints:['src/main.js'],bundle:true,format:'iife',write:false,
  target:['safari16.4','chrome110','firefox115'],minify:true,legalComments:'none',
  loader:{'.glsl':'text','.vert':'text','.frag':'text'}}
const compile=async assets=>(await build({...options,define:{__INLINE_ASSETS__:JSON.stringify(assets)}})).outputFiles[0].text
function page(include){
  const html=template.replace('<!--styles-->',()=>'<style>'+css+'</style>').replace('<!--entry-->',()=>include)
  assert(!/<!--(entry|styles)--> |__\w+__|\{\{\w+\}\}/.test(html.replaceAll('-->','--> ')), 'unresolved template placeholder')
  return html
}
await mkdir('web',{recursive:true})
const mesh=await readFile('assets/sculpture_v2.bin')
const zipped=gzipSync(mesh,{level:8})
assert.deepEqual(gunzipSync(zipped),mesh)
await writeFile('web/sculpture.tos',zipped)
const code=await compile(null)
const stamp=createHash('sha256').update(code).digest('hex').slice(0,12)
await writeFile('web/game.js',code)
await writeFile('index.html',page('<link rel="preload" href="./web/sculpture.tos" as="fetch" crossorigin><script defer src="./web/game.js?v='+stamp+'"></script>'))
await mkdir('dist',{recursive:true})
for(const file of ['web','assets','index.html','.nojekyll'])await cp(file,'dist/'+file,{recursive:true})
if(process.argv.includes('--offline')){
  const files={}
  for(const f of (await readdir('assets')).sort())files[f]=gzipSync(await readFile('assets/'+f),{level:7}).toString('base64')
  await mkdir('offline',{recursive:true})
  const html=page('<script>'+(await compile(files)).replace(/<\/script/gi,'<\\/script')+'</script>')
  await writeFile('offline/Tide-of-Stars.html',html)
}
console.log('Tide of Stars',stamp,Math.round(performance.now()-begin)+'ms')

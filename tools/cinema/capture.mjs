import {build} from 'esbuild'
import {serve} from '../../scripts/serve.mjs'
import {chromium} from 'playwright'
import {existsSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const preview=process.argv.includes('--proof')
const out='test-results/reel/'
await mkdir(out,{recursive:true})
const code=(await build({entryPoints:['tools/cinema/astra.js'],write:false,bundle:true,define:{__INLINE_ASSETS__:'null'},loader:{'.glsl':'text','.vert':'text','.frag':'text'}})).outputFiles[0].text
const server=await serve()
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||(existsSync(chrome)?chrome:undefined),
  args:['--enable-gpu','--ignore-gpu-blocklist']})
let pipe
try{
 const page=await browser.newPage({viewport:preview?{width:1280,height:720}:{width:3840,height:2160}})
 page.on('pageerror',e=>console.error(e))
 await page.route('**/capture.html',route=>route.fulfill({contentType:'text/html',body:'<link rel="icon" href="data:,"><canvas></canvas><script>'+code+'</script>'}))
 await page.goto('http://127.0.0.1:'+server.address().port+'/capture.html')
 await page.waitForFunction(()=>window.capture)
 const bytes=async t=>Buffer.from(await page.evaluate(t=>window.capture(t),t),'base64')
 if(preview){
   for(const t of [1,3,5,8,10.9,13.4,15.3,16.9,18.9,20.9,23,26])await writeFile(out+t+'.jpg',await bytes(t))
 }else{
   const file='film/Astra-4K.mp4'
   const encoder=spawn(process.env.FFMPEG||'ffmpeg',['-n','-v','error','-f','image2pipe','-vcodec','mjpeg','-r','24','-i','pipe:0','-i','assets/score.m4a',
     '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','fast','-crf','16',
     '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-g','48','-c:a','copy','-movflags','+faststart','-t','28',file],{stdio:['pipe','ignore','inherit']})
   pipe=encoder.stdin
   const done=once(encoder,'exit')
   for(let frame=0;frame<672;frame++){
     if(!pipe.write(await bytes(frame/24)))await once(pipe,'drain')
     if(frame%48===0)console.log(frame,'/ 672')
   }
   pipe.end()
   if((await done)[0]!==0)throw Error('FFmpeg did not complete')
 }
}finally{pipe?.end();await browser.close();server.close()}

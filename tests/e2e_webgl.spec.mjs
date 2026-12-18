import {browserChecks} from './browserChecks.mjs'
import {chromium} from 'playwright'
import {serve} from '../scripts/serve.mjs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const stage=Number(process.argv[2]??4)
const server=await serve()
const output='test-results/'+stage+'/'
await mkdir(output,{recursive:true})
const origin='http://127.0.0.1:'+server.address().port+'/'
const errors=[]
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||(existsSync(chrome)?chrome:undefined),
 args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
async function tab(width=1280,height=720,dpr=1){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:width<=768})
 page.setDefaultTimeout(14000)
 page.on('console',msg=>{if(['error','warning'].includes(msg.type())){errors.push(msg.text());console.log(msg.text().slice(0,360))}})
 page.on('pageerror',error=>{errors.push(error.message);console.log(error.stack.slice(0,620))})
 return page
}
async function ready(page,url=origin){
 await page.goto(url)
 await page.waitForSelector('body[data-ready=true]',{state:'attached'})
}
async function shot(page,name){await page.screenshot({path:output+name+'.jpg',quality:91,scale:'css'})}
try{
 const page=await tab()
 await ready(page)
 console.log('GPU',await page.evaluate(()=>{const g=document.querySelector('canvas').getContext('webgl2');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 await shot(page,'cover')
 if(stage===0){
   await ready(page,pathToFileURL(process.cwd()+'/offline/Tide-of-Stars.html').href)
   await shot(page,'offline')
 }
 if(stage>=2&&!process.env.LAYOUT){
   await page.mouse.move(930,220);await page.mouse.down();await page.mouse.move(1024,320);await page.mouse.up()
   assert.equal(await page.getAttribute('body','data-mode'),'COVER')
   await page.click('[data-action=free]')
   await page.waitForSelector('body[data-mode=SANCTUARY]',{state:'attached'})
   await page.keyboard.down('s')
   await page.waitForFunction(()=>Number(document.body.dataset.alt)<-10)
   await page.keyboard.up('s')
   await page.keyboard.press('c')
   await page.waitForFunction(()=>document.body.dataset.view==='1')
   await shot(page,'crown')
   await page.keyboard.down('w')
   await page.keyboard.press('g')
   await page.waitForFunction(()=>Number(document.body.dataset.alt)>7&&document.body.dataset.mode==='VOYAGE')
   await page.keyboard.up('w')
   await page.keyboard.press('3')
   await page.waitForFunction(()=>document.body.dataset.view==='2')
   await shot(page,'breach')
   await page.keyboard.press('p')
   await page.waitForFunction(()=>document.body.dataset.mode==='PHOTO')
   const height=await page.getAttribute('body','data-alt')
   await page.waitForTimeout(180)
   assert.equal(await page.getAttribute('body','data-alt'),height)
   await page.keyboard.press('p')
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>document.body.dataset.mode==='PAUSED')
 }
 if(stage>=3&&!process.env.LAYOUT){
   await page.selectOption('#tier','cinema')
   await page.waitForFunction(()=>document.querySelector('#pixels').textContent.endsWith('100%'))
   await page.evaluate(()=>{const el=document.querySelector('#ssaa');el.value=200;el.dispatchEvent(new Event('change',{bubbles:true}))})
   await page.waitForFunction(()=>document.querySelector('#pixels').textContent.startsWith('2560'))
   console.log('cinema',await page.innerText('#pixels'))
   await page.click('#pause [data-action=resume]')
   await page.keyboard.press('1')
   await shot(page,'cinema')
   await page.keyboard.press('Escape')
   await page.selectOption('#tier','auto')
   await page.evaluate(()=>{const el=document.querySelector('#ssaa');el.value=100;el.dispatchEvent(new Event('change',{bubbles:true}))})
   await page.click('#pause [data-action=home]')
   await page.click('[data-action=story]')
   await page.waitForTimeout(450);await shot(page,'route')
   await page.keyboard.press('g')
   await page.keyboard.down('q');await page.waitForTimeout(800);await page.keyboard.up('q')
   await page.keyboard.press('t');await page.waitForTimeout(850);await shot(page,'pod')
   await page.keyboard.press('p')
   await page.click('#brush');await page.mouse.move(800,210);await page.mouse.down()
   await page.mouse.move(980,490,{steps:10});await page.mouse.up()
   await page.selectOption('#palette','-1')
   await shot(page,'studio')
   for(const choice of ['native','3840',...(process.env.TEST_8K?['5120','7680']:[])]){
     await page.selectOption('#choice',choice)
     const [file]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.click('[data-action=export]')])
     const path=output+'export-'+choice+'.png'
     await file.saveAs(path)
     const bytes=await readFile(path)
     const width=choice==='native'?1280:Number(choice)
     assert.equal(bytes.readUInt32BE(16),width);assert.equal(bytes.readUInt32BE(20),width*9/16)
     console.log('PNG',width,bytes.length)
   }
   await page.keyboard.press('p');await page.keyboard.press('Escape');await page.click('#pause [data-action=home]')
   for(const mode of ['trial','endless','film']){
     await page.click('[data-action='+mode+']')
     await page.waitForFunction(()=>['VOYAGE','PROLOGUE'].includes(document.body.dataset.mode))
     await page.waitForTimeout(370);await shot(page,mode)
     await page.keyboard.press('Escape');await page.click('#pause [data-action=home]')
   }
 }
 if(stage>=1&&!process.env.LAYOUT){
   await build({entryPoints:['tests/fixtures.js'],bundle:true,define:{__INLINE_ASSETS__:'null'},
     loader:{'.vert':'text','.frag':'text','.glsl':'text'},outfile:'dist/fixtures.js'})
   await writeFile('dist/fixtures.html','<link rel="icon" href="data:,"><style>*{margin:0}</style><canvas></canvas><script src="fixtures.js"></script>')
   await ready(page,origin+'fixtures.html')
   if(stage===4){
     const stress=await page.evaluate(()=>window.audioStress())
     console.log('Web Audio',stress);assert.deepEqual(stress,{left:0,played:500})
   }
   for(const key of ['chase','reflection','water','under','reef','fjord',...(stage>=3?['alignment','heart']:[])]){
     await page.evaluate(name=>window.picture(name),key)
     await shot(page,key)
   }
 }
 await page.close()
 if(stage>=4)await browserChecks(tab,ready,shot)
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}

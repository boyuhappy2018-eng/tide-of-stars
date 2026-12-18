import assert from 'node:assert/strict'
export async function verifyLayout(page,label){
 const result=await page.evaluate(()=>{
   const errors=[],rect=e=>e.getBoundingClientRect()
   const controls=[...document.querySelectorAll('button,a,input,select,#stick')]
     .filter(e=>rect(e).width>0)
   for(const e of controls){
     const {width,height,x,right}=rect(e)
     if(width<43.9||height<43.9||x<-.5||right>innerWidth+.5)errors.push([e.id||e.textContent,width,height,x])
   }
   const meter=document.querySelector('#meter')
   if(rect(meter).width){
     document.querySelector('#speed').textContent='38.5 m/s'
     document.querySelector('#alt').textContent='深 56 m'
     if(rect(meter).width<148||rect(meter.lastElementChild).x-rect(meter.firstElementChild).right<8)errors.push('telemetry overlap')
   }
   const boxes=controls.concat([...document.querySelectorAll('#mission,#instrument,#hint,#bearing,#hero h1,.motto')].filter(e=>rect(e).width))
   for(let i=0;i<boxes.length;i++)for(const b of boxes.slice(i+1)){
     const a=boxes[i],r=rect(a),s=rect(b)
     if(Math.min(r.right,s.right)-Math.max(r.x,s.x)>.5&&Math.min(r.bottom,s.bottom)-Math.max(r.y,s.y)>.5)errors.push('overlap '+(a.id||a.dataset.action)+' '+(b.id||b.dataset.action))
   }
   return errors
 })
 assert.deepEqual(result,[],label+' layout '+JSON.stringify(result))
}
export async function fps(page,count){
 return page.evaluate(async frames=>{
   const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   for(let i=0;i<18;i++)await next()
   const g=document.querySelector('canvas').getContext('webgl2')
   const ext=g.getExtension('EXT_disjoint_timer_query_webgl2')
   const queries=[],times=[]
   let last=await next()
   for(let i=0;i<frames;i++){
     if(ext&&i%3===0){
       const query=g.createQuery()
       g.beginQuery(ext.TIME_ELAPSED_EXT,query)
       queries.push(query)
     }
     const now=await next()
     if(ext&&i%3===0)g.endQuery(ext.TIME_ELAPSED_EXT)
     times.push(now-last);last=now
   }
   const gpu=[]
   if(ext&&!g.getParameter(ext.GPU_DISJOINT_EXT)){
     for(const q of queries){
       if(g.getQueryParameter(q,g.QUERY_RESULT_AVAILABLE))gpu.push(g.getQueryParameter(q,g.QUERY_RESULT)*1e-6)
       g.deleteQuery(q)
     }
   }
   const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)]
   const avg=times.reduce((a,b)=>a+b,0)/frames
   return {fps:+(1000/avg).toFixed(1),median:median(times).toFixed(1),gpu:gpu.length?median(gpu).toFixed(2):null,gl:g.getError(),
     size:document.body.dataset.resolution,first:Math.round(performance.getEntriesByName('interactive')[0].startTime)}
 },count)
}
export async function browserChecks(tab,ready,shot){
 for(const [width,height,dpr] of [[390,844,2],[768,1024,2],[1280,720,1],[2560,1080,1],[1920,1080,1]]){
   const p=await tab(width,height,dpr)
   try{
     await ready(p)
     await verifyLayout(p,width+' cover');await shot(p,'home'+width)
     await p.click('[data-action=story]')
     await p.waitForFunction(()=>document.body.dataset.mode==='VOYAGE')
     await verifyLayout(p,width+' hud');await shot(p,'hud'+width)
     if(width===390||width===1920){
       const timing=await fps(p,120)
       console.log(width,JSON.stringify(timing))
       assert.equal(timing.gl,0)
       if(timing.fps<(width===390?30:59)||timing.first>=1200||Number(timing.gpu)>=12)console.log('Timing target missed at '+width)
     }
     await p.click('#flight [data-action=back]')
     await p.waitForSelector('#pause:visible')
     await verifyLayout(p,width+' pause');await shot(p,'settings'+width)
     await p.click('#pause [data-action=photo]')
     await p.waitForSelector('#photo:visible')
     await verifyLayout(p,width+' photo')
     if(width===390)await shot(p,'photo390')
     if(width===1920&&process.env.TEST_8K){
       await p.click('#photo [data-action=photo]')
       await p.keyboard.press('Escape')
       await p.selectOption('#tier','cinema')
       await p.evaluate(()=>{const el=document.querySelector('#ssaa');el.value=200;el.dispatchEvent(new Event('change',{bubbles:true}))})
       await p.waitForFunction(()=>document.body.dataset.resolution==='3840x2160')
       console.log('4K INTERNAL',await p.innerText('#pixels'))
       await p.click('#pause [data-action=resume]');await shot(p,'ssaa4k')
     }
   }finally{await p.close()}
 }
}

import {load} from '../core/storage.js'
import {distance,dot,sub,clamp} from '../core/math.js'
import {maxRatio,nativeSize} from '../render/quality.js'
import {dimensions} from '../render/photoExport.js'
import {acts} from '../sim/course.js'
const el=id=>document.getElementById(id)
export function hudController(game,caps,act){
 const {state,settings,rig}=game
 let timer,previous=''
 const message=(text,duration=2.5)=>{
   el('toast').textContent=text;el('toast').hidden=false
   clearTimeout(timer);timer=setTimeout(()=>el('toast').hidden=true,duration*1000)
 }
 function select(id,entries){
   el(id).replaceChildren(...entries.map(([value,title])=>new Option(title,value)))
 }
 select('samples', [['','随预设'],['0','FXAA'],...caps.samples.map(x=>[x,x+'× MSAA'])])
 const sizes=[1024,2048,4096,8192,16384,caps.limit]
 select('atlas',[['','随预设'],...[...new Set(sizes)].filter(x=>x<=caps.limit).map(x=>[x,x+'²'])])
 select('choice',[['native','原生'],[3840,'4K'],[5120,'5K'],[7680,'8K'],['max','硬件极限']].map(([v,n])=>[v,n+' · '+dimensions(v,caps).join(' × ')]))
 function sync(){
   const limit=Math.floor(100*maxRatio(nativeSize(),caps))
   el('ssaa').max=limit
   for(const field of document.querySelectorAll('[data-setting]')){
     if(field.type==='checkbox')field.checked=settings[field.id]
     else field.value=field.id==='ssaa'?Math.round(100*settings.ssaa):settings[field.id]??''
   }
   el('ratio').textContent=Math.min(limit,Math.round(settings.ssaa*100))+'%'
   el('ssaa').title='最多 '+limit+'% · 原生 '+nativeSize().join(' × ')
   el('limit').textContent='设备上限  '+caps.limit+' px　·　'+(caps.samples.at(-1)||0)+'× MSAA　·　超采样 '+limit+'%'
   for(const item of document.querySelectorAll('[data-ratio]'))item.disabled=Number(item.dataset.ratio)>limit
 }
 sync();addEventListener('resize',sync)
 for(const item of document.querySelectorAll('[data-ratio]'))item.addEventListener('click',()=>{
   settings.ssaa=Number(item.dataset.ratio)/100
   act('setting');sync();item.blur()
 })
 document.addEventListener('input',e=>{
   const field=e.target,id=field.id,v=field.value
   if(field.hasAttribute('data-setting')){
     if(id==='tier'){settings.atlas=null;settings.samples=null}
     if(id==='ssaa'){el('ratio').textContent=v+'%';return}
     settings[id]=field.type==='checkbox'?field.checked:id==='tier'?v:v===''?null:Number(v)/(id==='ssaa'?100:1)

     act('setting');sync()
   }else if(id==='photoFov'||id==='range')rig[id]=+v
   else if(id==='choice')game.choice=v
   else if(['dof','palette','rate','depth'].includes(id))game[id]=+v
 })
 el('ssaa').addEventListener('change',e=>{
   settings.ssaa=Number(e.target.value)/100
   act('setting');sync()
 })
 const text=(id,value)=>{if(el(id).textContent!==value)el(id).textContent=value}
 const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 const touch=matchMedia('(pointer:coarse),(max-width:780px)')
 let count=0,duration=0,fps=0
 function compass(vp,node,w){
   const pointer=el('bearing')
   if(!node){pointer.hidden=true;return}
   const a=node.pos
   const project=j=>vp[j]*a[0]+vp[4+j]*a[1]+vp[8+j]*a[2]+vp[12+j]
   const z=project(3),x=project(0)/Math.max(.01,Math.abs(z)),y=-project(1)/Math.max(.01,Math.abs(z))
   const delta=sub(a,w.pos),dist=distance(a,w.pos)
   const missed=dot(delta,node.normal)<0
   pointer.hidden=z>0&&Math.abs(x)<.78&&Math.abs(y)<.67&&!missed
   if(pointer.hidden)return
   const angle=Math.atan2(y,x)
   pointer.style.left=(50+Math.cos(angle)*(touch.matches?35:40))+'%'
   pointer.style.top=(50+Math.sin(angle)*(touch.matches?18:29))+'%'
   pointer.firstElementChild.style.transform='rotate('+(angle+Math.PI/2)+'rad)'
   pointer.lastElementChild.textContent=missed?'绕回正面':Math.round(dist)+' m'
 }
 function changed(mode){
   previous=mode
   el('cover').hidden=mode!=='COVER'
   el('pause').hidden=mode!=='PAUSED'
   el('photo').hidden=mode!=='PHOTO'
   el('film').hidden=mode!=='PROLOGUE'
   if(mode==='COVER'){
     const best=load('best')
     text('best',best?'竞速纪录  '+time(best.time)+'   ·   纯净领航':'')
   }
   if(mode==='PAUSED'){
     el('pause').scrollTop=0;sync()
     const from=state.previous,free=from==='SANCTUARY',settingsOnly=from==='COVER',playing=free||from==='VOYAGE'
     text('caption',settingsOnly?'显示与声音':playing?'航行暂停':'序章暂停')
     el('pause').querySelector('[data-action=resume]').textContent=settingsOnly?'完成':'继续'
     el('pause').querySelector('[data-action=photo]').hidden=!playing
     el('pause').querySelector('[data-action=home]').hidden=settingsOnly
     el('switches').hidden=!playing
     el('switches').firstElementChild.textContent=free?'回到逐星之旅':'星海漫游'
     el('switches').firstElementChild.hidden=!!game.world?.finished
     el('switches').lastElementChild.textContent=game.trail?'停止织星':'开始织星'
     el('assist').parentElement.hidden=free||!playing&&!settingsOnly
     el('invert').parentElement.hidden=from==='PROLOGUE'
     const keys='W / S  升潜　 A / D  转向　 空格 / Shift  冲刺　 X  减速\n双击 A / D 或 R 翻滚　 鼠标右键环视　 滚轮调距\n1 / 2 / 3 或 C 视角　 G 切换航线　 T 织星　 P 拍照\nQ 声呐　 长按 Q 鲸歌　 H 界面　 M 音乐　 F 全屏'
     const gestures='拖动摇杆或滑动屏幕升潜转向，长按屏幕冲刺。轻触鲸歌发出声呐，长按召唤幼鲸。星形按钮可开启织星。'
     text('manual',playing?(touch.matches?gestures:keys)+(free?'':'\n顺着星流从正面穿过金环，第一幕后可召唤幼鲸。'):from==='PROLOGUE'?'Esc 暂停或继续　 M 音乐　 F 全屏':'电影级开启全分辨率倒影与硬件支持的最高多重采样。超采样按屏幕原生像素计算。')
   }
   if(mode==='PHOTO'){
     el('photo').scrollTop=0
     for(const id of ['photoFov','range'])el(id).value=rig[id]
     for(const id of ['dof','palette','rate','depth'])el(id).value=game[id]
   }
 }
 function update(vp,r,dt){
   const {world,w}=game
   if(previous!==state.mode)changed(state.mode)
   el('flight').hidden=!state.flying||game.hide===true
   count++;duration+=dt
   if(duration>=.75){fps=Math.round(count/duration);count=duration=0}
   if(previous==='COVER'){
     const icon=el('cover').querySelector('[data-action=mute] use')
     const target=settings.muted?'#i-mute':'#i-sound'
     if(icon.getAttribute('href')!==target)icon.setAttribute('href',target)
   }
   if(previous==='PAUSED')text('pixels',r.size.slice(0,2).join(' × ')+(fps?' · '+fps+' FPS · ':' · ')+(r.config.samples?r.config.samples+'× MSAA':'FXAA')+' · 反射 '+Math.round(r.config.reflection*100)+'%')
   if(previous==='PHOTO'){
     text('brush',game.paint?'返回环视':'画笔')
     el('range').value=rig.range
   }
   if(!state.flying||game.hide)return
   const voyage=previous==='VOYAGE',node=voyage?world.node:null
   const deep=w.pos[2]<0,dist=node?Math.round(distance(node.pos,w.pos)):0
   text('journey',voyage?(world.endless?'无尽星潮':acts[world.act]):'星海漫游')
   text('points',node?node.name+'  '+world.earned+(world.endless?'':' / '+world.route.length)+'　·　'+dist+' m':game.trail?'✦ 织星中':'自由航行')
   text('chain',(world.race?time(world.elapsed)+'  ':'')+(voyage?world.score+' 分  '+(world.combo?'× '+world.combo:''):w.slip>.7?'双鲸伴游':''))
   text('speed',w.speed.toFixed(1)+' m/s')
   text('alt',(deep?'深 ':'高 ')+Math.round(Math.abs(w.pos[2]))+' m')
   text('medium',world.boost?'极光加速':w.skim>.7?'镜面滑翔':world.cd>0?'声呐  '+world.cd.toFixed(1)+' s':(deep?'蓄能 '+Math.round(w.charge*100)+'%':'星潮巡航'))
   el('energy').style.strokeDasharray=(w.energy*100)+' 100'
   el('charge').style.strokeDasharray=(w.charge*100)+' 100'
   compass(vp,node,w)
   const hint=touch.matches?(deep?'轻触鲸歌探测星珠 · 上滑跃出海面':'滑动升潜转向 · 长按冲刺'):
    !voyage?'G 逐星　 T 织星　 长按 Q 召唤幼鲸　 P 拍照':
    deep?'Q 回声探测　 W + 空格 破浪跃出':
    world.earned<2?'W 上升　 S 下潜　 A D 转向　 空格 冲刺　 C 视角':
    world.act===1?'贴海飞行补能　 双击 A / D 翻滚　 长按 Q 鲸歌':
    world.act===2?'乘极光加速　 穿越星盘中心':'S 下潜蓄能　 Q 声呐　 C 视角'
   text('hint',hint)
 }
 return {message,update}
}

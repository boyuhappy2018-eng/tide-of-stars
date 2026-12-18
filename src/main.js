import {adaptiveScore} from './audio/adaptiveScore.js'
import {asset} from './core/assets.js'
import {renderer} from './render/renderer.js'
import {coverScene,baseScene} from './core/scenes.js'
import {stateMachine} from './core/stateMachine.js'
import {pilot,roll,fixedClock} from './sim/whalePhysics.js'
import {frame,cameraRig,enterPhoto} from './sim/cameraRig.js'
import {inputController} from './input/inputController.js'
import {approach} from './core/math.js'
import {worldSim} from './sim/worldSim.js'
import {studio} from './sim/studio.js'
import {prologue} from './core/prologue.js'
import {load,save} from './core/storage.js'
import {exportPNG} from './render/photoExport.js'
import {adaptive} from './render/quality.js'
import {hudController} from './ui/hudController.js'

const canvas=document.querySelector('#ocean')
function fail(error){
 console.error(error)
 const panel=document.querySelector('#error')
 panel.hidden=false;panel.textContent=error.message
}
async function start(){
 const bytes=await asset('sculpture_v2.bin')
 let r=renderer(canvas,bytes),lost=false
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;act('blur')})
 canvas.addEventListener('webglcontextrestored',()=>{
   try{r=renderer(canvas,bytes);lost=false}catch(error){fail(error)}
 })
 const state=stateMachine(),rig=cameraRig(),art=studio(),resolution=adaptive()
 const settings={invert:false,assist:false,tier:'auto',ssaa:1,mix:.58,muted:false,samples:null,atlas:null,...load('settings',{})}
 const game={state,rig,settings,pan:0,tilt:0,paint:false,rate:1,trail:false,palette:0,dof:0,depth:38,choice:'native',busy:false}
 let s=baseScene(),w=pilot(),clock=fixedClock(),elapsed=0,last=performance.now(),returning=false,world,movie,stamp=0
 let audio,score
 function unlock(){
   if(!window.AudioContext)return
   if(!audio){audio=new AudioContext();score=adaptiveScore(audio)}
   if(audio.state==='suspended')audio.resume().catch(()=>{})
 }
 addEventListener('pointerdown',unlock,{capture:true})
 addEventListener('keydown',unlock,{capture:true})
 const hud=hudController(game,r.caps,act)
 const announce=hud.message
 function begin(mode){
   if(!state.send(mode==='free'?'free':'start'))return
   s=baseScene();w=pilot();s.whale=w;clock=fixedClock()
   Object.assign(rig,cameraRig());s.camera=frame(rig,w,0,innerWidth/innerHeight)
   world=worldSim(mode,event)
   Object.assign(game,{w,s,world,trail:false,rate:1,paint:false,dof:0,palette:0})
   if(mode==='trial')world.pure=!settings.assist
 }
 function home(){
   movie?.dispose();movie=null;art.finish();state.send('home')
   game.trail=false;game.paint=false;game.rate=1
 }
 function act(action,e){
   if(game.busy&&!['blur','mute'].includes(action))return
   if(action==='setting'||action==='mute'){
     if(action==='mute')settings.muted=!settings.muted
     save('settings',settings)
     if(movie)movie.audio.volume=settings.muted?0:settings.mix
   }else if(action==='full'){
     const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
     p?.catch(()=>announce('当前浏览器不支持全屏'))
   }else if(state.mode==='COVER'){
     if(['enter','story','free','trial','endless'].includes(action))begin(action==='enter'?'story':action)
     if(action==='release')returning=true
     if(action==='pan')returning=false
     if(action==='options')state.send('pause')
     if(action==='film'){
       game.busy=true;announce('正在载入序章')
       prologue().then(track=>{
         movie=track;stamp=0;state.send('film')
         movie.audio.volume=settings.muted?0:settings.mix
         movie.audio.play().catch(()=>announce('按 M 开启声音'))
       }).catch(()=>announce('序章加载失败，请稍后重试')).finally(()=>game.busy=false)
     }
   }else if(action==='home')home()
   else if(action==='back'||action==='blur'||action==='resume'){
     if(state.flying||state.mode==='PROLOGUE'){
       movie?.audio.pause();state.send('pause')
     }else if(action!=='blur'){
       art.finish();game.paint=false;state.send('back')
       if(movie)movie.audio.play().catch(()=>{})
     }
   }else if(action==='switch'||action==='trail'){
     if(state.mode==='PAUSED'&&['SANCTUARY','VOYAGE'].includes(state.previous))state.send('back')
     if(!state.flying)return
     if(action==='switch'){
       if(world.finished){announce('星盘已点亮 · 回到主菜单可重玩');return}
       world.abandon();state.send('switch')
       announce(state.mode==='VOYAGE'?'回到航线':'星海漫游')
     }
     if(action==='trail'){game.trail=!game.trail;if(!game.trail)art.finish();announce(game.trail?'织星已开启':'星图已保存')}
   }else if(action==='photo'){
     if(state.mode==='PAUSED'&&state.previous==='COVER')return
     if(state.mode==='PAUSED'&&state.previous!=='PROLOGUE')state.send('back')
     if(state.flying){enterPhoto(rig,w,s.camera);art.finish()}
     else {art.finish();game.paint=false}
     state.send('photo')
   }else if(state.mode==='PHOTO'){
     if(action==='brush'){art.finish();game.paint=!game.paint}
     if(action==='stamp'){art.finish();art.paint(e,s.camera,game.depth)}
     if(action==='draw')art.paint(e,s.camera,game.depth)
     if(action==='finishStroke')art.finish()
     if(['undo','clear','json'].includes(action))art[action]()
     if(action==='share')art.share().then(()=>announce('已复制星图链接')).catch(()=>art.json())
     if(action==='export'){
       game.busy=true
       exportPNG(r,s,game.choice,(i,n)=>announce('绘制星图  '+i+' / '+n))
        .then(()=>announce('PNG 已导出')).catch(err=>announce(err.message)).finally(()=>game.busy=false)
     }
   }else if(state.flying){
     if(action==='hide')game.hide=!game.hide
     if(action==='roll'||action==='leftRoll')roll(w,action==='roll'?1:-1)
     if(action==='sonar')world.pulse(w)
     if(action==='sing')world.sing(w,state.mode==='VOYAGE')
     if(action==='view')rig.view=(rig.view+1)%3
     if(['chase','crown','wing'].includes(action))rig.view=['chase','crown','wing'].indexOf(action)
   }
 }
 const input=inputController(canvas,game,act)
 function event(type,arg){
   score?.event(type)
   if(type==='breach')s.flash=.62
   if(type==='ignite')announce(arg+' · 点亮')
   if(type==='act')announce(arg===1?'第二幕　沧溟凌空  ·  幼鲸归队':'第三幕　星潮合朔')
   if(type==='locked')announce('第一幕后可召唤幼鲸')
   if(type==='bloom')announce('水母上涌　蓄能 +25%')
   if(type==='sing')announce('鲸群回应')
   if(type==='finish'){
     state.send('finish')
     announce('合朔完成　'+(world.race?arg+(world.pure?' · 纯净领航':''):'星海漫游'),8)
   }
 }
 function draw(now){
   const dt=Math.min(.1,Math.max(0,(now-last)*.001))
   last=now
   if(lost||document.hidden)return
   elapsed+=dt
   const controls=input(dt)
   const aspect=innerWidth/innerHeight
   const dims=resolution(dt,settings.tier,settings.ssaa,r.caps)
   if(!game.busy||!r.config)r.resize(...dims,settings.samples,settings.atlas)
   let scene=s
   if(state.mode==='COVER'||state.mode==='PAUSED'&&state.previous==='COVER'){
     if(returning){
       game.pan=approach(game.pan,0,3,dt);game.tilt=approach(game.tilt,0,3,dt)
     }
     scene=coverScene(aspect,elapsed,game.pan,game.tilt)
     scene.threads=[];scene.motes=[];art.present(scene)
   }else if(movie){
     if(state.mode==='PROLOGUE')stamp+=dt
     if(stamp>=28){home();return}
     scene=movie.frame(stamp,aspect)
   }else{
     if(state.flying){
       clock(dt*game.rate,d=>{
         world.step(w,s,controls,d,state.mode==='VOYAGE',settings.assist)
         if(game.trail)art.trail(w)
       })
       s.camera=frame(rig,w,dt,aspect)
       Object.assign(s,{charge:w.charge,breach:w.breach,breachSpeed:w.breachSpeed,rollSpark:w.rollSpark,skim:w.skim})
     }else if(state.mode==='PHOTO')s.camera=frame(rig,w,dt,aspect,true)
     world.present(w,s,(state.flying?state.mode:state.previous)==='VOYAGE')
     art.present(s)
     if(!world.endless||state.mode==='PHOTO')s.palette=game.palette
     s.dof=game.dof;s.focus=state.mode==='PHOTO'?rig.range:19
   }
   scene.dt=dt;scene.wall=elapsed;scene.timeScale=game.rate
   const vp=r.draw(scene)
   score?.update(scene,world,game)
   hud.update(vp,r,dt)
   document.body.dataset.resolution=r.size.slice(0,2).join('x')
   document.body.dataset.mode=state.mode
   document.body.dataset.view=rig.view
   document.body.dataset.alt=w.pos[2].toFixed(1)
   document.body.dataset.x=w.pos[0].toFixed(1)
   if(!document.body.dataset.ready){
     if(r.gl.getError())throw Error('WebGL 初始化失败')
     document.body.dataset.ready='true'
     performance.mark('interactive')
   }
 }
 function loop(now){
   try{draw(now);requestAnimationFrame(loop)}catch(error){fail(error)}
 }
 requestAnimationFrame(loop)
}
start().catch(fail)

import {SONG_HOLD} from '../core/constants.js'
import {clamp,approach} from '../core/math.js'
const shortcuts={KeyH:'hide',KeyC:'view',Digit1:'chase',Digit2:'crown',Digit3:'wing',KeyG:'switch',KeyP:'photo',Escape:'back',KeyR:'roll',KeyT:'trail',Enter:'enter',KeyM:'mute',KeyF:'full'}
const movement=['KeyW','KeyA','KeyS','KeyD','KeyQ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','ShiftLeft','ShiftRight','KeyX']
const dead=x=>Math.abs(x||0)<.14?0:Math.sign(x)*(Math.abs(x)-.14)/.86
export function inputController(canvas,game,act){
 const keys=new Set(),holds=new Map(),taps=new Map()
 let drag,call=0,called=false,boostHeld=false,padKeys=[]
 const down=(...codes)=>codes.some(k=>keys.has(k)||[...holds.values()].includes(k))
 const editable=e=>/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
 const {state,rig,settings}=game
 function rollTap(code){
   const now=performance.now()
   if(now-(taps.get(code)??-999)<285){act(code==='KeyA'?'leftRoll':'roll');taps.delete(code)}
   else taps.set(code,now)
 }
 function reset(){
   keys.clear();holds.clear();taps.clear();drag=null;call=0;called=false;boostHeld=false
   rig.look.fill(0);document.body.removeAttribute('data-touch')
 }
 addEventListener('blur',()=>{reset();act('blur')})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();act('blur')}})
 addEventListener('keydown',e=>{
   const k=e.code
   if(e.metaKey||e.ctrlKey||e.altKey||(editable(e)&&k!=='Escape'))return
   if(!movement.includes(k)&&!shortcuts[k])return
   if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(k)&&!state.flying)return
   e.preventDefault()
   if(e.repeat||keys.has(k))return
   keys.add(k)
   if(k==='KeyQ'&&state.flying)call=.0001
   if(k==='KeyA'||k==='KeyD')rollTap(k)
   if(shortcuts[k])act(shortcuts[k])
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 document.addEventListener('click',e=>{
   const button=e.target.closest('[data-action]')
   if(button){act(button.dataset.action);button.blur()}
 })
 document.addEventListener('pointerdown',e=>{
   const button=e.target.closest('[data-hold]')
   if(button){
     if(button.dataset.hold==='KeyQ')call=.0001
     button.setPointerCapture(e.pointerId);holds.set(e.pointerId,button.dataset.hold)
     return
   }
   const stick=e.target.closest('#stick')
   if((e.target!==canvas&&!stick)||drag)return
   if(state.mode==='PAUSED'||game.busy)return
   if(state.mode==='COVER')act('pan')
   const [x,y]=[e.clientX,e.clientY]
   drag={x,y,id:e.pointerId,dx:0,dy:0,start:performance.now(),stick,mode:state.mode,
     look:e.button===2,ink:state.mode==='PHOTO'&&game.paint&&e.button!==2}
   if(stick){
     const rect=stick.getBoundingClientRect()
     drag.x=rect.left+rect.width/2;drag.y=rect.top+rect.height/2
   }
   e.target.setPointerCapture(e.pointerId)
   if(drag.ink)act('stamp',e)
 })
 addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId||state.mode!==drag.mode)return
   const x=e.clientX-drag.x,y=e.clientY-drag.y
   const dx=x-drag.dx,dy=y-drag.dy
   drag.dx=x;drag.dy=y
   if(drag.ink)act('draw',e)
   else if(state.mode==='PHOTO'){
     rig.orbit-=dx*.006;rig.tilt=clamp(rig.tilt+dy*.006,-1.49,1.49)
   }else if(state.mode==='COVER'){
     game.pan=clamp(game.pan-dx*.004,-.91,.91);game.tilt=clamp(game.tilt+dy*.016,-1.3,6)
   }else if(drag.look){
     rig.look=[-x*.006,clamp(y*.005,-1.28,1.28)]
   }else if(drag.stick){
     const m=37/Math.max(37,Math.hypot(x,y))
     drag.stick.style.setProperty('--tx',x*m+'px');drag.stick.style.setProperty('--ty',y*m+'px')
   }
 })
 function end(e){
   holds.delete(e.pointerId)
   if(drag?.id!==e.pointerId)return
   drag.stick?.removeAttribute('style')
   if(drag.ink)act('finishStroke')
   if(drag.mode==='COVER')act('release')
   drag=null
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])addEventListener(type,end)
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('wheel',e=>{
   e.preventDefault()
   if(state.mode==='PHOTO')rig.range=clamp(rig.range*Math.exp(e.deltaY*.001),6,190)
   else if(state.flying)rig.zoom=clamp(rig.zoom+e.deltaY*.013,-4,19)
 },{passive:false})
 return dt=>{
   const pad=navigator.getGamepads?.()?.[0]
   const pressed=i=>!!pad?.buttons[i]?.pressed
   for(const [i,action] of [[0,'enter'],[2,'roll'],[3,'view'],[4,'photo'],[8,'switch'],[9,'back']]){
     if(pressed(i)&&!padKeys[i])act(action)
     padKeys[i]=pressed(i)
   }
   const axis=i=>dead(pad?.axes[i])
   if(!drag?.look)for(let i=0;i<2;i++)rig.look[i]=approach(rig.look[i],axis(i+2)*(i?1:2.45),8,dt)
   if(!state.flying){call=0;called=false;return {}}
   if(down('KeyQ')||pressed(1)){
     call+=dt
     if(call>=SONG_HOLD&&!called){act('sing');called=true}
   }else if(call){
     if(!called)act('sonar')
     call=0;called=false
   }
   const steering=drag&&drag.mode===state.mode&&!drag.look
   const scale=drag?.stick?39:Math.min(innerWidth*.17,118)
   const turn=Number(down('KeyD','ArrowRight'))-Number(down('KeyA','ArrowLeft'))+axis(0)+(steering?drag.dx/scale:0)
   const pitch=Number(down('KeyW','ArrowUp'))-Number(down('KeyS','ArrowDown'))-axis(1)-(steering?drag.dy/scale:0)
   boostHeld=steering&&!drag.stick&&performance.now()-drag.start>410&&Math.hypot(drag.dx,drag.dy)<15
   return {turn:clamp(turn,-1,1),pitch:clamp(pitch,-1,1)*(settings.invert?-1:1),boost:down('Space','ShiftRight','ShiftLeft')||pressed(7)||boostHeld,brake:down('KeyX')||pressed(6)}
 }
}

import {foleySynth} from './foleySynth.js'
import {smooth,clamp} from '../core/math.js'
const chords=[[0,7,12,15,19,24,27],[3,10,15,19,22,27,31],[5,12,17,22,24,29,34],[10,17,22,27,29,34,39]]
const hz=n=>92.4986*2**(n/12)
export function voicePool(ctx){
 const live=new Set()
 function voice(dest,freq,at,duration,level,type='sine',end=freq,attack=.012){
   const src=ctx.createOscillator(),amp=ctx.createGain()
   src.type=type
   src.frequency.setValueAtTime(freq,at)
   if(end!==freq)src.frequency.exponentialRampToValueAtTime(end,at+duration*.74)
   amp.gain.setValueAtTime(.00001,at)
   amp.gain.exponentialRampToValueAtTime(Math.max(.00002,level),at+attack)
   amp.gain.exponentialRampToValueAtTime(.00001,at+duration)
   src.connect(amp).connect(dest)
   live.add(src)
   src.onended=()=>{src.disconnect();amp.disconnect();live.delete(src)}
   src.start(at);src.stop(at+duration+.005)
 }
 let next=0,index=0
 function chime(dest,chord){
   const t=ctx.currentTime
   if(t>next+.31)index=0
   const when=Math.max(next,Math.ceil((t+.012)/.08)*.08)
   next=when+.08
   const root=hz(chord[2+index++%5]+12)
   voice(dest,root,when,1.5,.076)
   voice(dest,root*2.005,when,.67,.021)
   return when
 }
 return {live,voice,chime,stop(){for(const src of live)src.stop()}}
}
export function adaptiveScore(ctx){
 const master=ctx.createGain(),filter=ctx.createBiquadFilter(),compress=ctx.createDynamicsCompressor()
 filter.type='lowpass';filter.Q.value=.42;master.gain.value=0
 filter.connect(compress).connect(master).connect(ctx.destination)
 const [pad,glass,bow,horn]=Array.from({length:4},()=>{
   const a=ctx.createGain();a.gain.value=0;a.connect(filter);return a
 })
 const {voice,chime,stop}=voicePool(ctx)
 const fx=foleySynth(ctx,filter,voice)
 const chorus=[-.71,.71].map(pan=>{
   const panner=ctx.createStereoPanner();panner.pan.value=pan;panner.connect(filter);return panner
 })
 let chord=chords[0],index=0,next=0,pulse=0,burst=0
 function event(type){
   const t=ctx.currentTime+.012
   fx.event(type)
   if(['pearl','style','node','bloom'].includes(type))chime(filter,chord)
   if(type==='sonar'){
     voice(filter,369,t,1.85,.14,'sine',739,.032)
     voice(filter,1108,t+.085,1.31,.06,'sine',917)
   }
   if(type==='sing'){
     for(const [delay,ratio] of [[0,1],[.62,1.25],[1.06,1.5]]){
       const singer=ratio===1?filter:chorus[ratio===1.25?0:1]
       voice(singer,138*ratio,t+delay,3.1,.29,'sine',305*ratio,.53)
       voice(singer,277*ratio,t+delay,2.77,.074,'triangle',619*ratio,.46)
     }
   }
   if(type==='breach'||type==='ignite'||type==='finish'){
     burst=t+4
     for(const [i,n] of chord.entries())voice(filter,hz(n),t+.072*i,3.6,.082,'triangle',hz(n),.124)
   }
 }
 return {
   event,
   update(scene,world,game){
     const w=scene.whale,t=ctx.currentTime,wet=smooth(1.2,-1.2,scene.camera.pos[2])
     const change=(n,gain,rate=.28)=>n.gain.setTargetAtTime(gain,t,rate)
     const {settings,state}=game
     change(master,!state.flying||settings.muted?0:settings.mix,.073)
     if(!state.flying)return
     fx.update(w,wet)
     filter.frequency.setTargetAtTime(16500-15050*wet,t,.112)
     change(pad,.54+.35*wet)
     change(glass,world.combo>=2?.83:smooth(14,22,w.speed))
     change(bow,world.act>=1?.73:smooth(15,38,w.pos[2])*.69,.64)
     change(horn,Math.max(clamp((burst-t)/2),world.act===2?.4+scene.climax*.46:0))
     if(t>=next){
       chord=chords[index++%chords.length];next=t+4.8
       for(const [i,n] of chord.slice(0,4).entries()){
         voice(pad,hz(n-12),t,8,.22/(1+i*.49),'sine',hz(n-12)*1.003,1.72)
         for(const detune of [.996,1.004])voice(bow,hz(n+12)*detune,t+.18*i,6.7,.044,'triangle',hz(n+12),1.67)
       }
     }
     const beat=Math.floor(w.phase*2/Math.PI)
     if(pulse!==beat){
       pulse=beat
       voice(glass,hz(chord[2+beat%5]+12),t,.97,.052)
       if(beat%2===0)voice(horn,hz(chord[(beat/2)%4]),t,1.92,.092,'sawtooth',hz(chord[(beat/2)%4])*1.004,.24)
     }
   },
   dispose(){stop();fx.dispose();for(const n of [pad,glass,bow,horn,filter,master,compress,...chorus])n.disconnect()}
 }
}

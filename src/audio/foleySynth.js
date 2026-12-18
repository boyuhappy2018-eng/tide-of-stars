import {clamp,mix} from '../core/math.js'
export function foleySynth(ctx,out,voice){
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1
 function layer(type,pan){
   const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),amp=ctx.createGain(),stereo=ctx.createStereoPanner()
   stereo.pan.value=pan;src.buffer=noise;src.loop=true;f.type=type;f.Q.value=.63;amp.gain.value=0
   src.connect(f).connect(amp).connect(stereo).connect(out)
   src.onended=()=>{src.disconnect();f.disconnect();amp.disconnect();stereo.disconnect()}
   src.start(0,1.3+pan)
   return {src,change(hz,gain){
     f.frequency.setTargetAtTime(hz,ctx.currentTime,.094)
     amp.gain.setTargetAtTime(gain,ctx.currentTime,.088)
   }}
 }
 const water=layer('lowpass',0),surf=layer('bandpass',.12),airL=layer('bandpass',-.82),airR=layer('bandpass',.82)
 return {
   update(w,wet){
     const speed=clamp(w.speed/38),bank=w.bank
     water.change(mix(120,450,speed),wet*(.19+.36*speed))
     surf.change(2350+740*w.skim,w.skim*(.055+.039*speed))
     airL.change(290+770*speed+135*bank,(1-wet)*(.036+.104*speed)*(1-.43*bank))
     airR.change(340+750*speed-145*bank,(1-wet)*(.041+.113*speed)*(1+.43*bank))
   },
   event(type){
     const now=ctx.currentTime+.01
     if(type==='stroke')voice(out,72,now,.38,.049,'sine',37,.041)
     if(type==='plunge'||type==='breach'){
       voice(out,116,now,1.64,.3,'sine',27,.018)
       voice(out,62,now+.099,1.2,.21,'sine',36,.048)
       const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),amp=ctx.createGain()
       src.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(3900,now);f.frequency.exponentialRampToValueAtTime(195,now+1.72)
       amp.gain.setValueAtTime(.0001,now);amp.gain.linearRampToValueAtTime(.26,now+.12);amp.gain.exponentialRampToValueAtTime(.0001,now+2)
       src.connect(f).connect(amp).connect(out)
       src.onended=()=>{src.disconnect();f.disconnect();amp.disconnect()}
       src.start(now);src.stop(now+2.1)
       if(type==='breach')for(let i=0;i<7;i++){
         const hz=1700*.87**i
         voice(out,hz,now+.17+i*i*.025,.31,.022,'sine',hz*.73,.006)
       }
     }
   },
   dispose(){for(const item of [water,surf,airL,airR])item.src.stop()}
 }
}

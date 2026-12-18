export function capabilities(gl,format){
 const maxTex=gl.getParameter(gl.MAX_TEXTURE_SIZE),maxRB=gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)
 const viewport=gl.getParameter(gl.MAX_VIEWPORT_DIMS)
 const supported=f=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,f,gl.SAMPLES))
 const maxSamples=gl.getParameter(gl.MAX_SAMPLES)
 const depth=supported(gl.DEPTH_COMPONENT24)
 const samples=supported(format).filter(x=>x>1&&x<=maxSamples&&depth.includes(x)).sort((a,b)=>a-b)
 return {maxTex,maxRB,maxSamples,samples,limit:Math.min(maxTex,maxRB,...viewport)}
}
export const nativeSize=()=>[Math.round(innerWidth*devicePixelRatio),Math.round(innerHeight*devicePixelRatio)]
export function maxRatio([w,h],caps){return caps.limit/Math.max(w,h)}
export function qualitySettings(tier,caps,samples,textureSize){
 const cinema=tier==='cinema',high=cinema||tier==='ultra'
 const atlas=Math.min(caps.limit,textureSize||(high?4096:tier==='low'?1024:2048))
 return {atlas,reflection:high?1:tier==='low'?.5:.71,
  samples:samples==='max'||samples==null&&cinema?caps.samples.at(-1)||0:
   caps.samples.includes(+samples)?+samples:high&&samples==null?caps.samples.at(-1)||0:0}
}
export function adaptive(){
 let elapsed=0,frames=0,rate=1,previous=''
 return (dt,tier,ssaa,caps)=>{
   const native=nativeSize(),ceiling=maxRatio(native,caps)
   if(tier!==previous){rate=1;elapsed=0;frames=0;previous=tier}
   if(tier==='auto'){
     elapsed+=dt;frames++
     if(elapsed>1.6){
       const fps=frames/elapsed
       if(fps<51)rate*=Math.sqrt(fps/58)
       else if(fps>58&&rate<1)rate=Math.min(1,rate*1.075)
       rate=Math.max(.75/devicePixelRatio,rate)
       elapsed=frames=0
     }
   }
   const ratio=Math.min(ceiling,ssaa*rate)
   return [...native.map(x=>Math.round(x*ratio)),tier]
 }
}

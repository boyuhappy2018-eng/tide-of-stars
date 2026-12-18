import downsample from '../../shaders/downsample.frag'
import volume from '../../shaders/volume.frag'
import blur from '../../shaders/bloom.frag'
import tone from '../../shaders/grade.frag'
import fxaa from '../../shaders/fxaa.frag'
export function postPass({gl,format,pass,sample,full,target}){
 const kawase=pass(null,blur),grade=pass(null,tone),aa=pass(null,fxaa)
 const composite=pass(null,downsample),shafts=pass(null,volume)
 let scene,resolve,ldr,rays,filtered,down=[],up=[],allocated=[]
 function make(...args){
   const buffer=target(...args)
   allocated.push(buffer);return buffer
 }
 function blurTo(input,output,mode,base){
   output.begin();const at=kawase.use()
   gl.uniform1i(at('mode'),mode);sample(at,'source',1,input.color)
   sample(at,'base',2,(base||input).color);full()
 }
 return {
   resize(w,h,{samples,reflection}){
     for(const a of allocated)a.release()
     allocated=[];down=[];up=[]
     resolve=make(w,h,true)
     scene=samples?make(w,h,true,format,samples):resolve
     ldr=make(w,h,false,gl.RGBA8)
     filtered=samples?ldr:make(w,h,false,gl.RGBA8)
     rays=make(w*reflection,h*reflection)
     for(let i=1;i<=5;i++){
       down.push(make(w>>i,h>>i))
       if(i<5)up.push(make(w>>i,h>>i))
     }
   },
   get scene(){return scene},
   present(s){
     const {w,h}=scene
     gl.disable(gl.DEPTH_TEST)
     if(scene!==resolve){
       gl.bindFramebuffer(gl.READ_FRAMEBUFFER,scene.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,resolve.fb)
       gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
     }
     if(s.camera.pos[2]<1.2){
       rays.begin();const at=shafts.use()
       sample(at,'depthMap',2,resolve.z);gl.uniform1i(at('steps'),s.high?32:12);full()
     }
     for(let i=0;i<5;i++)blurTo(i?down[i-1]:resolve,down[i],i?1:0)
     let last=down[4]
     for(let i=3;i>=0;i--){blurTo(last,up[i],2,down[i]);last=up[i]}
     ldr.begin()
     const at=grade.use()
     sample(at,'shafts',4,rays.color);gl.uniform1i(at('cinema'),s.high?1:0)
     sample(at,'source',1,resolve.color);sample(at,'bloom',2,last.color);sample(at,'depthMap',3,resolve.z);full()
     if(scene===resolve){filtered.begin();sample(aa.use(),'source',1,ldr.color);full()}
     if(s.camera.tile){filtered.begin();return}
     const ow=gl.drawingBufferWidth,oh=gl.drawingBufferHeight
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,ow,oh)
     const output=composite.use();sample(output,'source',1,filtered.color)
     gl.uniform2f(output('outputSize'),ow,oh);full()
   }
 }
}

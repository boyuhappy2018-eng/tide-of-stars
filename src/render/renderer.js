import {capabilities,qualitySettings,nativeSize} from './quality.js'
import {waveHeight} from '../core/basin.js'
import {device} from './glContext.js'
import {createBuffers} from './uniformBuffers.js'
import {terrainBaker} from './terrainBaker.js'
import {skinBaker,meshes} from './meshLoader.js'
import {postPass} from './postPass.js'
import {oceanPass} from './oceanPass.js'
import {particlePass} from './particlePass.js'
import eclipseVert from '../../shaders/eclipse.vert'
import eclipseFrag from '../../shaders/eclipse.frag'
import sky from '../../shaders/sky.frag'
import vert from '../../shaders/model.vert'
import frag from '../../shaders/model.frag'
const rings=['Meridian','Sidereal','Ecliptic','Boreal']
export function renderer(canvas,bytes){
 const gpu=device(canvas),{gl,full,sample,pass}=gpu
 const upload=createBuffers(gl),terrain=terrainBaker(gpu),bake=skinBaker(gpu),post=postPass(gpu)
 const ocean=oceanPass(gpu),particles=particlePass(gpu),heavens=pass(null,sky),model=pass(vert,frag)
 const eclipse=pass(eclipseVert,eclipseFrag)
 const mesh=meshes(gl,bytes)
 gpu.link()
 const caps=capabilities(gl,gpu.format)
 let pigment,detail,settings,requested
 let width,height,tier,textureSize
 function resize(w,h,quality='auto',msaa=null,atlas=null){
   w=Math.max(2,w|0);h=Math.max(2,h|0)
   if(w===width&&h===height&&quality===tier&&msaa===requested&&atlas===textureSize)return
   width=w;height=h;tier=quality;requested=msaa;textureSize=atlas
   const native=nativeSize(),scale=Math.min(1,caps.limit/Math.max(...native))
   canvas.width=Math.round(native[0]*scale);canvas.height=Math.round(native[1]*scale)
   const config=qualitySettings(tier,caps,msaa,atlas)
   if(config.atlas!==settings?.atlas){
     if(pigment){gl.deleteTexture(pigment);gl.deleteTexture(detail)}
     ;[pigment,detail]=bake(config.atlas)
     terrain.bake(config.atlas)
   }
   settings=config
   post.resize(w,h,config)
   ocean.resize(w,h,config.reflection)
 }
 function draw(s){
   s.high=settings.reflection===1
   const vp=upload(s,width,height)
   particles.prepare(s)
   gl.enable(gl.DEPTH_TEST)
   function scene(fb,mirror,clip){
     fb.begin();gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
     gl.frontFace(mirror===-1?gl.CW:gl.CCW)
     gl.enable(gl.CULL_FACE)
     const half=clip||Math.sign(s.camera.pos[2]-waveHeight(...s.camera.pos.slice(0,2),s.time))||1
     const at=model.use(mirror,half)
     sample(at,'inkMap',6,pigment);sample(at,'detailMap',7,detail)
     const scale=at('meshScale')
     const lod=0
     function whale(id,w,size){
       if(clip*w.pos[2]<-10*size)return
       gl.uniform1i(at('instanceId'),id)
       if(id){
         gl.uniform4f(at('instancePos'),...w.pos,size);gl.uniform4fv(at('instanceQuat'),w.q)
         gl.uniform4f(at('instanceMotion'),w.phase,w.bend||0,w.flex||0,w.boost||0)
       }
       mesh('Whale',lod,scale)
     }
     whale(0,s.whale,1)
     s.pod?.forEach((w,i)=>whale(i+1,w,.58-i*.11))
     const ghost=()=>{
       model.use(mirror,half)
       sample(at,'inkMap',6,pigment);sample(at,'detailMap',7,detail)
       gl.enable(gl.CULL_FACE)
       gl.enable(gl.BLEND);gl.blendColor(0,0,0,.31);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE)
       gl.depthMask(false);whale(3,s.ghost,.94);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
     }
     gl.uniform1i(at('instanceId'),0)
     rings.forEach((name,i)=>{gl.uniform1i(at('ringIndex'),i);mesh(name,lod,scale)})
     terrain.draw(mirror,half,s.camera)
     gl.disable(gl.CULL_FACE)
     if(half>0){
       eclipse.use(mirror,half);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
     }
     if(!clip)ocean.draw()
     gl.depthMask(false)
     heavens.use(mirror,clip);full()
     if(s.ghost&&!clip)ghost()
     particles.draw(s,mirror,clip)
   }
   ocean.prepare(scene,s.camera.pos[2]-waveHeight(...s.camera.pos.slice(0,2),s.time))
   scene(post.scene,1,0)
   post.present(s)
   return vp
 }
 return {gl,caps,draw,resize,get config(){return settings},get size(){return [width,height,tier]}}
}

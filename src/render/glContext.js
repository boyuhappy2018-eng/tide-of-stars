import {lattice} from '../core/basin.js'
import preamble from '../../shaders/common.glsl'
import quad from '../../shaders/quad.vert'
export function device(canvas){
 const gl=canvas.getContext('webgl2',{antialias:false,depth:false,alpha:false,stencil:false,powerPreference:'high-performance'})
 if(!gl)throw Error('请开启 WebGL 2 硬件加速')
 const hdr=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float')
 const format=hdr?gl.RGBA16F:gl.RGBA8
 const sources=new Map(),programs=[]
 function compile(type,source){
   if(sources.has(source))return sources.get(source)
   const stage=gl.createShader(type)
   gl.shaderSource(stage,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n'+preamble+'\n'+source)
   gl.compileShader(stage);sources.set(source,stage);return stage
 }
 function pass(vertex,fragment){
   const id=gl.createProgram()
   gl.attachShader(id,compile(gl.VERTEX_SHADER,vertex||quad))
   gl.attachShader(id,compile(gl.FRAGMENT_SHADER,fragment))
   gl.linkProgram(id)
   const locations=new Map()
   const at=key=>{
     if(!locations.has(key))locations.set(key,gl.getUniformLocation(id,key))
     return locations.get(key)
   }
   function use(mirror=1,clip=0){
     gl.useProgram(id);gl.uniform1f(at('mirror'),mirror);gl.uniform1f(at('uClip'),clip)
     return at
   }
   programs.push(id)
   return {use,at,id}
 }
 function link(){
   for(const [source,stage] of sources){
     if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(stage)+source.slice(0,150))
     gl.deleteShader(stage)
   }
   for(const id of programs){
     if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(id))
     for(const [i,name] of ['FrameUBO','PlayerUBO','WorldUBO'].entries()){
       const index=gl.getUniformBlockIndex(id,name)
       if(index!==gl.INVALID_INDEX)gl.uniformBlockBinding(id,index,i)
     }
   }
   sources.clear();programs.length=0
 }
 function bind(unit,texture){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture)}
 function sample(at,name,unit,texture){bind(unit,texture);gl.uniform1i(at(name),unit)}
 function image(w,h,type=format,levels=1,nearest=false){
   const texture=gl.createTexture();bind(12,texture)
   gl.texStorage2D(gl.TEXTURE_2D,levels,type,w,h)
   for(const [key,value] of [[gl.TEXTURE_MAG_FILTER,nearest?gl.NEAREST:gl.LINEAR],
       [gl.TEXTURE_MIN_FILTER,nearest?gl.NEAREST:levels>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],
       [gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,key,value)
   return texture
 }
 function target(w,h,depth=false,type=format,samples=0){
   w=Math.max(1,w|0);h=Math.max(1,h|0)
   const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
   const resources=[]
   function attach(slot,internal,isDepth){
     if(samples){
       const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb)
       gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,internal,w,h)
       gl.framebufferRenderbuffer(gl.FRAMEBUFFER,slot,gl.RENDERBUFFER,rb)
       resources.push(()=>gl.deleteRenderbuffer(rb));return null
     }
     const tex=image(w,h,internal,1,isDepth)
     gl.framebufferTexture2D(gl.FRAMEBUFFER,slot,gl.TEXTURE_2D,tex,0)
     resources.push(()=>gl.deleteTexture(tex));return tex
   }
   const color=attach(gl.COLOR_ATTACHMENT0,type,false)
   const z=depth?attach(gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24,true):null
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer '+w+' × '+h+' incomplete')
   return {fb,w,h,color,z,begin(){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h)},
     release(){for(const remove of resources)remove();gl.deleteFramebuffer(fb)}}
 }
 const noise=image(256,256,gl.RGBA8)
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,256,gl.RGBA,gl.UNSIGNED_BYTE,lattice)
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.REPEAT)
 bind(0,noise);gl.depthFunc(gl.LEQUAL)
 const full=()=>gl.drawArrays(gl.TRIANGLES,0,3)
 return {gl,format,hdr,pass,link,bind,sample,image,target,full}
}

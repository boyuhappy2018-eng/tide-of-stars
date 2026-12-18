import {nativeSize} from './quality.js'
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
export function dimensions(choice,caps,native=nativeSize()){
 const long=Math.max(...native)
 const request=choice==='max'?caps.limit:choice==='native'?long:Number(choice)
 return native.map(x=>Math.max(1,Math.round(x/long*Math.min(request,caps.limit))))
}
// Reuse the HDR targets. A padded asymmetric frustum is rendered into the offscreen
// LDR texture, then read asynchronously via a pixel-pack buffer. The display never resizes.
async function readTile(gl,x,y,w,h){
 const buffer=gl.createBuffer(),bytes=new Uint8ClampedArray(w*h*4)
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buffer)
 gl.bufferData(gl.PIXEL_PACK_BUFFER,bytes.byteLength,gl.STREAM_READ)
 gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,0)
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 gl.flush()
 try{
   while(true){
     await nextFrame()
     const status=gl.clientWaitSync(fence,0,0)
     if(status===gl.WAIT_FAILED||gl.isContextLost())throw Error('图形设备已重置')
     if(status!==gl.TIMEOUT_EXPIRED)break
   }
   gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buffer)
   gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,bytes)
   for(let i=3;i<bytes.length;i+=4)bytes[i]=255
   return new ImageData(bytes,w,h)
 }finally{
   gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteSync(fence);gl.deleteBuffer(buffer)
 }
}
export function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a')
 a.href=url;a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export async function exportPNG(r,scene,choice,progress){
 const [W,H]=dimensions(choice,r.caps)
 const [w,h]=r.size
 const canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
 if(!ctx)throw Error('设备无法分配该尺寸的画布')
 const px=Math.floor(.105*w),py=Math.floor(.135*h),tw=w-2*px,th=h-2*py
 const total=Math.ceil(W/tw)*Math.ceil(H/th)
 let count=0
 const shot=structuredClone(scene)
 try{
   for(let y=0;y<H;y+=th)for(let x=0;x<W;x+=tw){
     progress(++count,total)
     if(r.size[0]!==w||r.size[1]!==h)throw Error('窗口尺寸已变化，请重拍')
     shot.camera.tile=[W/w,H/h,(2*(x-px)+w-W)/w,(2*(y-py)+h-H)/h]
     r.draw(shot)
     const pixels=await readTile(r.gl,px,py,Math.min(tw,W-x),Math.min(th,H-y))
     const stride=pixels.width*4
     for(let i=0;i<Math.floor(pixels.height/2);i++){
       const j=pixels.height-1-i
       const row=pixels.data.slice(i*stride,(i+1)*stride)
       pixels.data.copyWithin(i*stride,j*stride,(j+1)*stride);pixels.data.set(row,j*stride)
     }
     ctx.putImageData(pixels,x,H-y-pixels.height)
   }
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
   if(!blob)throw Error('浏览器无法编码该尺寸')
   download(blob,'星潮-'+W+'x'+H+'.png')
 }finally{canvas.width=canvas.height=0}
}

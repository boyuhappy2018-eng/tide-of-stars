import grid from '../../shaders/sea.vert'
import ocean from '../../shaders/sea.frag'
export function oceanPass({pass,gl,sample,full,target}){
 const sea=pass(grid,ocean)
 let mirror,through,segments,rings
 return {
   resize(w,h,scale){
     segments=Math.ceil(Math.sqrt(w*h)/3);rings=Math.ceil(segments*.6)
     mirror?.release();through?.release()
     mirror=target(w*scale,h*scale,true)
     through=target(w*scale,h*scale,true)
   },
   prepare(draw,z){
     const side=z<0?-1:1
     draw(mirror,-1,side)
     draw(through,1,-side)
   },
   draw(){
     const at=sea.use()
     gl.depthMask(true)
     sample(at,'reflectionMap',1,mirror.color)
     sample(at,'throughMap',2,through.color)
     sample(at,'throughDepth',3,through.z)
     gl.uniform2f(at('grid'),segments,rings)
     gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2*(segments+1),rings)
   }
 }
}

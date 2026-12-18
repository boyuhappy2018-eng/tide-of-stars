import bake from '../../shaders/terrainBake.frag'
import vert from '../../shaders/terrain.vert'
import frag from '../../shaders/terrain.frag'
import {rotate} from '../core/math.js'
import {ARCHES} from '../core/constants.js'
export function terrainBaker(gpu){
 const {gl,pass,sample,full,target}=gpu
 const program=pass(null,bake),surface=pass(vert,frag)
 const indices=[]
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const i=y*65+x;indices.push(i,i+1,i+65,i+1,i+66,i+65)
 }
 const vao=gl.createVertexArray()
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 gl.bindVertexArray(null)
 let map,subdivision
 return {
   bake(size){
     map?.release();subdivision=Math.max(1,Math.round(size/2048))
     const temp=target(size,size);map=target(size,size)
     temp.begin();const at=program.use()
     gl.uniform1i(at('bakeNormals'),0);full()
     map.begin();gl.uniform1i(at('bakeNormals'),1);sample(at,'heights',5,temp.color);full()
     temp.release()
   },
   draw(mirror,clip,camera){
     const at=surface.use(mirror,clip)
     sample(at,'terrain',4,map.color)
     gl.uniform1i(at('mode'),0)
     gl.bindVertexArray(vao)
     const f=rotate(camera.q,[1,0,0])
     for(let j=0;j<8;j++)for(let i=0;i<8;i++){
       const x=(i-3.5)*256-camera.pos[0],y=(j-3.5)*256+550-camera.pos[1]
       if(clip<0&&x*x+y*y>465**2)continue
       if(x*f[0]+y*f[1]<-188-110*Math.abs(f[2])&&mirror>0)continue
       const n=subdivision
       for(let a=0;a<n;a++)for(let b=0;b<n;b++){
         gl.uniform3f(at('patchGrid'),(i+a/n)*64,(j+b/n)*64,1/n)
         gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
       }
     }
     gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.uniform1i(at('mode'),1)
     for(const arch of ARCHES){
       gl.uniform3fv(at('arch'),arch);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,162,24)
     }
   }
 }
}

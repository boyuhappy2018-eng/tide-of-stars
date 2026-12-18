import medusa from '../../shaders/medusa.vert'
import bell from '../../shaders/medusa.frag'
import school from '../../shaders/school.vert'
import fish from '../../shaders/school.frag'
import portal from '../../shaders/portal.vert'
import rune from '../../shaders/portal.frag'
import wake from '../../shaders/wake.vert'
import spray from '../../shaders/wake.frag'
import thread from '../../shaders/thread.vert'
import fiber from '../../shaders/thread.frag'
import points from '../../shaders/points.vert'
import mote from '../../shaders/points.frag'
import sonar from '../../shaders/sonar.vert'
import echo from '../../shaders/sonar.frag'
export function particlePass({gl,pass}){
 const jelly=pass(medusa,bell),shoal=pass(school,fish)
 const ring=pass(portal,rune),sheet=pass(wake,spray),lines=pass(thread,fiber),stars=pass(points,mote),shell=pass(sonar,echo)
 function buffer(sizes,divisor){
   const vao=gl.createVertexArray(),vbo=gl.createBuffer()
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
   let offset=0
   const stride=sizes.reduce((a,b)=>a+b)*4
   sizes.forEach((size,i)=>{
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,stride,offset)
     gl.vertexAttribDivisor(i,divisor);offset+=size*4
   })
   gl.bindVertexArray(null)
   return {vao,write(data){
     gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
     gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW)
   }}
 }
 const grove=buffer([4,1],26)
 const ribbons=buffer([3,3,4,2],1),pearls=buffer([4,4],0)
 return {
   prepare(s){
     if(s.jellies?.length)grove.write(s.jellies)
     if(s.threads?.length)ribbons.write(s.threads)
     if(s.motes?.length)pearls.write(s.motes)
   },
   draw(s,mirror,clip){
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
     if(s.jellies?.length&&clip<=0){
       jelly.use(mirror,clip||Math.sign(s.camera.pos[2]));gl.bindVertexArray(grove.vao)
       gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,74,26*s.jellies.length/5)
       gl.bindVertexArray(null)
     }
     if(!clip){
       shoal.use(mirror,Math.sign(s.camera.pos[2]));gl.drawArraysInstanced(gl.TRIANGLES,0,36,2160)
     }
     if(s.goals?.length){
       const at=ring.use(mirror,clip)
       for(const g of s.goals){
         gl.uniform4f(at('node'),...g.pos,g.radius)
         gl.uniform3fv(at('rightAxis'),g.right);gl.uniform3fv(at('upAxis'),g.up)
         gl.uniform1f(at('intensity'),g.intensity)
         gl.drawArrays(gl.TRIANGLE_STRIP,0,290)
       }
     }
     if(s.threads?.length){
       lines.use(mirror,clip);gl.bindVertexArray(ribbons.vao)
       gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.threads.length/12)
       gl.bindVertexArray(null)
     }
     if(s.sonar[3]>0){
       shell.use(mirror,clip);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,194,48)
     }
     const at=stars.use(mirror,clip)
     function batch(i,num){gl.uniform1i(at('batch'),i);gl.drawArrays(gl.POINTS,0,num)}
     if(s.motes?.length){
       gl.bindVertexArray(pearls.vao);batch(0,s.motes.length/8);gl.bindVertexArray(null)
     }
     if(!clip){
       batch(1,2600)
       if(s.burst[3]<1.7)batch(2,400)
       if(s.breach[3]<1.7)batch(3,700)
       if(s.rollSpark>0)batch(4,200)
       const curtain=sheet.use(mirror,clip)
       const active=s.breach[3]<5.6
       gl.uniform1i(curtain('startLayer'),active?0:90)
       gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,514,(active?90:0)+12)
     }
     gl.disable(gl.BLEND)
   }
 }
}

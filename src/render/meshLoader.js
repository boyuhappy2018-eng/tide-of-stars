export function meshes(gl,buffer){
  const view=new DataView(buffer)
  if(view.getUint32(0)!==0x544f5332)throw new Error('Invalid TOS2 file')
  const headerLength=view.getUint32(4,true)
  const {stride,parts}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,headerLength)))
  const map=new Map()
  for(const part of parts){
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    const offset=part.offset+8+headerLength
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buffer,offset,part.vertices*stride),gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(buffer,offset+part.vertices*stride,part.count),gl.STATIC_DRAW)
    for(const [index,size,type,at,normalized] of [[0,3,gl.FLOAT,0,false],[1,3,gl.UNSIGNED_BYTE,12,false],
      [2,3,gl.BYTE,16,true],[3,2,gl.UNSIGNED_SHORT,20,true],[4,4,gl.BYTE,24,true]]){
      gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,size,type,normalized,stride,at)
    }
    map.set(part.name+part.lod,{...part,vao})
  }
  gl.bindVertexArray(null)
  return (name,lod,scale)=>{
    const part=map.get(name+lod)
    gl.bindVertexArray(part.vao)
    gl.uniform1f(scale,part.scale)
    gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_INT,0)
    gl.bindVertexArray(null)
  }
}
import skin from '../../shaders/skin.frag'
export function skinBaker(gpu){
 const {gl,image,pass,bind,full}=gpu
 const program=pass(null,skin)
 return size=>{
   const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
   const maps=[0,1].map(index=>{
     const tex=image(size,size,gl.RGBA8,1+Math.floor(Math.log2(size)))
     gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+index,gl.TEXTURE_2D,tex,0)
     return tex
   })
   gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
   gl.viewport(0,0,size,size);program.use();full()
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb)
   for(const map of maps){bind(12,map);gl.generateMipmap(gl.TEXTURE_2D)}
   return maps
 }
}

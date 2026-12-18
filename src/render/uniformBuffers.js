import {ASTROLABE,NEAR,FAR,SONAR_MAX_RADIUS,SONAR_SPEED} from '../core/constants.js'
import {matrices,smooth} from '../core/math.js'
export function createBuffers(gl){
  function allocate(slot,size){
    const buffer=gl.createBuffer(),data=new Float32Array(size)
    gl.bindBuffer(gl.UNIFORM_BUFFER,buffer);gl.bufferData(gl.UNIFORM_BUFFER,data.byteLength,gl.DYNAMIC_DRAW)
    gl.bindBufferBase(gl.UNIFORM_BUFFER,slot,buffer)
    return {data,send(){gl.bindBuffer(gl.UNIFORM_BUFFER,buffer);gl.bufferSubData(gl.UNIFORM_BUFFER,0,data)}}
  }
  const frame=allocate(0,92),player=allocate(1,24),world=allocate(2,32)
  return (s,width,height)=>{
    const {camera,whale}=s
    const m=matrices(camera,width/height)
    const f=frame.data
    f.set(m.view);f.set(m.proj,16);f.set(m.vp,32);f.set(m.inverse,48)
    f.set([...camera.pos,camera.vfov,s.time,s.wall??s.time,s.dt||0,s.timeScale??1,width,height,1/width,1/height,
      smooth(1.2,-1.2,camera.pos[2]),smooth(1.2,-1.2,whale.pos[2]),s.palette||0,s.exposure||0,
      ...(s.dial||ASTROLABE),...s.rings,...(camera.tile||[1,1,0,0])],64)
    player.data.set([...whale.pos,whale.speed,...whale.q,whale.phase,whale.bend,whale.flex,whale.boost,
      ...s.sonar,...s.breach,s.flash||0,s.skim||0,(s.combo||0)/8,Number(!!camera.first)])
    world.data.set([.12,.95,1,1,1,.47,.076,1,NEAR,FAR,SONAR_MAX_RADIUS,SONAR_SPEED,...s.burst,
      s.focus||20,s.dof||0,s.climax||0,s.charge||0,...s.awake,
      ...(whale.velocity||[0,0,0]),s.breachSpeed||0,s.rollSpark||0,s.podBonus||0,s.ignition||0,s.cover?1:0])
    frame.send();player.send();world.send()
    return m.vp
  }
}

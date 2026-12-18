// Generate the 48 Hz uniform stream for the game trailer. No video textures:
// all movement, companions, steering and scoring come from the playable game.
const {launchWhale}=require('./flight.cjs');
const fs=require('node:fs');
const fps=48, count=fps*28, stride=508;
const data=new Float32Array(stride*count);
const free=launchWhale(),race=launchWhale(),pod=free.state;
free.start(false);
pod.z=-43;
pod.y=-80;
let called=false, climbing=false;
const ease=t=>t*t*(3-2*t);
function play(time){
  if(time<12.5){
    while(pod.elapsed<time-1e-7){
      const p=pod.elapsed;
      if(p>2.53&&!called){free.pulse();called=true}
      const input={x:p<2.8?.086:p<5.9?-.08:0,y:p>8.05&&p<11.17?1:0,fast:p>7.15&&p<10.27,freelook:true};
      free.frame(1/120,input);
      if(!climbing&&pod.z>=0){climbing=true;console.log('First breach',pod.elapsed)}
    }
    if(time<2.5){
      pod.camMode=2;pod.orbit=1.23-.24*time;pod.zoom=.84+.072*time;
    }else if(time<7.48){
      pod.camMode=0;pod.orbit=-.38+.13*(time-2.5);pod.zoom=1.09;
    }else if(time<9.98){
      pod.camMode=1;pod.orbit=0;
    }else{
      pod.camMode=2;pod.orbit=.37-.23*(time-10);pod.zoom=1.05;
    }
    return free;
  }
  let at=time<19.25?time-12.5:time-22+28.49;
  while(race.state.elapsed<at-1e-7)race.frame(1/120,race.guide({fast:true}));
  const s=race.state;
  s.camMode=time<15?0:time<17.5?1:time<19.25?0:time<22?1:time<23.99?0:2;
  s.orbit=time>24?-.42+.91*ease((time-24)/4):0;
  return race;
}
for(let i=0;i<count;i++){
  const time=i/fps,g=play(time),s=g.state;
  g.lens(16/9);
  const packet=data.subarray(i*stride,(i+1)*stride);
  packet.set(s.cam);
  packet.set([s.elapsed,0,0,1,1,s.boost,s.phase,s.cam[2],s.flash,s.speed,s.camMode===1?1:0,0],16);
  packet.set(s.water,28);packet.set(s.ring,32);packet.set(s.pulse,36);
  packet.set(s.wake,40);
  s.motes.forEach((m,k)=>packet.set([m.x,m.y,m.z,!m.lit&&s.route&&!s.finished&&m.group>=s.index?(m.group===s.index?1:.35):0],152+k*4));
  const n=s.route?Math.min(4,s.gates.length-s.index):0;
  for(let j=0;j<n;j++){
    const m=s.gates[s.index+j];
    packet.set([m.x,m.y,m.z,m.a],472+4*j);
    packet[488+j]=m.size*(j?-1:1);
  }
  s.pod.forEach((m,j)=>packet.set([m.x,m.y,m.z,m.side<0?.52:.64,
     m.phase,m.bank,m.pitch,Math.PI/2-m.heading],492+8*j));
}
fs.mkdirSync('build',{recursive:true});
fs.writeFileSync('build/replay.bin',Buffer.from(data.buffer));

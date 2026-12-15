// All positions are world-space metres. The simulation is independent of the
// trailer and the render cadence. Heading zero points north along +Y.
function launchWhale(onEvent = () => {}) {
  const {sin,cos,atan2,hypot,exp,abs,PI}=Math, tau=2*PI;
  const clip=(x,a,b)=>Math.max(a,Math.min(x,b));
  const approach=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt));
  const turn=(a,b)=>atan2(sin(b-a),cos(b-a));
  const smooth=x=>{x=clip(x,0,1);return x*x*(3-2*x)};
  // The first two beacons teach horizontal steering before the first dive.
  const points=[[0,0,12],[0,55,12],[14,112,9],[38,158,-10],[74,191,-25],[124,200,-32],
    [177,184,-15],[208,143,8],[216,86,25],[193,34,43],[149,1,23],
    [98,-32,-9],[43,-45,-30],[-8,-66,-21],[-56,-60,4],[-87,-16,26],[-83,38,40]];
  const gates=points.slice(1).map((p,i)=>{
    const before=points[i],after=points[Math.min(points.length-1,i+2)];
    const x=after[0]-before[0],y=after[1]-before[1];
    return {x:p[0],y:p[1],z:p[2],a:atan2(x,y),size:i===points.length-2?12:9.5};
  });
  // Smooth paths of collectible pearls connect pairs of gates.
  const motes=[];
  for(let j=0;j<gates.length;j++){
    const a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(j+2,gates.length)];
    for(let i=1;i<=5;i++){
      const u=i/6;
      const p=b.map((v,k)=>v+u*.5*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*(v-c[k])+d[k]-a[k]))));
      motes.push({x:p[0],y:p[1],z:p[2],group:j,lit:false});
    }
  }
  const state={gates,motes,pod:[],cam:new Float32Array(16),wake:new Float32Array(4*28),
    water:new Float32Array([0,0,0,20]),ring:new Float32Array([0,0,0,20]),
    pulse:new Float32Array([0,0,0,20]),moved:0};
  const s=state;
  const dt=1/120;
  let debt=0, trailTimer=0;
  function place(index){
    const p=points[index],g=gates[index];
    s.x=p[0];s.y=p[1];s.z=p[2];
    s.heading=g?atan2(g.x-s.x,g.y-s.y):0;
    s.pitch=g?Math.atan2(g.z-s.z,hypot(g.x-s.x,g.y-s.y)):0;
    s.camHeading=s.heading;s.camPitch=s.pitch;s.steer=s.bank=s.boost=s.look=0;s.speed=8;
    s.orbit=0;s.zoom=1;s.wet=s.z<0;s.water[3]=s.ring[3]=s.pulse[3]=30;
    for(let i=0;i<28;i++)s.wake.set([s.x-sin(s.heading)*i,s.y-cos(s.heading)*i,s.z,s.heading],4*i);
    debt=trailTimer=0;s.pod.length=0;
  }
  function start(route=true){
    Object.assign(s,{elapsed:0,raceTime:0,phase:0,index:0,score:0,pearls:0,moved:0,finished:false,
      route,energy:1,empty:false,camMode:0,paused:false,sonar:0,surge:0,chain:0,chainLeft:0,flash:0,finishTime:0,arrival:0});
    for(const m of motes)m.lit=false;
    place(0);
  }
  function pulse(){
    if(s.sonar>0||s.paused)return;
    s.pulse.set([s.x,s.y,s.z,0]);s.sonar=4;
    if(!s.route&&!s.pod.length){
      // Two younger whales join from opposite sides, each with independent
      // inertia, heading and stroke. They can fall behind on sharp turns.
      for(const side of [-1,1]){
        s.pod.push({side,x:s.x+cos(s.heading)*side*24-sin(s.heading)*6,
          y:s.y-sin(s.heading)*side*24-cos(s.heading)*6,z:s.z+side*7,
          heading:s.heading,bank:0,pitch:s.pitch,phase:side*3,age:0});
      }
      onEvent('pod',s);
    }
    onEvent('call',s);
  }
  function swimTogether(p){
    const q=p.side,a=s.heading,b=s.pitch;
    const lateral=q*(9.6+1.5*sin(.68*s.elapsed+q));
    const ahead=12.+q*3.4+2.7*cos(.53*s.elapsed+q);
    const pace=Math.max(7,s.speed);
    const drift=sin(p.phase*.32)*1.4;
    const x=s.x+cos(a)*lateral+sin(a)*cos(b)*ahead;
    const y=s.y-sin(a)*lateral+cos(a)*cos(b)*ahead;
    const z=clip(s.z+ahead*sin(b)+q*2+drift,-57,86);
    const vx=sin(a)*cos(b)*pace+.79*(x-p.x);
    const vy=cos(a)*cos(b)*pace+.79*(y-p.y);
    const vz=sin(b)*s.speed+1.22*(z-p.z);
    const steer=turn(p.heading,atan2(vx,vy));
    p.heading+=clip(steer*4.4,-2.08,2.08)*dt;
    p.bank=approach(p.bank,clip(steer*1.2,-.7,.7),4,dt);
    p.pitch=approach(p.pitch,atan2(vz,hypot(vx,vy)),5.2,dt);
    const v=clip(hypot(vx,vy,vz),2,38);
    p.x+=sin(p.heading)*cos(p.pitch)*v*dt;
    p.y+=cos(p.heading)*cos(p.pitch)*v*dt;
    p.z=clip(p.z+sin(p.pitch)*v*dt,-58,87);
    p.phase+=dt*(1.65+.072*v);
    p.age+=dt;
  }
  function step(input){
    s.elapsed+=dt;
    s.sonar=Math.max(0,s.sonar-dt);s.surge=Math.max(0,s.surge-dt);
    s.water[3]+=dt;s.ring[3]+=dt;s.pulse[3]+=dt;
    s.flash*=exp(-dt*5);s.chainLeft-=dt;
    if(s.chainLeft<0)s.chain=0;
    const boosting=!!input.fast&&!s.empty&&!input.brake;
    s.energy=clip(s.energy+(boosting?-.205:.13)*dt,0,1);
    if(s.energy<.001)s.empty=true;
    if(s.energy>.32)s.empty=false;
    s.boost=approach(s.boost,boosting?1:0,5,dt);
    const target=input.brake?1.8:11.8+s.boost*15.4+(s.surge>0?2.2:0);
    s.speed=approach(s.speed,target,input.brake?4.3:2.9,dt);
    s.phase+=dt*(1.19+.093*s.speed);
    const axisX=clip(input.x||0,-1,1),axisY=clip(input.y||0,-1,1);
    s.steer=approach(s.steer,axisX,7.7,dt);
    s.heading+=s.steer*dt*(1.51-.26*s.boost);
    s.bank=approach(s.bank,s.steer*.69,5.8,dt);
    // Soft limits ease the whale into a glide near the seabed and cloud ceiling.
    const slope=axisY*1.03*smooth((axisY>0?84-s.z:56+s.z)/11);
    s.pitch=approach(s.pitch,slope,5.3,dt);
    const v=s.speed*dt;
    const z0=s.z;
    s.x+=sin(s.heading)*cos(s.pitch)*v;
    s.y+=cos(s.heading)*cos(s.pitch)*v;
    s.z=clip(s.z+sin(s.pitch)*v,-56,84);
    s.moved+=v;
    s.camHeading+=turn(s.camHeading,s.heading)*(1-exp(-5.45*dt));
    s.camPitch=approach(s.camPitch,s.pitch,6.6,dt);
    if(!input.freelook)s.orbit=approach(s.orbit,0,4,dt);
    if((z0<0)!==(s.z<0)){
      s.wet=s.z<0;
      s.water.set([s.x,s.y,s.heading,0]);
      s.flash=.56;
      onEvent(s.wet?'dive':'breach',s);
    }
    trailTimer+=dt;
    if(trailTimer>=.055){
      trailTimer-=.055;
      s.wake.copyWithin(4,0,108);
      s.wake.set([s.x-6.8*sin(s.heading)*cos(s.pitch),s.y-6.8*cos(s.heading)*cos(s.pitch),
        s.z-6.8*sin(s.pitch)+1.24*sin(s.phase-2.72),s.heading]);
    }
    for(const friend of s.pod)swimTogether(friend);
    if(s.finished||!s.route)return;
    s.raceTime+=dt;
    const g=gates[s.index];
    // The sonar wave expands from the place where the song began,
    // even if the player has since turned or accelerated.
    const age=s.pulse[3],radius=age<1.2?Math.min(22,age*32):0;
    for(const p of motes){
      if(p.lit||p.group<s.index)continue;
      const nearby=abs(s.x-p.x)<5.7&&abs(s.y-p.y)<5.7&&hypot(s.x-p.x,s.y-p.y,s.z-p.z)<5.7;
      const ping=radius>0&&hypot(p.x-s.pulse[0],p.y-s.pulse[1],p.z-s.pulse[2])<=radius;
      if(nearby||ping){
        p.lit=true;s.pearls++;s.energy=Math.min(1,s.energy+.095);
        s.chain=Math.min(s.chain+1,8);s.chainLeft=2.85;
        s.score+=10*s.chain;
        onEvent('pearl',s);
      }
    }
    if(s.route&&g){
      const dx=g.x-s.x,dy=g.y-s.y,dz=g.z-s.z;
      const across=cos(g.a)*dx-sin(g.a)*dy;
      const along=sin(g.a)*dx+cos(g.a)*dy;
      // Broad rim tolerance and either approach direction. A missed gate
      // stays in place and can be reached again without restarting the run.
      if(hypot(across,dz)<g.size+1.1&&abs(along)<2.75){
        s.ring.set([g.x,g.y,g.z,0]);s.flash=.84;
        s.index++;s.energy=1;s.empty=false;s.surge=1.14;s.score+=250;
        s.chainLeft=3.1;
        if(s.index===gates.length){
          s.finished=true;s.finishTime=s.raceTime;s.arrival=s.elapsed;
          onEvent('finish',s);
        }else onEvent('gate',s);
      }
    }
  }
  function frame(seconds,input={}){
    if(!s.paused){
      debt+=clip(seconds,0,.1875);
      while(debt>=dt-1e-9){step(input);debt-=dt}
    }
  }
  function lens(aspect=1.78){
    const first=s.camMode===1,side=s.camMode===2;
    const h=(first?s.heading:s.camHeading)+s.orbit+(side?1.1:0);
    // Keep vertical room for a complete tail stroke on ultrawide displays.
    const width=clip(aspect/1.78,.67,1.65);
    const scale=clip(.80+.20*width,.89,1.20);
    const wobble=sin(s.phase)*.15;
    const amp=abs(s.pitch);
    let x,y,z,tx,ty,tz,fov,bank;
    if(first){
      // Just behind the crown. The receding snout provides a real horizon reference.
      const a=s.heading,u=cos(s.pitch),w=sin(s.pitch);
      const lead=3.25*u-2.35*w;
      x=s.x+sin(a)*lead;y=s.y+cos(a)*lead;z=s.z+3.25*w+2.35*u+wobble*.54;
      tx=x+sin(h)*u*12;ty=y+cos(h)*u*12;tz=z+w*12-.42;
      fov=(.91+.132*s.boost)*Math.pow(width,.73);bank=-s.bank*.48;
    }else{
      const r=(side?20:22.15+amp*1.85)*s.zoom*scale;
      const angle=side?.22:Math.min(1.13,.285-.94*(.69*s.camPitch+.31*s.pitch));
      const advance=side?1.1:3.8;
      x=s.x-r*cos(angle)*sin(h);
      y=s.y-r*cos(angle)*cos(h);
      z=s.z+r*sin(angle)+.21*sin(s.phase*.49);
      // Keep the chase camera clear of the bottom while diving.
      z=clip(z,-60,98);
      tx=s.x+sin(s.heading)*advance*cos(s.camPitch);
      ty=s.y+cos(s.heading)*advance*cos(s.camPitch);
      tz=s.z+1.25+advance*sin(s.camPitch)+.18*sin(s.phase*.43);
      fov=(.778+.09*s.boost)*Math.pow(width,.78);bank=-s.bank*.17;
    }
    const altitude=s.z+.16*sin(s.phase*.55)+wobble*.45;
    s.cam.set([x,y,z,fov,tx,ty,tz,bank,s.x,s.y,altitude,s.pitch+.018*cos(s.phase),s.bank,PI*.5-s.heading,z<0?1:4,20]);
    return s.cam;
  }
  function bearing(){
    const g=gates[s.index];
    if(!g)return null;
    const x=g.x-s.x,y=g.y-s.y,z=g.z-s.z;
    return {distance:hypot(x,y,z), yaw:turn(s.heading,atan2(x,y)), pitch:atan2(z,hypot(x,y))-s.pitch,
      height:z,goal:g};
  }
  // Apply the same steering and pitch limits to guidance as to human input.
  function guide(axes){
    const b=bearing();
    if(!b||!s.route)return axes;
    axes.x=b.yaw*1.95;
    axes.y=atan2(b.height,b.distance)*1.9;
    if(abs(b.yaw)>.83||(b.distance<13&&abs(b.pitch)>.95))axes.brake=true;
    return axes;
  }
  function recover(){
    if(s.finished){s.route=false;place(0)}else place(s.index);
    s.energy=1;s.empty=false;onEvent('reset',s);
  }
  start();
  return {state:s,frame,lens,bearing,guide,pulse,start,recover};
}
if(typeof module!=='undefined'&&module.exports)module.exports={launchWhale};

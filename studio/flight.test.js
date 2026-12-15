const test=require('node:test');
const assert=require('node:assert/strict');
const {launchWhale}=require('./flight');

function travel(w,seconds,axes={},fps=60){
  for(let n=0;n<Math.round(seconds*fps);n++)w.frame(1/fps,axes);
}
function near(a,b,epsilon=1e-5){
  assert.ok(Math.abs(a-b)<epsilon,a+' differs from '+b);
}

test('unattended flight moves the animal and camera, not the course',()=>{
  const w=launchWhale(), s=w.state, start=w.lens().slice();
  const point={...s.gates[0]};
  travel(w,5);
  assert.ok(s.y>54 && s.index===1 && s.pearls>0);
  assert.ok(w.lens()[1]-start[1]>54);
  assert.deepEqual(point,s.gates[0]);
  assert.ok(s.wake[1]>s.wake[105]);
  assert.ok(w.bearing().yaw>0);
});
test('turns, dive, breach and vertical bounds',()=>{
  const events=[];
  const w=launchWhale(e=>events.push(e)),s=w.state;
  w.start(false);travel(w,.75,{x:1});
  assert.ok(s.x>0 && s.bank>0 && s.heading>0);
  travel(w,10,{y:-1,fast:true});
  assert.ok(s.wet && s.z>=-56 && s.z<-54 && w.lens()[14]===1);
  travel(w,17,{y:1,fast:true});
  assert.ok(!s.wet && s.z<=84 && s.z>82 && w.lens()[14]===4);
  assert.deepEqual(events,['dive','breach']);
  assert.equal(s.score,0);
});
test('flight is consistent with slow, fast and uneven rendering',()=>{
  const samples=[15,30,60,120,144].map(fps=>{
    const w=launchWhale();w.start(false);
    travel(w,3,{x:-.62,y:-.72,fast:true},fps);
    travel(w,2,{x:.24,y:.16},fps);
    return w.state;
  });
  const irregular=launchWhale();irregular.start(false);
  for(const [n,input] of [[30,{x:-.62,y:-.72,fast:true}],[20,{x:.24,y:.16}]]){
    for(let k=0;k<n;k++){irregular.frame(.033,input);irregular.frame(.067,input)}
  }
  for(const result of [...samples,irregular.state])
    for(const key of ['elapsed','x','y','z','speed','heading','energy','phase','pitch','bank'])
      near(result[key],samples[0][key]);
});
test('all cameras follow motion, including steep turns, at common aspect ratios',()=>{
  const w=launchWhale(),s=w.state;
  for(const aspect of [.49,1.33,1.78,2.2]){
    for(let mode=0;mode<3;mode++){
      s.camMode=mode;
      for(let i=0;i<240;i++){
        w.frame(1/30,{x:.97,y:Math.sin(i/24),fast:i>100});
        const c=w.lens(aspect);
        assert.ok(c.every(Number.isFinite)&&c[3]>0);
        assert.ok(Math.hypot(c[4]-c[0],c[5]-c[1])>1);
        const d=Math.hypot(c[0]-s.x,c[1]-s.y,c[2]-s.z);
        if(mode===1)assert.ok(d<4.2&&d>3.8);
        else assert.ok(d>=9);
      }
    }
  }
});
test('pause, energy, braking, sonar and reset respect player progress',()=>{
  const w=launchWhale(),s=w.state;
  w.pulse();travel(w,.7);
  assert.equal(s.pearls,2);
  w.pulse();assert.ok(s.sonar<3.4);
  travel(w,5);
  const score=s.score;s.paused=true;
  const old=JSON.stringify(s);
  travel(w,2,{fast:true});w.pulse();
  assert.equal(JSON.stringify(s),old);
  s.paused=false;w.recover();
  assert.equal(s.score,score);assert.equal(s.y,55);assert.equal(s.index,1);
  w.start(false);travel(w,5,{fast:true});assert.ok(s.empty);
  travel(w,3,{brake:true});assert.ok(s.speed<2&&!s.empty);
  w.start();assert.equal(s.pearls,0);assert.equal(s.energy,1);
});
test('two companions respond only in free flight and stay with the whale',()=>{
  const w=launchWhale(),s=w.state;
  w.pulse();assert.equal(s.pod.length,0);
  w.start(false);w.pulse();travel(w,4,{x:-.55,y:-1,fast:true});w.pulse();
  travel(w,5);assert.equal(s.pod.length,2);
  for(const p of s.pod){
    assert.ok(p.age>8&&Math.hypot(p.x-s.x,p.y-s.y,p.z-s.z)<25);
  }
  w.start(true);assert.equal(s.pod.length,0);
});
test('complete all sixteen gates at cruise and boost, including missed approaches',()=>{
  for(const fast of [false,true]){
    for(const offset of [0,4,9,14]){
      let dives=0,breaches=0,complete=0;
      const w=launchWhale(e=>{
        if(e==='dive')dives++;
        if(e==='breach')breaches++;
        if(e==='finish')complete++;
      }),s=w.state;
      travel(w,offset,{x:.145,y:offset%3-1,fast:true});
      for(let i=0;i<225*60&&!s.finished;i++)w.frame(1/60,w.guide({fast}));
      assert.ok(s.finished&&s.index===16&&s.score>=4000);
      assert.ok(dives>=2&&breaches>=2);
      const time=s.finishTime;
      travel(w,4);
      assert.equal(s.finishTime,time);assert.equal(complete,1);
      assert.equal(w.bearing(),null);
    }
  }
});

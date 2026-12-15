// Bridge between the fixed-step simulator, the renderer, input, and the HUD.
const helmUI=(()=>{
  const keys=new Set(), holds=new Map();
  const stick=$('joystick'), knob=stick.firstElementChild, meter=$('energy').firstElementChild;
  const course=launchWhale(event), s=course.state;
  const view={clock:0,wall:0,preset:'flight',boat:s,light:0,tint:0};
  const axes={x:0,y:0,brake:false,fast:false,freelook:false};
  const padded=n=>String(n).padStart(2,'0');
  const duration=n=>padded(Math.floor(n/60))+':'+padded(Math.floor(n%60));
  const metres=x=>x>999?(x*.001).toFixed(2)+' km':Math.round(x)+' m';
  const cameras=['追尾','鲸眼','侧翼'];
  const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
  const canvasLabel=canvas.getAttribute('aria-label');
  let touch=null, showUntil=0, lessonUntil=0, previousQuality=1, mode=0;
  let samples=0,budget=0,fastWindows=0,dialogFinish=false,guideUsed=false;
  let record='';
  function feedback(msg,seconds=1.65){
    text('where',msg);showUntil=s.elapsed+seconds;
  }
  function camera(mode){
    s.camMode=mode;s.orbit=0;
    text('cameraName',cameras[mode]);
    $('lens').title='当前视角 · '+cameras[mode]+'　切换 C';
    $('lens').setAttribute('aria-label','切换视角，当前为'+cameras[mode]);
    request();
  }
  function goalLabel(){
    $('ping').title=s.route?'鲸歌收集星珠 Q':'鲸歌召唤同伴 Q';
    text('now',s.route?'逐星  '+padded(s.index)+' / '+s.gates.length:'自由飞行');
    text('switchText',s.route?'自由飞行':s.finished?'重新挑战':'回到航线');
    $('switchFlight').setAttribute('aria-label',$('switchText').textContent);
    $('assist').hidden=$('scoreline').hidden=$('pearlsLine').hidden=!s.route;
  }
  function event(type){
    if(type==='pod'){feedback('鲸群回应了你的歌声',2.5);return}
    if(type==='call'){amb.call();return}
    if(type==='reset'){feedback('重返航线');return}
    if(type==='dive'||type==='breach'){
      amb.splash();
      amb.setDepth(s.wet);amb.chime(s.wet?.09:.91);
      if(showUntil<s.elapsed+.35)feedback(s.wet?'潜入深蓝':'跃出海面');
    }else if(type==='pearl'){
      amb.chime(s.chain/9);
    }else if(type==='gate'||type==='finish'){
      goalLabel();amb.ring(s.finished);
      if(type==='finish'){
        record='';
        try{
          const key='tide-of-stars.v1.'+(guideUsed?'guided':'solo');
          const best=Number(localStorage.getItem(key));
          if(!best||s.finishTime<best){
            localStorage.setItem(key,String(s.finishTime));record='个人新纪录';
          }else record='最快 '+duration(best);
        }catch{}
        feedback('逐星完成',2.5);
      }else{
        feedback(s.index===1?'右转追光　·　按住引航跟随':s.index===2?'下潜　·　追入深海':'星门 '+padded(s.index)+'　+250',1.43);
      }
    }
  }
  function release(){
    keys.clear();holds.clear();touch=null;stick.hidden=true;
    $('boost').classList.remove('held');$('assist').classList.remove('held');
  }
  function listen(){
    amb.setDepth(s.wet);amb.wind(0);
    if(driving&&!s.paused&&!document.hidden&&!audio.muted)amb.start();else amb.stop();
  }
  function fresh(route){
    release();course.start(route);record='';dialogFinish=false;guideUsed=false;
    stamp=0;showUntil=0;lessonUntil=9;camera(0);
    $('pausePanel').hidden=true;body.classList.remove('paused');
    $('guide').textContent='';goalLabel();listen();request();
  }
  function enter(route=true){
    if(!draw||driving)return;
    stop();free=false;scene(false);driving=true;drivenUI(true);
    pointers.clear();previousQuality=quality;
    quality=mode===1?.72:1;budget=samples=fastWindows=0;
    fit();draw.finishMove();fresh(route);canvas.focus({preventScroll:true});
  }
  function drivenUI(on){
    body.classList.toggle('driving',on);
    canvas.setAttribute('aria-label',on?'驾驶星鲸。按住拖动或使用方向键转向和升降，空格冲刺，C 切换视角，Esc 暂停。':canvasLabel);
    canvas.tabIndex=on?0:-1;
    document.querySelector('footer').inert=on;
  }
  function leave(){
    release();driving=false;drivenUI(false);amb.wind(0);amb.stop();
    body.classList.remove('paused');$('pausePanel').hidden=true;
    quality=previousQuality;fit();stamp=0;
  }
  function pause(on,finish=false){
    if(!driving)return;
    if(on&&manuallyHidden)clean();
    if(!on&&dialogFinish){
      s.route=false;s.sonar=0;goalLabel();dialogFinish=false;
      feedback('按鲸歌呼唤同伴',3.5);
    }
    release();s.paused=on;stamp=0;budget=samples=0;
    body.classList.toggle('paused',on);$('pausePanel').hidden=!on;
    if(on){
      $('manualTouch').textContent='拖动屏幕转向，上推起飞，下拉潜水。按住冲刺加速。'+(s.route?'按住引航对准星门，鲸歌可以收集附近的星珠。':'使用鲸歌呼唤两头小鲸与你一起飞行。');
      text('songHelp',s.route?'鲸歌收集星珠':'鲸歌呼唤同伴');
      finish=finish||(s.finished&&s.route);dialogFinish=finish;
      text('pauseTitle',finish?'逐星完成':'航行暂停');
      text('resume',finish?'继续自由飞行':'继续航行');
      const stats=duration(s.finished?s.finishTime:s.raceTime)+(s.finished?'.'+padded(Math.floor(s.finishTime*100)%100):'')+'　·　'+s.score+' 分　·　星珠 '+s.pearls+'/80';
      const tip=s.route?'穿过金色星门，连续拾取星珠可获得最高 8 倍加分。':'已航行 '+metres(s.moved)+(s.wet?'　·　水下 ':'　·　海面以上 ')+Math.round(Math.abs(s.z))+' m';
      text('summary',finish?stats+'\n'+[guideUsed?'辅助引航':'独立驾驶',record].filter(Boolean).join('　·　'):(s.route?'星门 '+s.index+'/16　·　'+stats+'\n':'')+tip);
      text('toggleRoute',s.route?'切换自由飞行':s.finished?'开启逐星挑战':'显示逐星航线');
      $('toggleRoute').hidden=finish;$('recover').hidden=!s.route||finish;
      $('resume').focus({preventScroll:true});
    }else canvas.focus({preventScroll:true});
    listen();request();
  }
  function flip(){
    if(s.finished&&!s.route){fresh(true);return}
    s.route=!s.route;
    if(s.route)course.recover();
    else s.sonar=0;
    goalLabel();feedback(s.route?'逐星航线':'按鲸歌呼唤同伴');pause(false);
  }
  function recover(){
    if(!s.route||s.finished)return;
    release();course.recover();pause(false);
  }
  function key(e){
    const k=controlKey(e);
    if(k==='tab')return;
    if(k==='enter'&&e.target.tagName==='BUTTON')return;
    if(['arrowleft','arrowright','arrowup','arrowdown',' '].includes(k))e.preventDefault();
    if(e.repeat)return;
    if(k==='escape'||k==='p'){pause(!s.paused);return}
    if(k==='m')$('sound').click();
    if(k==='f')$('full').click();
    if(s.paused)return;
    keys.add(k);
    if(k==='c'||k==='v')camera((s.camMode+1)%3);
    if(/^[123]$/.test(k))camera(+k-1);
    if(k==='q')course.pulse();
    if(k==='r')recover();
    if(k==='h')clean();
    if(k==='g')flip();
  }
  window.addEventListener('keyup',e=>keys.delete(controlKey(e)));
  window.addEventListener('blur',()=>{if(driving&&!s.paused)pause(true)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&driving&&!s.paused)pause(true)});
  canvas.addEventListener('webglcontextlost',()=>{if(driving&&!s.paused)pause(true)});
  canvas.addEventListener('webglcontextrestored',()=>{stamp=0;request()});
  canvas.oncontextmenu=e=>{if(driving)e.preventDefault()};
  function down(e){
    if(touch||s.paused)return;
    if(manuallyHidden&&e.pointerType==='touch')clean();
    e.preventDefault();canvas.setPointerCapture(e.pointerId);
    touch={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,orbit:s.orbit,look:e.button===2};
    stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px';
    stick.hidden=touch.look;knob.style.transform='none';
  }
  function move(e){
    if(!touch||touch.id!==e.pointerId)return;
    const x=e.clientX-touch.x,y=touch.y-e.clientY;
    if(touch.look){s.orbit=touch.orbit-x/W*5;return}
    const limit=e.pointerType==='touch'?52:Math.min(105,H*.14);
    const len=Math.max(limit,Math.hypot(x,y));
    touch.dx=x/len;touch.dy=y/len;
    knob.style.transform='translate('+39*touch.dx+'px,'+(-39*touch.dy)+'px)';
  }
  function up(e){
    if(touch?.id===e.pointerId){touch=null;stick.hidden=true}
  }
  canvas.addEventListener('lostpointercapture',up);
  function wheel(e){s.zoom=clamp(s.zoom*Math.exp(e.deltaY*.0009),.79,1.56);request()}
  for(const id of ['boost','assist']){
    const button=$(id);
    button.onpointerdown=e=>{
      e.preventDefault();button.setPointerCapture(e.pointerId);holds.set(e.pointerId,id);
    };
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>holds.delete(e.pointerId);
    button.oncontextmenu=e=>e.preventDefault();
  }
  function held(name){
    for(const v of holds.values())if(v===name)return true;
    return false;
  }
  function steer(){
    const axis=(a,b)=>(keys.has(a)||keys.has(b))?1:0;
    axes.x=axis('d','arrowright')-axis('a','arrowleft')+(touch?.dx||0);
    axes.y=axis('w','arrowup')-axis('s','arrowdown')+(touch?.dy||0);
    axes.fast=!!(keys.has(' ')||keys.has('shift')||held('boost'));
    axes.brake=keys.has('x');axes.freelook=!!touch?.look;
    const guided=s.route&&!s.finished&&(keys.has('e')||held('assist'));
    if(guided){
      guideUsed=true;
      course.guide(axes);
    }
    $('boost').classList.toggle('held',axes.fast&&!s.empty);
    $('assist').classList.toggle('held',guided);
  }
  function hud(){
    text('velocity',s.speed.toFixed(1));
    text('alt',(s.z<0?'深 ':'高 ')+Math.round(Math.abs(s.z))+' m');
    text('odometer',(s.wet?'深海':'高空')+'　·　'+metres(s.moved));
    meter.style.transform='scaleX('+s.energy+')';
    meter.style.opacity=s.empty?'.5':'1';
    $('ping').style.opacity=s.sonar>0?'.52':'1';
    if(s.sonar>0)text('sonarText',Math.ceil(s.sonar)+' s');
    else if(!$('sonarText').lastElementChild)$('sonarText').innerHTML='鲸歌<kbd>Q</kbd>';
    $('where').style.opacity=s.elapsed<showUntil?'1':'0';
    $('how').style.opacity=s.elapsed<lessonUntil?'1':'0';
    $('compass').hidden=!s.route||s.finished;
    if(!s.route)return;
    text('runTime',duration(s.finished?s.finishTime:s.raceTime));text('points',s.score+' 分');
    text('combo',s.chain>1?'×'+s.chain:'');text('pearlsLine','✦  '+s.pearls+' / 80');
    const b=course.bearing();
    if(!b)return;
    const a=b.yaw;
    $('marker').style.transform='rotate('+a+'rad)';
    const dir=Math.abs(a)>2.3?'掉头':Math.abs(a)>.3?(a>0?'右转':'左转'):'前方';
    const alt=Math.abs(b.height)>4?'　'+(b.height>0?'↑':'↓')+' '+Math.round(Math.abs(b.height))+' m':'';
    text('guide',dir+' '+metres(b.distance)+alt);
  }
  function adjust(dt){
    if(mode||!dt||document.hidden||s.paused)return;
    budget+=dt;samples++;
    if(budget<1.4)return;
    const fps=samples/budget;
    const old=quality;
    fastWindows=fps>56?fastWindows+1:0;
    if(fps<41&&quality>.54)quality=Math.max(.54,quality*.84);
    if(fastWindows>=4){quality=Math.min(1,quality+.07);fastWindows=0}
    if(old!==quality)fit();
    budget=samples=0;
  }
  function frame(dt){
    if(document.hidden)return;
    adjust(dt);
    steer();course.frame(dt,axes);course.lens(W/H);amb.wind(s.boost);
    view.clock=view.wall=s.elapsed;
    draw(20,0,0,1,view);dirty=false;
    hud();
    if(s.route&&s.finished&&!s.paused&&s.elapsed-s.arrival>2.35)pause(true,true);
    if(!s.paused)request();
  }
  $('switchFlight').onclick=flip;
  $('pilot').onclick=()=>enter();
  $('lens').onclick=()=>camera((s.camMode+1)%3);
  $('suspend').onclick=()=>pause(true);
  $('resume').onclick=()=>pause(false);
  $('recover').onclick=recover;
  $('restart').onclick=()=>fresh(true);
  $('graphics').onclick=()=>{
    mode=(mode+1)%3;quality=mode===1?.72:1;
    text('graphics','画质 · '+['自动','流畅','精细'][mode]);
    fit();request();
  };
  $('toggleRoute').onclick=flip;
  $('toCover').onclick=()=>$('home').click();
  $('ping').onclick=()=>course.pulse();
  return {frame,enter,leave,listen,key,down,move,up,wheel};
})();

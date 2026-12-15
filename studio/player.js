/* Tide of Stars • WebGL 2 player. File keys are relative to the project root.
   Call draw(seconds, yaw, elevation, distanceScale) again after resizing the canvas.
   Angles are in radians. draw.dispose() releases the WebGL objects and listeners. */
function createOcean(canvas, files) {
  'use strict';
  const gl = canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: false, stencil: false,
    preserveDrawingBuffer: false, powerPreference: 'high-performance'
  });
  if (!gl) throw new Error('Tide of Stars requires WebGL 2.');

  function asset(name) {
    if (!files[name]) throw new Error('Missing asset: ' + name);
    return files[name];
  }
  const decoder = new TextDecoder();
  const source = name => decoder.decode(asset('shaders/' + name));
  const prefix = '#version 300 es\nprecision highp float;\nprecision highp int;\n' +
    'precision highp sampler2D;\n#define BROWSER\n' + source('common.glsl') + '\n';

  // The first word is the vertex count. Two normalized short4 attributes per vertex.
  const packed = asset('sculpture.bin');
  const size = new DataView(packed).getUint32(0, true) * 16;
  const vertices = new Int16Array(packed, 4, size / 2);
  const indices = new Uint32Array(packed, 4 + size);
  // The animal precedes the clockwork in the packed mesh.
  let animalCount=0;
  while(animalCount<indices.length && vertices[indices[animalCount]*8+3]<1280)animalCount+=3;
  let boat=null;
  const gates=new Float32Array(16), radii=new Float32Array(4), pearls=new Float32Array(320);
  const track = new Float32Array(asset('cameras.bin'));
  const lastSample = track.length / 16 - 1;
  const camera = new Float32Array(16);
  const pixels = new Uint8Array(256 * 256 * 4);
  let seed = 417;
  for (let i = 0; i < pixels.length; ++i) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    pixels[i] = seed >>> 24;
  }

  const tide=new Float32Array(4),echoPoint=new Float32Array([0,0,0,30]),ripple=echoPoint.slice();
  let lastCamera=null, transition=null, elapsed=0;
  function pose(time, az, el, zoom, opt) {
    const stamp = Math.max(0, Math.min(lastSample, time * 48));
    const left = Math.floor(stamp), a = left * 16;
    const b = Math.min(lastSample, left + 1) * 16;
    // Hold the old lens and pose up to the exact cut. Time still advances.
    const fraction = track[a + 14] === track[b + 14] ? stamp - left : 0;
    for (let i = 0; i < 15; ++i) {
      camera[i] = track[a + i] + fraction * (track[b + i] - track[a + i]);
    }
    camera[15] = stamp / 48;
    if(opt){
      if(opt.preset==='ring'){
        camera.set([.15, 12, 8, .78, 0,40,10.5,0],0);
      }
      if(opt.preset==='high'){
        camera.set([4.1,-10,19,.67,.2,0,7.45,.03],0);
      }
      if(opt.preset==='deep'){
        const [cx,cy,cz]=camera.subarray(8,11);
        camera.set([cx+5,cy-15,cz-7,.72, cx,cy,cz+.2,-.04],0);
      }
      if(opt.preset==='reef'){
        const [cx,cy,cz]=camera.subarray(8,11);
        camera.set([cx-13,cy-6,cz-6,.67, cx,cy,cz,.05],0);
      }
      if(!opt.cover){
        const phase=opt.clock;
        const drift=opt.preset==='ring'?.15:.32;
        camera[10]+=drift*Math.sin(phase*.71);
        camera[11]+=.047*Math.sin(phase*.76);
        camera[12]+=.096*Math.sin(phase*.53);
      }
      if(opt.cover&&canvas.width/canvas.height>1.1){
        const shift=4.45;
        camera[0]-=shift;camera[4]-=shift;
      }
    }
    if (az === 0 && el === 0 && zoom === 1) return;
    const x = camera[0] - camera[4], y = camera[1] - camera[5], z = camera[2] - camera[6];
    const minimum=opt?(opt.preset==='ring'?4.2:7.6):.3;
    const distance = Math.max(minimum, Math.hypot(x, y, z) * zoom);
    const bearing = Math.atan2(x, -y) + az;
    const pitch = Math.min(1.45, Math.max(-1.45, Math.atan2(z, Math.hypot(x, y)) + el));
    const radius = distance * Math.cos(pitch);
    camera[0] = camera[4] + radius * Math.sin(bearing);
    camera[1] = camera[5] - radius * Math.cos(bearing);
    camera[2] = camera[6] + distance * Math.sin(pitch);
    if (camera[14] >= 1.5) camera[2] = Math.max(.3, camera[2]);
    else if(opt) camera[2] = Math.min(-.23, camera[2]);
  }

  const brushes=new Map();
  let ink=[],dirtyInk=true,sequence=0,segmentCount=0,brushKey='';
  function build() {
    // Half-float colour preserves the energy in the sun, caustics and spray.
    const hdr = gl.getExtension('EXT_color_buffer_float') ||
                gl.getExtension('EXT_color_buffer_half_float');
    const texture = gl.TEXTURE_2D, fb = gl.FRAMEBUFFER, rb = gl.RENDERBUFFER;
    const shaders = new Map(), programs = [];
    function compile(file) {
      if (shaders.has(file)) return shaders.get(file);
      const type = file.endsWith('.vert') ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER;
      const stage = gl.createShader(type);
      gl.shaderSource(stage, prefix + source(file));
      gl.compileShader(stage);
      shaders.set(file, stage);
      return stage;
    }
    function pass(vs, fs = vs) {
      const id = gl.createProgram();
      gl.attachShader(id, compile(vs + '.vert'));
      gl.attachShader(id, compile(fs + '.frag'));
      gl.linkProgram(id);
      const passInfo = { id, vs, fs };
      programs.push(passInfo);
      return mirror => {
        gl.useProgram(id);
        gl.uniform4fv(passInfo.camera, camera);
        gl.uniform1f(passInfo.mirror, mirror);
        gl.uniform4fv(passInfo.tide,tide);
        gl.uniform4fv(passInfo.echo,echoPoint);
        gl.uniform4fv(passInfo.ripple,ripple);
        if(passInfo.helm)gl.uniform4f(passInfo.helm,boat?1:0,boat?boat.boost:0,boat?boat.phase:0,camera[2]);
        if(boat){
          if(passInfo.fx)gl.uniform4f(passInfo.fx,boat.flash,boat.speed,boat.camMode===1?1:0,
             boat.finished?Math.max(0,1-(boat.elapsed-boat.arrival)*.25):0);
          if(passInfo.water)gl.uniform4fv(passInfo.water,boat.water);
          if(passInfo.beacon)gl.uniform4fv(passInfo.beacon,boat.ring);
          if(passInfo.call)gl.uniform4fv(passInfo.call,boat.pulse);
        }
        return passInfo;
      };
    }
    const sky = pass('quad', 'sky'), relief = pass('mount'), sculpt = pass('model');
    const fish = pass('school'), spray = pass('speck'), wake = pass('wake'), ocean = pass('quad', 'sea');
    const horizon=pass('horizon'), portal=pass('portal'), current=pass('current'), medusa=pass('medusa');
    const film = pass('quad', 'grade'), thread=pass('thread');
    try {
      for (const [file, stage] of shaders) {
        if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS))
          throw new Error('shaders/' + file + '\n' + gl.getShaderInfoLog(stage));
      }
      for (const p of programs) {
        if (!gl.getProgramParameter(p.id, gl.LINK_STATUS))
          throw new Error(p.vs + ' + ' + p.fs + '\n' + gl.getProgramInfoLog(p.id));
        gl.useProgram(p.id);
        const location = name => gl.getUniformLocation(p.id, name);
        gl.uniform1i(location('noiseMap'), 0);
        gl.uniform1i(location('imageMap'), 1);
        p.camera = location('camera[0]');
        p.mirror = location('mirror');
        p.res = location('res');
        p.helm=location('helm');p.fx=location('eventFX');p.water=location('hitWater');
        p.beacon=location('beaconFX');p.call=location('callFX');
        if(p.vs==='model'){p.calf=location('calf');p.gait=location('gait')}
        if(p.vs==='portal'){p.targets=location('gates[0]');p.radii=location('gateSize')}
        if(p.vs==='current'){p.wake=location('plumes[0]');p.pearls=location('pearls[0]')}
        p.tide=location('tide');p.echo=location('echoPoint');p.ripple=location('ripple');
      }
    } catch (err) {
      for (const p of programs) gl.deleteProgram(p.id);
      throw err;
    } finally {
      for (const stage of shaders.values()) gl.deleteShader(stage);
    }

    const mesh = gl.createVertexArray(), vbo = gl.createBuffer(), ibo = gl.createBuffer();
    gl.bindVertexArray(mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    for (let i = 0; i < 2; ++i) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.SHORT, true, 16, 8 * i);
    }
    gl.bindVertexArray(null);
    const inkVAO=gl.createVertexArray(),strokes=gl.createBuffer();
    gl.bindVertexArray(inkVAO);gl.bindBuffer(gl.ARRAY_BUFFER,strokes);
    for(let i=0;i<2;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,16*i);
      gl.vertexAttribDivisor(i,1);
    }
    dirtyInk=true;
    gl.bindVertexArray(null);
    const noise = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(texture, noise);
    gl.texImage2D(texture, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    gl.texParameteri(texture, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(texture, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.activeTexture(gl.TEXTURE1);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.ONE, gl.ONE);

    function target(w, h) {
      const frame = gl.createFramebuffer(), color = gl.createTexture(), depth = gl.createRenderbuffer();
      function release() {
        gl.deleteFramebuffer(frame);
        gl.deleteRenderbuffer(depth);
        gl.deleteTexture(color);
      }
      gl.bindFramebuffer(fb, frame);
      gl.bindTexture(texture, color);
      gl.texStorage2D(texture, 1 + Math.floor(Math.log2(Math.max(w, h))),
                      hdr ? gl.RGBA16F : gl.RGBA8, w, h);
      gl.texParameteri(texture, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(texture, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(texture, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(texture, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(fb, gl.COLOR_ATTACHMENT0, texture, color, 0);
      gl.bindRenderbuffer(rb, depth);
      gl.renderbufferStorage(rb, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(fb, gl.DEPTH_ATTACHMENT, rb, depth);
      if (gl.checkFramebufferStatus(fb) !== gl.FRAMEBUFFER_COMPLETE) {
        release();
        throw new Error('Incomplete WebGL target at ' + w + ' × ' + h);
      }
      return { frame, color, w, h, release };
    }

    function scene(dst, mirror) {
      gl.bindFramebuffer(fb, dst.frame);
      gl.viewport(0, 0, dst.w, dst.h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      sky(mirror);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const airborne=camera[14]>=1.5;
      if(boat){
        horizon(mirror);
        if(airborne)gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,1026,32);
        else {
          gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,322,128);
          gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.BLEND);
        }
      }else if(airborne){
        relief(mirror);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,1024,96);
      }
      if(airborne&&mirror>0){
        ocean(mirror);
        if(boat)gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.depthMask(true);
      }
      // Cull the sun mechanism while submerged or facing away. The flight
      // reflection only needs distant scenery, so omit dense foreground passes.
      if(!boat||mirror>0){
        const model=sculpt(mirror);
        gl.bindVertexArray(mesh);
        const showSun=airborne&&(!boat||camera[5]>=camera[1]-3);
        gl.drawElements(gl.TRIANGLES,showSun?indices.length:animalCount,gl.UNSIGNED_INT,0);
        if(boat&&boat.pod.length){
          for(const calf of boat.pod){
            const distance=Math.hypot(calf.x-camera[0],calf.y-camera[1],calf.z-camera[2]);
            const amount=Math.min(1,Math.max(0,(distance-3.5)*.27));
            if(amount<.01)continue;
            gl.uniform4f(model.calf,calf.x,calf.y,calf.z,(calf.side<0?.52:.64)*amount);
            gl.uniform4f(model.gait,calf.phase,calf.bank,calf.pitch,Math.PI/2-calf.heading);
            gl.drawElements(gl.TRIANGLES,animalCount,gl.UNSIGNED_INT,0);
          }
          gl.uniform4f(model.calf,0,0,0,0);
        }
        gl.bindVertexArray(null);
        fish(mirror);
        gl.drawArraysInstanced(gl.TRIANGLES,0,36,boat?1224:1800);
      }
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      if(boat){
        if(mirror>0){
          if(!airborne){
            medusa(mirror);
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,74,26*37);
          }
          if(boat.route&&!boat.finished){
            const count=Math.min(4,boat.gates.length-boat.index);
            for(let j=0;j<count;j++){
              const g=boat.gates[boat.index+j],k=4*j;
              gates[k]=g.x;gates[k+1]=g.y;gates[k+2]=g.z;gates[k+3]=g.a;
              radii[j]=g.size*(j?-1:1);
            }
            const pass=portal(mirror);
            gl.uniform4fv(pass.targets,gates);gl.uniform4fv(pass.radii,radii);
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,322,count);
          }
          for(let j=0;j<boat.motes.length;j++){
            const m=boat.motes[j],k=4*j;
            pearls[k]=m.x;pearls[k+1]=m.y;pearls[k+2]=m.z;
            pearls[k+3]=!m.lit&&boat.route&&!boat.finished&&m.group>=boat.index?(m.group===boat.index?1:.35):0;
          }
          const pass=current(mirror);
          gl.uniform4fv(pass.wake,boat.wake);gl.uniform4fv(pass.pearls,pearls);
          gl.drawArrays(gl.POINTS,0,14300);
        }
      }else{
        if(airborne){
          wake(mirror);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,1026,camera[15]>15.84?16:106);
        }
        spray(mirror);
        gl.drawArrays(gl.POINTS,0,40000);
      }
      if(ink.length){
        thread(mirror);gl.bindVertexArray(inkVAO);
        if(dirtyInk){
          const vertices=[];
          for(const stroke of ink)for(let i=0;i<stroke.length;i++){
            vertices.push(...stroke[Math.max(0,i-1)],...stroke[i]);
          }
          gl.bindBuffer(gl.ARRAY_BUFFER,strokes);
          gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW);
          segmentCount=vertices.length/8;dirtyInk=false;
        }
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,segmentCount);
        gl.bindVertexArray(null);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.invalidateFramebuffer(fb, [gl.DEPTH_ATTACHMENT]);
      gl.bindFramebuffer(fb, null);
      gl.bindTexture(texture, dst.color);
      gl.generateMipmap(texture);
    }

    let beauty, reflection, reduction=0;
    function render() {
      const w = canvas.width, h = canvas.height;
      if (!w || !h) return;
      const scale=boat?2:1;
      if (!beauty || beauty.w !== w || beauty.h !== h || scale!==reduction) {
        reduction=scale;
        if (beauty) beauty.release();
        if (reflection) reflection.release();
        beauty = reflection = null;
        reflection = target(Math.max(1, w >> reduction), Math.max(1, h >> reduction));
        beauty = target(w, h);
        for (const p of programs) {
          gl.useProgram(p.id);
          gl.uniform2f(p.res, w, h);
        }
      }
      // Never sample the texture currently bound as a draw attachment.
      gl.bindTexture(texture, null);
      if (camera[14] >= 1.5) scene(reflection, -1);
      scene(beauty, 1);
      gl.disable(gl.DEPTH_TEST);
      film(1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function dispose() {
      if (beauty) beauty.release();
      if (reflection) reflection.release();
      gl.deleteVertexArray(inkVAO);gl.deleteBuffer(strokes);
      gl.deleteVertexArray(mesh);
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteTexture(noise);
      gl.useProgram(null);
      for (const p of programs) gl.deleteProgram(p.id);
    }
    return { render, dispose };
  }

  let engine = build(), posed = false;
  function draw(t, az = 0, el = 0, zoom = 1, opt = null) {
    boat=opt?.boat||null;
    if(boat){camera.set(boat.cam);transition=null}
    else pose(t, az, el, zoom, opt);
    const key=opt&&!opt.cover?opt.preset:'';
    if(key!==brushKey){brushKey=key;if(!brushes.has(key))brushes.set(key,[]);ink=brushes.get(key);dirtyInk=true}
    tide.set(opt?[opt.clock,opt.light,opt.tint,1]:[0,0,0,0]);
    if(opt) {
      const dt=Math.max(0,opt.wall-elapsed);
      elapsed=opt.wall;
      echoPoint[3]+=dt;ripple[3]+=dt;
      if(transition){
        const k=Math.min(1,(performance.now()-transition.since)/1100);
        const v=k*k*(3-2*k);
        if((transition.from[14]<1.5)===(camera[14]<1.5)){
          for(let j=0;j<14;j++) camera[j]=transition.from[j]*(1-v)+camera[j]*v;
        }else transition=null;
        if(k>=1)transition=null;
      }
    }else transition=null;
    if(!boat)lastCamera=camera.slice();
    posed = true;
    if (engine) engine.render();
  }
  draw.transition=()=>{
    echoPoint[3]=ripple[3]=50;
    if(lastCamera)transition={from:lastCamera,since:performance.now()};
  };
  draw.finishMove=()=>{transition=null};
  draw.moving=()=>!!transition;
  draw.erase=all=>{if(all)ink.length=0;else ink.pop();dirtyInk=true};
  draw.drawStars=(x,y,start,spark)=>{
    if(!brushKey)return;
    if(start||!ink.length){ink.push([]);sequence++;if(ink.length>64)ink.shift()}
    const stroke=ink[ink.length-1];
    if(stroke.length>=640)return;
    const hit=projectBrush(x,y,.71+.069*Math.sin(sequence*3.88)+.032*Math.sin(stroke.length*.099));
    stroke.push([...hit.point,spark?1+sequence*.325+stroke.length:0]);
    dirtyInk=true;
  };
  function projectBrush(x,y,depth){
    // Project a tap along the exact lens ray, with a separate hit on the sea.
    const pos=Array.from(camera.slice(0,3));
    const f=pos.map((n,j)=>camera[4+j]-n),d=Math.hypot(...f);
    for(let j=0;j<3;j++)f[j]/=d;
    const len=Math.hypot(f[0],f[1]);
    const right=[f[1]/len,-f[0]/len,0];
    const up=[-f[2]*right[1],f[2]*right[0],len];
    const a=camera[7],u=(2*x-1)*camera[3],v=(1-2*y)*camera[3]*canvas.height/canvas.width;
    const r=u*Math.cos(a)-v*Math.sin(a),h=u*Math.sin(a)+v*Math.cos(a);
    const dir=f.map((n,j)=>n+r*right[j]+h*up[j]);
    return {point:pos.map((n,j)=>n+dir[j]*d*depth),pos,dir};
  }
  draw.pulse=(x,y)=>{
    const {point:hit,pos,dir}=projectBrush(x,y,.72);
    const sea=-pos[2]/dir[2];
    if(camera[14]>1.5&&sea>0&&sea<190){
       ripple.set([...pos.map((n,j)=>n+dir[j]*sea),0]);
       if(hit[2]<0)hit.splice(0,3,...ripple.slice(0,3));
    }
    echoPoint.set([...hit,0]);
  };
  function lost(event) {
    event.preventDefault();
    engine = null;
  }
  function restore() {
    engine = build();
    if (posed) engine.render();
  }
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restore);
  draw.dispose = () => {
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', restore);
    if (engine) engine.dispose();
    engine = null;
  };
  return draw;
}

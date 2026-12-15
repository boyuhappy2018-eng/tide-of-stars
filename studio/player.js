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
    'precision highp sampler2D;\n' + source('common.glsl') + '\n';

  // The first word is the vertex count. Two normalized short4 attributes per vertex.
  const packed = asset('sculpture.bin');
  const size = new DataView(packed).getUint32(0, true) * 16;
  const vertices = new Int16Array(packed, 4, size / 2);
  const indices = new Uint32Array(packed, 4 + size);
  const track = new Float32Array(asset('cameras.bin'));
  const lastSample = track.length / 16 - 1;
  const camera = new Float32Array(16);
  const pixels = new Uint8Array(256 * 256 * 4);
  let seed = 417;
  for (let i = 0; i < pixels.length; ++i) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    pixels[i] = seed >>> 24;
  }

  function pose(time, az, el, zoom) {
    const stamp = Math.max(0, Math.min(lastSample, time * 48));
    const left = Math.floor(stamp), a = left * 16;
    const b = Math.min(lastSample, left + 1) * 16;
    // Hold the old lens and pose up to the exact cut. Time still advances.
    const fraction = track[a + 14] === track[b + 14] ? stamp - left : 0;
    for (let i = 0; i < 15; ++i) {
      camera[i] = track[a + i] + fraction * (track[b + i] - track[a + i]);
    }
    camera[15] = stamp / 48;
    if (az === 0 && el === 0 && zoom === 1) return;
    const x = camera[0] - camera[4], y = camera[1] - camera[5], z = camera[2] - camera[6];
    const distance = Math.max(.01, Math.hypot(x, y, z) * zoom);
    const bearing = Math.atan2(x, -y) + az;
    const pitch = Math.min(1.45, Math.max(-1.45, Math.atan2(z, Math.hypot(x, y)) + el));
    const radius = distance * Math.cos(pitch);
    camera[0] = camera[4] + radius * Math.sin(bearing);
    camera[1] = camera[5] - radius * Math.cos(bearing);
    camera[2] = camera[6] + distance * Math.sin(pitch);
    if (camera[14] >= 1.5) camera[2] = Math.max(.3, camera[2]);
  }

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
      };
    }
    const sky = pass('quad', 'sky'), relief = pass('mount'), sculpt = pass('model');
    const fish = pass('school'), spray = pass('speck'), wake = pass('wake'), ocean = pass('quad', 'sea');
    const film = pass('quad', 'grade');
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
      gl.disable(gl.DEPTH_TEST);
      sky(mirror);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      if (camera[14] >= 1.5) {
        relief(mirror);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2048, 190);
        if (mirror > 0) {
          ocean(mirror);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
      }
      sculpt(mirror);
      gl.bindVertexArray(mesh);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);
      fish(mirror);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, 1800);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      if (camera[14] >= 1.5) {
        wake(mirror);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 1026, 106);
      }
      spray(mirror);
      gl.drawArrays(gl.POINTS, 0, 40000);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.invalidateFramebuffer(fb, [gl.DEPTH_ATTACHMENT]);
      gl.bindFramebuffer(fb, null);
      gl.bindTexture(texture, dst.color);
      gl.generateMipmap(texture);
    }

    let beauty, reflection;
    function render() {
      const w = canvas.width, h = canvas.height;
      if (!w || !h) return;
      if (!beauty || beauty.w !== w || beauty.h !== h) {
        if (beauty) beauty.release();
        if (reflection) reflection.release();
        beauty = reflection = null;
        reflection = target(Math.max(1, w >> 1), Math.max(1, h >> 1));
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
  function draw(t, az = 0, el = 0, zoom = 1) {
    pose(t, az, el, zoom);
    posed = true;
    if (engine) engine.render();
  }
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

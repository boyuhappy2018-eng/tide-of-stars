/*
 * TIDE OF STARS • Sound for free flight
 * The context belongs solely to this instrument. Its clock freezes when
 * leaving the scene, retaining the tails of notes and the current harmony.
 * Call start() from a pointer or key gesture to unlock audio in WebKit.
 */
function createAmbience() {
  'use strict';
  const Audio = window.AudioContext || window.webkitAudioContext;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const random = (a, b) => a + Math.random() * (b - a);
  const choose = xs => xs[Math.floor(Math.random() * xs.length)];
  const scale = [57, 59, 61, 64, 66, 69, 71, 73, 76, 78, 81, 83, 85, 88];
  // The same A / F-sharp minor pentatonic material as the film. Open
  // voicings let the resonances from the preceding chord die away slowly.
  const chords = [
    [30, 42, 49, 57, 64, 68], [26, 45, 54, 61, 64, 69],
    [33, 45, 52, 59, 61, 64], [28, 40, 47, 54, 61, 64],
    [35, 42, 50, 57, 61, 66], [30, 42, 49, 56, 61, 69],
    [26, 45, 54, 57, 64, 69], [33, 40, 52, 59, 64, 73]
  ];
  let ctx, master, color, water, space, pad, throat, bell;
  let active = false, muted = false, deep = false;
  let pulse = null, sleep = null, generation = 0, chord = 0;
  let nextPad = 0, nextGlass = 1.2, nextCall = 2.9, lastTouch = -1;

  function gain(out, level) {
    const n = ctx.createGain();
    n.gain.value = level;
    n.connect(out);
    return n;
  }

  function filter(out, type, frequency, q) {
    const n = ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = frequency;
    n.Q.value = q;
    n.connect(out);
    return n;
  }

  function pan(out, position) {
    if (!ctx.createStereoPanner) return out;
    const n = ctx.createStereoPanner();
    n.pan.value = position;
    n.connect(out);
    return n;
  }

  function wave(overtones) {
    return ctx.createPeriodicWave(new Float32Array(overtones.length + 1),
                                  new Float32Array([0, ...overtones]));
  }

  // All dynamic controls use target ramps so a fast reversal never jumps.
  function glide(param, value, seconds) {
    param.setTargetAtTime(value, ctx.currentTime, seconds);
  }

  function depth() {
    glide(color.frequency, deep ? 1520 : 8200, .42);
    glide(water.frequency, deep ? 225 : 1430, .64);
    glide(space.gain, deep ? .74 : .44, .65);
  }

  function build() {
    const sr = ctx.sampleRate;
    master = gain(ctx.destination, 0);
    color = filter(master, 'lowpass', deep ? 1520 : 8200, .51);
    const air = filter(color, 'highpass', 125, .54);
    space = gain(air, deep ? .74 : .44);
    // Two decorrelated exponential impulse tails. Highs disappear first.
    const ir = ctx.createBuffer(2, Math.ceil(sr * 3.1), sr);
    const noise = ctx.createBuffer(2, Math.ceil(sr * 5.67), sr);
    for (let c = 0; c < 2; ++c) {
      const sea = noise.getChannelData(c), room = ir.getChannelData(c);
      for (let i = 0; i < sea.length; ++i) sea[i] = random(-1, 1);
      let soft = 0, decay = 1;
      const fall = Math.exp(-6.9 / room.length);
      for (let i = Math.ceil(sr * .036); i < room.length; ++i) {
        const s = random(-1, 1);
        soft += (s - soft) * .32;
        room[i] = (soft + s * decay * .65) * decay;
        decay *= fall;
      }
    }
    const room = ctx.createConvolver();
    room.buffer = ir;
    room.connect(space);
    // A long, filtered echo dissolves into the room.
    const echo = ctx.createDelay(1);
    echo.delayTime.value = .483;
    const distant = filter(room, 'lowpass', 2900, .52);
    echo.connect(distant);
    distant.connect(gain(echo, .38));
    pad = wave([1, .34, .21, .12, .09, .05, .035, .017, .023, .012]);
    throat = wave([1, .62, .39, .26, .095, .072, .036]);
    bell = wave([1, .27, .088, .029]);

    water = filter(color, 'lowpass', deep ? 225 : 1430, .66);
    const swell = gain(filter(water, 'highpass', 47, .55), .075);
    const wash = ctx.createBufferSource();
    wash.buffer = noise;
    wash.loop = true;
    wash.connect(swell);
    wash.start();
    // Incommensurate swell periods keep the surf from pulsing in time.
    for (const rate of [.067, .113]) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = rate;
      lfo.connect(gain(swell.gain, .013));
      lfo.start();
    }
    // Short-lived notes only reference these shared sends. Each oscillator
    // stops on the audio clock, including its vibrato oscillator if present.
    const field = gain(color, 1);
    field.connect(room);
    const glints = gain(field, 1);
    glints.connect(gain(echo, .87));

    function voice(start, duration, position, timbre, frequency, out = field) {
      const env = gain(pan(out, position), 0);
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(timbre);
      osc.frequency.value = frequency;
      osc.connect(env);
      osc.start(start);
      osc.stop(start + duration + .02);
      env.gain.setValueAtTime(0, start);
      return {osc, amp: env.gain};
    }

    function bow(at) {
      const notes = chords[chord++ % chords.length];
      const span = random(10.5, 15.5);
      notes.forEach((pitch, i) => {
        const attack = nextPad === 0 ? 1.7 : random(3.5, 5.2);
        const time = at + random(.01, .65);
        const vol = [.054, .032, .024, .019, .015, .012][i];
        for (const side of [-1, 1]) {
          const pos = side * (i === 0 ? .035 : random(.23, .85));
          const {osc, amp} = voice(time, span + 5, pos, pad, hz(pitch));
          const width = i === 0 ? 1.25 : 5.5;
          osc.detune.setValueAtTime(side * random(.2, 1) * width, time);
          osc.detune.linearRampToValueAtTime(-side * width, time + span + 5);
          amp.linearRampToValueAtTime(vol * .67, time + attack);
          amp.linearRampToValueAtTime(vol * random(.36, .67), time + span * .81);
          amp.linearRampToValueAtTime(0, time + span + 5);
        }
      });
      return span;
    }

    function song(at) {
      const note = choose(deep ? [42, 45, 49, 52] : [45, 49, 52, 54]);
      const d = random(3.9, 6.7);
      const {osc, amp} = voice(at, d, random(-.7, .7), throat, hz(note), glints);
      const peak = deep ? .038 : .023;
      amp.linearRampToValueAtTime(peak, at + .27*d);
      amp.linearRampToValueAtTime(peak * .7, at + .55*d);
      amp.linearRampToValueAtTime(0, at + d);
      const arch = choose([5, 7, 12]);
      osc.frequency.setValueAtTime(hz(note - 1), at);
      osc.frequency.exponentialRampToValueAtTime(hz(note + arch), at + .32*d);
      osc.frequency.exponentialRampToValueAtTime(hz(note + arch - .42), at + .52*d);
      osc.frequency.exponentialRampToValueAtTime(hz(note - 3), at + d);
      const vibrato = ctx.createOscillator();
      vibrato.frequency.value = random(4.3, 6.5);
      vibrato.connect(gain(osc.detune, 13));
      vibrato.start(at);
      vibrato.stop(at + d);
      return random(16, 28);
    }

    function sparkle(at, note, pos, volume) {
      for (const ratio of [1, 2.009]) {
        const d = ratio === 1 ? 2.45 : .77;
        const {amp} = voice(at, d, pos, bell, hz(note) * ratio, glints);
        amp.linearRampToValueAtTime(volume / ratio ** 2.8, at + .012);
        amp.exponentialRampToValueAtTime(.00009, at + d - .08);
        amp.linearRampToValueAtTime(0, at + d);
      }
    }

    function ripple(at) {
      const base = choose(deep ? [0, 1, 3] : [3, 4, 5, 6]);
      const path = choose([[0, 2, 5], [0, 3, 2, 5], [4, 1, 0], [0, 4, 3, 5, 7]]);
      const step = random(.29, .48);
      path.forEach((n, i) => sparkle(at + i*step, scale[base+n], random(-.8,.8), random(.011,.019)));
      return random(4.6, 9.5);
    }

    function tick() {
      if (!active || muted) return;
      // If a background tab slept, skip expired events rather than catch up.
      const now = ctx.currentTime;
      if (now + .48 >= nextPad) {
        const t = Math.max(nextPad, now + .02);
        nextPad = t + bow(t);
      }
      if (now + .48 >= nextCall) {
        const t = Math.max(nextCall, now + .02);
        nextCall = t + song(t);
      }
      if (now + .48 >= nextGlass) {
        const t = Math.max(nextGlass, now + .02);
        nextGlass = t + ripple(t);
      }
    }
    const rush=gain(filter(color,'bandpass',680,.38),0);
    wash.connect(rush);
    function splash(){
      const at=ctx.currentTime;
      const wave=ctx.createBufferSource();wave.buffer=noise;
      const sweep=filter(color,'lowpass',4300,.56);
      sweep.frequency.exponentialRampToValueAtTime(180,at+.84);
      const fx=gain(sweep,0);
      fx.gain.linearRampToValueAtTime(.32,at+.061);
      fx.gain.exponentialRampToValueAtTime(.0001,at+1.07);
      wave.connect(fx);wave.start(at);wave.stop(at+1.1);
    }
    return {tick, sparkle, song, rush, splash};
  }

  let ensemble, windSpeed=0;
  function run() {
    if (!Audio || !active || muted) return;
    ++generation;
    clearTimeout(sleep);
    sleep = null;
    if (!ctx) {
      try { ctx = new Audio(); }
      catch (_) { return; }
    }
    // Call resume synchronously within the user's gesture, even when a
    // previous suspend is still in flight. Safari serializes both requests.
    ctx.resume().catch(() => {});
    if (!ensemble) ensemble = build();
    if (pulse !== null) return;
    glide(master.gain, .76, .18);
    ensemble.tick();
    pulse = setInterval(ensemble.tick, 200);
  }

  function rest() {
    if (!ctx || pulse === null) return;
    clearInterval(pulse);
    pulse = null;
    const ticket = ++generation;
    glide(master.gain, 0, .032);
    sleep = setTimeout(() => {
      if (ticket !== generation) return;
      ctx.suspend().catch(() => {});
    }, 260);
  }

  return {
    start() { active = true; run(); },
    stop() { active = false; rest(); },
    setDepth(underwater) {
      if (deep === !!underwater) return;
      deep = !!underwater;
      if (ensemble) depth();
    },
    wind(speed){
      if(!ensemble||Math.abs(windSpeed-speed)<.045)return;
      windSpeed=speed;glide(ensemble.rush.gain,speed*.12,.18);
    },
    splash(){if(active&&!muted&&ensemble)ensemble.splash()},
    ring(finish){
      if(!active||muted||!ensemble)return;
      const notes=finish?[57,64,69,73,76,81,88]:[64,69,76];
      notes.forEach((note,j)=>ensemble.sparkle(ctx.currentTime+.012+j*.085,note,.48*Math.sin(j*4),.052));
    },
    call() {
      if (!active || muted || !ensemble) return;
      const at=ctx.currentTime+.012;
      nextCall=at+ensemble.song(at);
    },
    chime(fraction) {
      if (!active || muted || !ensemble) return;
      const now = ctx.currentTime;
      if (now - lastTouch < .115) return;
      lastTouch = now;
      const x = Math.min(1, Math.max(0, Number(fraction) || 0));
      const i = Math.round(8*x);
      ensemble.sparkle(now + .006, scale[i], x*1.5-.75, .041);
      ensemble.sparkle(now + .118, scale[i+3], .42-x*.84, .021);
      ensemble.sparkle(now + .311, scale[i+5], x-.5, .013);
    },
    mute(value) {
      if (muted === !!value) return;
      muted = !!value;
      if (muted) rest();
      else run();
    }
  };
}

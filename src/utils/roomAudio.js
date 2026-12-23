// Every sound in the room, synthesized with Web Audio so there are no files to load or license.
export function createRoomAudio(ctx) {
  const master = ctx.createGain();
  master.connect(ctx.destination);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

  const gain = (value, to = master) => {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(to);
    return g;
  };
  const filter = (type, freq, to, q = 0.7) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.connect(to);
    return f;
  };
  const loop = (buffer, to) => {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(to);
    src.start();
  };
  const tone = (type, freq, to) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.connect(to);
    o.start();
    return o;
  };

  // the old tube: mains hum, a faint flyback whine and sparse static crackle
  const tubePower = gain(1); // silent when the set is off
  const tube = gain(0.14, tubePower);
  tone("sine", 100, gain(0.035, tube));
  tone("sine", 200, gain(0.012, tube));
  tone("sine", 15600, gain(0.0015, tube));
  const crackle = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const c = crackle.getChannelData(0);
  for (let i = 0; i < c.length; i += 1) c[i] = (Math.random() * 2 - 1) * (Math.random() < 0.0008 ? 1 : 0.035);
  loop(crackle, filter("highpass", 2500, gain(0.15, tube)));

  // the fan: air (filtered noise) and motor hum, both following the blades' actual speed
  const air = gain(0);
  const airTone = filter("lowpass", 300, air);
  loop(noise, airTone);
  const motor = gain(0);
  const motorTone = tone("triangle", 50, filter("lowpass", 400, motor));

  // a radio a room or two away: no bass, little treble, quiet
  const radioLevel = gain(1); // the visitor's volume slider
  const radioGain = gain(0.22, radioLevel);
  const radioIn = filter("highpass", 350, filter("lowpass", 1700, filter("lowpass", 2400, radioGain)));

  // one-shot: a burst of filtered noise with its own envelope
  const burst = ({ at = 0, dur, level, type = "bandpass", from, to = from, q = 1, attack = 0.005 }) => {
    const t = ctx.currentTime + at;
    const g = gain(0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const f = filter(type, from, g, q);
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.connect(f);
    src.start(t, Math.random(), dur);
  };
  const blip = ({ at = 0, dur, level, type = "sine", from, to = from }) => {
    const t = ctx.currentTime + at;
    const g = gain(0);
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    o.connect(g);
    o.start(t);
    o.stop(t + dur);
  };

  return {
    setFan(rps) {
      if (ctx.state === "suspended") return; // its clock is stopped: automation would only pile up
      const v = Math.min(rps / 2.6, 1); // 2.6 rev/s is key 3
      const t = ctx.currentTime;
      air.gain.setTargetAtTime(v ** 0.5 * 0.13, t, 0.1); // square root keeps the lazy first speed audible
      airTone.frequency.setTargetAtTime(600 + v * 1000, t, 0.1); // laptop speakers lose anything much lower
      motor.gain.setTargetAtTime(v ? 0.012 + v * 0.025 : 0, t, 0.1);
      motorTone.frequency.setTargetAtTime(45 + v * 75, t, 0.1);
    },
    setRadioVolume(v) {
      radioLevel.gain.setTargetAtTime(v, ctx.currentTime, 0.03);
    },
    wireRadio(el) {
      ctx.createMediaElementSource(el).connect(radioIn);
    },
    setNear(near) {
      radioGain.gain.setTargetAtTime(near ? 0.1 : 0.22, ctx.currentTime, 0.4);
      tube.gain.setTargetAtTime(near ? 0.36 : 0.14, ctx.currentTime, 0.4);
    },
    setTube(on) {
      tubePower.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.1);
    },
    setMuted(muted) {
      master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.03);
    },
    lamp(on) {
      // a snappy switch: two clacks, then the bulb's little ping when it lights
      burst({ dur: 0.035, level: 0.5, from: on ? 3200 : 2200, q: 2 });
      burst({ at: 0.05, dur: 0.05, level: 0.3, from: on ? 1500 : 900, q: 3 });
      if (on) blip({ at: 0.06, dur: 0.35, level: 0.03, from: 2400, to: 2300 });
    },
    curtains(closing) {
      // two seconds of heavy cloth, with the rings ticking along the rod
      burst({ dur: 2.1, level: 0.3, attack: 0.5, type: "lowpass", from: closing ? 1400 : 700, to: closing ? 600 : 1500 });
      burst({ at: 0.15, dur: 1.7, level: 0.07, attack: 0.6, from: 3200, to: 2400 });
      for (let i = 0; i < 9; i += 1) burst({ at: 0.1 + i * 0.17 + Math.random() * 0.07, dur: 0.04, level: 0.12, from: 4200 + Math.random() * 1500, q: 8 });
      burst({ at: 1.85, dur: 0.22, level: 0.2, type: "lowpass", from: 350 });
    },
    fanKey() {
      burst({ dur: 0.06, level: 0.45, from: 1100, q: 2 });
      blip({ dur: 0.08, level: 0.12, from: 160, to: 90 });
    },
    clock(on) {
      blip({ dur: 0.09, level: 0.06, type: "square", from: on ? 1800 : 1300 });
    },
    cube() {
      burst({ dur: 0.07, level: 0.2, from: 2600, to: 1400, q: 3 });
    },
    gameboy() {
      // the two-note chime of a handheld waking up
      blip({ at: 0.15, dur: 0.12, level: 0.07, type: "square", from: 1050 });
      blip({ at: 0.27, dur: 0.6, level: 0.07, type: "square", from: 2100 });
    },
    paper() {
      burst({ dur: 0.22, level: 0.18, attack: 0.04, from: 2500, to: 5200, q: 0.8 });
      burst({ at: 0.14, dur: 0.14, level: 0.1, from: 4200, to: 3000, q: 0.8 });
    },
    powerOn() {
      // degauss thunk and the picture tube charging up
      blip({ dur: 0.7, level: 0.35, from: 110, to: 45 });
      burst({ dur: 0.5, level: 0.2, type: "lowpass", from: 900, to: 150 });
      blip({ at: 0.1, dur: 1.2, level: 0.012, from: 3000, to: 14000 });
    },
    resume: () => ctx.state === "suspended" && ctx.resume(),
    close: () => ctx.close?.(),
  };
}

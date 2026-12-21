/*
 * sound.js: optional effects made with the Web Audio API. Off until the visitor presses
 * the toggle; the AudioContext is not even created before that, so nothing can autoplay.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const button = document.getElementById('sound-toggle');
  let audio = null;
  let master = null;
  let noise = null;
  let on = false;

  function setup() {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    master = audio.createGain();
    master.gain.value = 0.32;
    master.connect(audio.destination);
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }

  /** A gain node with a fast attack and exponential decay. */
  function envelope(at, peak, length, attack = 0.005) {
    const g = audio.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    g.connect(master);
    return g;
  }
  function tone(freq, at, length, peak, type = 'sine', slideTo = 0, attack) {
    const o = audio.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, at);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + length);
    o.connect(envelope(at, peak, length, attack));
    o.start(at);
    o.stop(at + length + 0.05);
  }
  function hiss(at, length, peak, from, to, q = 1, attack) {
    const s = audio.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    const f = audio.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(from, at);
    f.frequency.exponentialRampToValueAtTime(to, at + length);
    s.connect(f);
    f.connect(envelope(at, peak, length, attack));
    s.start(at);
    s.stop(at + length + 0.05);
  }

  const bell = (freq, at, peak = 0.3) => {
    tone(freq, at, 0.9, peak);
    tone(freq * 2.76, at, 0.45, peak * 0.35);
    tone(freq * 5.4, at, 0.2, peak * 0.15);
  };
  const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];

  const SOUNDS = {
    jingle(t) {
      for (let i = 0; i < 5; i += 1) {
        const at = t + i * 0.11;
        [4180, 5230, 6890].forEach((f) => tone(f * (0.98 + Math.random() * 0.04), at, 0.17, 0.07));
        hiss(at, 0.07, 0.1, 8000, 7000, 2);
      }
    },
    whoosh(t) { hiss(t, 0.75, 0.6, 300, 2200, 1.4, 0.3); },
    pop(t) { tone(280, t, 0.13, 0.7, 'sine', 900); },
    chime(t, i = 0) { bell(SCALE[i % SCALE.length], t); },
    sparkle(t) { [0, 1, 2].forEach((i) => bell(SCALE[5 + ((Math.random() * 5) | 0)], t + i * 0.07, 0.13)); },
    rustle(t) { hiss(t, 0.35, 0.35, 3500, 1200, 0.7, 0.05); hiss(t + 0.17, 0.35, 0.3, 3000, 900, 0.7, 0.05); },
    boing(t) { tone(190, t, 0.32, 0.5, 'triangle', 520); },
    hoho(t) { [0, 0.27, 0.54].forEach((d) => { tone(175, t + d, 0.22, 0.4, 'triangle', 115, 0.04); hiss(t + d, 0.1, 0.12, 700, 420, 2, 0.03); }); },
    /** The chorus opening of "Jingle Bells" (1857, public domain). */
    tune(t) {
      const beat = 0.2;
      [[659, 0], [659, 1], [659, 2], [659, 4], [659, 5], [659, 6], [659, 8], [784, 9], [523, 10], [587, 11.5], [659, 12]]
        .forEach(([f, b]) => bell(f, t + b * beat, 0.26));
    },
  };

  function toggle() {
    on = !on;
    if (on && !audio) setup();
    if (on) audio.resume(); else audio.suspend();
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? 'Mute sounds' : 'Turn sounds on';
    if (on) X.sound.play('tune');
  }

  X.sound = {
    init() { button.addEventListener('click', toggle); },
    play(name, arg) { if (on) SOUNDS[name](audio.currentTime + 0.02, arg); },
    isOn: () => on,
  };
}());

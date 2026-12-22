// Synthesized sound for The Cartographer's Vault — WebAudio only,
// no audio files, nothing loads over the network. Every sound is a
// small recipe of oscillators and filtered noise, started lazily
// after the first user interaction (browser autoplay rules).

let ctx = null;
let master = null;
let muted = false;
let ambienceNodes = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.2, gain = 0.2, delay = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.2, gain = 0.15, delay = 0, freq = 1200, q = 0.8, type = 'bandpass' }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// A soft room tone: low fire crackle bed + a barely-there clock tick.
export function startAmbience() {
  if (!ctx || ambienceNodes) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;   // brown-ish rumble
    data[i] = last * 3;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  src.connect(filter).connect(g).connect(master);
  src.start();
  ambienceNodes = { src, g };
}

export function playSound(name) {
  if (!ctx || muted) return;
  switch (name) {
    case 'click':
      tone({ freq: 660, end: 520, type: 'triangle', dur: 0.07, gain: 0.12 });
      break;
    case 'hover':
      tone({ freq: 900, type: 'sine', dur: 0.03, gain: 0.02 });
      break;
    case 'dial':
      noise({ dur: 0.05, gain: 0.18, freq: 2600, q: 6 });
      tone({ freq: 180, end: 120, type: 'square', dur: 0.05, gain: 0.05 });
      break;
    case 'key':
      tone({ freq: 1180, type: 'sine', dur: 0.09, gain: 0.14 });
      tone({ freq: 2360, type: 'sine', dur: 0.05, gain: 0.04 });
      break;
    case 'wrong':
      tone({ freq: 160, end: 110, type: 'sawtooth', dur: 0.28, gain: 0.12 });
      tone({ freq: 168, end: 116, type: 'sawtooth', dur: 0.28, gain: 0.08 });
      break;
    case 'pickup':
      tone({ freq: 740, type: 'triangle', dur: 0.1, gain: 0.14 });
      tone({ freq: 1108, type: 'triangle', dur: 0.16, gain: 0.14, delay: 0.07 });
      break;
    case 'clue':
      tone({ freq: 523, type: 'sine', dur: 0.18, gain: 0.1 });
      tone({ freq: 784, type: 'sine', dur: 0.24, gain: 0.1, delay: 0.09 });
      break;
    case 'power':
      tone({ freq: 90, end: 240, type: 'sawtooth', dur: 0.35, gain: 0.06 });
      tone({ freq: 1320, type: 'sine', dur: 0.2, gain: 0.08, delay: 0.3 });
      break;
    case 'lock':
      noise({ dur: 0.12, gain: 0.25, freq: 900, q: 2 });
      tone({ freq: 220, end: 110, type: 'triangle', dur: 0.3, gain: 0.2, delay: 0.05 });
      tone({ freq: 880, type: 'triangle', dur: 0.25, gain: 0.12, delay: 0.18 });
      tone({ freq: 1318, type: 'triangle', dur: 0.35, gain: 0.12, delay: 0.3 });
      break;
    case 'padlock':
      noise({ dur: 0.08, gain: 0.22, freq: 3400, q: 8 });
      tone({ freq: 440, end: 330, type: 'triangle', dur: 0.18, gain: 0.14, delay: 0.06 });
      break;
    case 'chain':
      for (let i = 0; i < 6; i += 1) {
        noise({ dur: 0.07, gain: 0.14, freq: 2000 + i * 220, q: 7, delay: i * 0.11 });
      }
      break;
    case 'lever':
      tone({ freq: 140, end: 70, type: 'triangle', dur: 0.3, gain: 0.22 });
      noise({ dur: 0.1, gain: 0.16, freq: 700, q: 2, delay: 0.08 });
      break;
    case 'door':
      noise({ dur: 0.9, gain: 0.12, freq: 300, q: 1, type: 'lowpass' });
      tone({ freq: 65, end: 98, type: 'sine', dur: 0.9, gain: 0.16 });
      break;
    case 'escape':
      [523, 659, 784, 1046].forEach((f, i) => {
        tone({ freq: f, type: 'triangle', dur: 0.5, gain: 0.14, delay: i * 0.14 });
      });
      tone({ freq: 1568, type: 'sine', dur: 0.8, gain: 0.08, delay: 0.6 });
      break;
    case 'hint':
      tone({ freq: 988, type: 'sine', dur: 0.14, gain: 0.09 });
      tone({ freq: 740, type: 'sine', dur: 0.2, gain: 0.09, delay: 0.1 });
      break;
    default:
      break;
  }
}

// Map state events to sounds in one place.
export function soundForEvent(event) {
  const map = {
    start: 'click', select: 'click', clue: 'clue', pickup: 'pickup',
    panel: 'click', dial: 'dial', key: 'key', wrong: 'wrong',
    lock: 'lock', power: 'power', padlock: 'padlock', crank: 'dial',
    chain: 'chain', lever: 'lever', escape: 'escape', hint: 'hint',
  };
  if (event === 'escape') playSound('door');
  if (map[event]) playSound(map[event]);
}

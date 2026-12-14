import { prefs } from './storage.js';
let ctx, noise;
export function unlock() {
  try {
    if (!prefs.sound) return;
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!noise) {
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.11), ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = 2 * Math.random() - 1;
    }
  } catch {}
}
function pulse(freq, delay, duration, gain, rough = false) {
  const at = ctx.currentTime + delay,
    amp = ctx.createGain();
  const src = rough ? ctx.createBufferSource() : ctx.createOscillator();
  if (rough) {
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 0.8;
    src.connect(filter).connect(amp);
  } else {
    src.frequency.value = freq;
    src.type = 'sine';
    src.connect(amp);
  }
  amp.gain.setValueAtTime(0.00001, at);
  amp.gain.linearRampToValueAtTime((gain * prefs.volume) / 100, at + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.00001, at + duration);
  amp.connect(ctx.destination);
  src.start(at);
  src.stop(at + duration + 0.02);
}
export function sound(which) {
  if (prefs.vibrate && navigator.vibrate && ['turn', 'win'].includes(which))
    navigator.vibrate(which === 'win' ? [25, 25, 35] : 10);
  if (!ctx || !prefs.sound || !prefs.volume) return;
  if (which === 'turn') {
    pulse(1050 + Math.random() * 250, 0, 0.11, 0.42, true);
    pulse(3300, 0.063, 0.042, 0.48, true);
    pulse(390, 0.065, 0.045, 0.16);
  } else if (which === 'click') pulse(650, 0, 0.036, 0.13);
  else if (which === 'tick') pulse(880, 0, 0.12, 0.26);
  else
    (which === 'level' ? [440, 660, 880, 1320] : [523.25, 659, 784]).forEach((f, i) =>
      pulse(f, i * 0.094, 0.42, 0.25),
    );
}

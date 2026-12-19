// Procedural cockpit audio: thruster hum tied to throttle, delivery chime,
// warning buzz. No audio files, everything synthesised offline.
let ctx = null, hum = null, humGain = null;

export function initSound() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    hum = ctx.createOscillator(); hum.type = "sawtooth"; hum.frequency.value = 55;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 320;
    humGain = ctx.createGain(); humGain.gain.value = 0;
    hum.connect(filter).connect(humGain).connect(ctx.destination);
    hum.start();
  } catch { ctx = null; }
}

export function setThrottle(throttle, flying) {
  if (!ctx || !hum) return;
  hum.frequency.setTargetAtTime(45 + throttle * 85, ctx.currentTime, 0.1);
  humGain.gain.setTargetAtTime(flying ? 0.015 + throttle * 0.035 : 0, ctx.currentTime, 0.15);
}

function blip(freq, dur, type = "sine", vol = 0.12, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}

export const sfx = {
  deliver: () => { blip(880, 0.16); setTimeout(() => blip(1320, 0.22), 90); },
  miss: () => blip(220, 0.3, "triangle", 0.1, -90),
  hit: () => blip(90, 0.35, "square", 0.14, -50),
  fuel: () => { blip(520, 0.14); setTimeout(() => blip(780, 0.18), 80); },
  warn: () => blip(1040, 0.12, "square", 0.05),
  win: () => [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => blip(f, 0.3), i * 130)),
  lose: () => [440, 330, 220].forEach((f, i) => setTimeout(() => blip(f, 0.35, "triangle"), i * 170)),
};

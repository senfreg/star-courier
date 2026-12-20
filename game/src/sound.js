// Procedural cockpit audio: short WebAudio blips, no assets, offline.
let ctx = null;
export function beep(freq, dur = 0.09, type = "sine", gain = 0.05) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* audio is decoration; never break the game */ }
}
export const sfx = {
  zap: () => beep(880, 0.12, "sawtooth", 0.04),
  cleared: () => { beep(660, 0.09); setTimeout(() => beep(990, 0.12), 70); },
  hit: () => beep(140, 0.2, "square", 0.06),
  lane: () => beep(520, 0.08, "triangle"),
  landed: () => [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.16), i * 110)),
  crashed: () => beep(90, 0.5, "sawtooth", 0.07),
};

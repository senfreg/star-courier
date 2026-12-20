// World generation: everything lives in lane-depth coordinates (dx, dy, z).
// Far objects sit small near the vanishing point and stream toward the
// camera along the lane, growing as they pass — never falling top-down.
export function makeRng(seed) {
  let s = seed >>> 0 || 7;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
export function project(o) {
  const f = 320 / (o.z + 90);
  return { x: 640 + o.dx * f, y: 252 + o.dy * f, f };
}
export function spawnField(rnd, hazard) {
  const rocks = [], debris = [], stars = [];
  for (let i = 0; i < 320; i++)
    stars.push({ dx: (rnd() - .5) * 1500, dy: (rnd() - .5) * 900, z: 60 + rnd() * 1100,
      c: ["#fff", "#bfe9ff", "#ffe9b8"][rnd() * 3 | 0] });
  const rockCount = Math.round(14 + hazard * 10);
  for (let i = 0; i < rockCount; i++) {
    let dx = (rnd() - .5) * 1250; const dy = (rnd() - .5) * 640;
    if (Math.abs(dx) < 230) dx += dx < 0 ? -280 : 280;
    rocks.push({ dx, dy, z: 170 + i * 48 + rnd() * 70, r: 26 + rnd() * 46,
      rot: rnd() * 6.28, vr: (rnd() - .5) * .01,
      pts: Array.from({ length: 9 }, () => .65 + rnd() * .55), hit: false });
  }
  for (let i = 0; i < 12; i++)
    debris.push({ dx: (rnd() - .5) * 700, dy: (rnd() - .5) * 380,
      z: 180 + i * 95 + rnd() * 60, k: rnd() * 3 | 0, rot: rnd() * 6.28, hit: false });
  return { rocks, debris, stars };
}
export function recycle(o, rnd, spreadX, spreadY) {
  o.z = 1000 + rnd() * 150;
  o.dx = (rnd() - .5) * spreadX;
  o.dy = (rnd() - .5) * spreadY;
  o.hit = false;
}

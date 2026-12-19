// World generation: delivery rings, fuel depots and lane hazards laid
// out along the route. Deterministic per mission so routes can be learned.
import { LANES } from "./config.js";

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function buildRoute(mission, missionIndex) {
  const rand = rng(1000 + missionIndex * 777);
  const rings = [];
  let lane = mission.lane;
  for (let i = 0; i < mission.rings; i++) {
    if (i > 0 && rand() < 0.45) lane = Math.max(0, Math.min(2, lane + (rand() < 0.5 ? -1 : 1)));
    rings.push({
      at: 900 + i * 1150, lane,
      x: (rand() * 2 - 1) * 0.62, y: (rand() * 2 - 1) * 0.45,
      radius: 0.42, done: false, missed: false,
      parcel: i + 1, urgent: i % 4 === 3,
    });
  }
  const depots = [2600, 6200, 9800].map((at, i) => ({ at, lane: i % 3, x: (rand() * 2 - 1) * 0.5, taken: false }));
  const hazards = [];
  for (let i = 0; i < 72; i++) {
    const l = Math.floor(rand() * 3);
    const side = rand() < 0.5 ? -1 : 1;
    hazards.push({ at: 500 + rand() * mission.rings * 1150, lane: l, x: side * (0.45 + rand() * 0.85), y: (rand() * 2 - 1) * 0.8, size: 0.45 + rand() * 0.8, spin: rand() * 6.28, hit: false });
  }
  return { rings, depots, hazards, length: 900 + mission.rings * 1150 + 800 };
}

export function laneName(i) { return LANES[i].name; }

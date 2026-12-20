// Starlane Sweeper — one concept, one style: pilot the original
// KESTREL-9 sweeper ship from a chase camera behind and above it and
// clear a starlane of rocks and space junk. Three lanes, three jobs:
// belt = zap rocks up close, ring = timed sweep, deep = tractor precision.
export const LANES = [
  { id: "belt", name: "ASTEROID BELT", alt: 3200, tint: "#ffb35c", hazard: 1.0, pay: 3,
    task: "ZAP THE ROCKS", taskDetail: "Close-range zaps pay x3 — hull is the price" },
  { id: "ring", name: "STATION RING", alt: 2100, tint: "#5ce1ff", hazard: 0.45, pay: 2,
    task: "TIMED SWEEP", taskDetail: "Beat the clock — boost burns fuel, depots detour" },
  { id: "deep", name: "DEEP LANE", alt: 900, tint: "#7dff9a", hazard: 0.2, pay: 1,
    task: "TRACTOR PRECISION", taskDetail: "Centre the junk in the ring — centred pulls pay most" },
];
export const MISSIONS = [
  { name: "FIRST SWEEP", debris: 8, fields: 2, seconds: 75, lane: 1, kind: "timed",
    brief: "Timed sweep on the station ring: boost for time, watch fuel" },
  { name: "BELT BREAKER", debris: 12, fields: 3, seconds: 85, lane: 0, kind: "zap",
    brief: "Zap 12 rocks and junk in the belt: triple pay, hull at risk" },
  { name: "DEEP TRACTOR", debris: 12, fields: 3, seconds: 90, lane: 2, kind: "precision",
    brief: "Tractor precision in the deep lane: centre every pull" },
  { name: "GRAND CLEARANCE", debris: 16, fields: 4, seconds: 105, lane: 1, kind: "circuit",
    brief: "Every lane, every job: timed, zapped and precise" },
];
export const TOTALS = { lanes: 3, debris: 48, fields: 12, missions: 4 };
export const WORLD = { width: 1280, height: 720, vpX: 640, vpY: 252 };

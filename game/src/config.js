// Star Courier: Mech Delivery — one concept, one style: pilot the
// KESTREL-9 courier mech from a chase camera behind and above it.
// Three sky lanes, each with a different job, not just a different colour:
// belt = thread rings through rocks, ring = timed express, atmo = low
// precision gates between towers. Fuel and hull force route decisions.

export const LANES = [
  { id: "belt", name: "ASTEROID BELT", alt: 3200, tint: "#ffb35c", drag: 0.92, hazard: 1.0, pay: 3,
    task: "THREAD THE ROCKS", taskDetail: "Rings pay x3 — dodge asteroids, hull is the price" },
  { id: "ring", name: "STATION RING", alt: 2100, tint: "#5ce1ff", drag: 1.0, hazard: 0.45, pay: 2,
    task: "TIMED EXPRESS", taskDetail: "Beat the clock — boost burns fuel, depots detour" },
  { id: "atmo", name: "ATMOSPHERE", alt: 900, tint: "#7dff9a", drag: 1.12, hazard: 0.2, pay: 1,
    task: "LOW PRECISION GATES", taskDetail: "Tight rings over the city — centred hits pay most" },
];

export const MISSIONS = [
  { name: "FIRST POST", parcels: 6, rings: 6, seconds: 75, lane: 1, kind: "timed",
    brief: "Timed express on the station ring: boost for time, watch fuel" },
  { name: "BELT RUNNER", parcels: 8, rings: 8, seconds: 80, lane: 0, kind: "thread",
    brief: "Thread 8 rings through the rocks: triple pay, hull at risk" },
  { name: "LOW CLOUD MAIL", parcels: 10, rings: 10, seconds: 85, lane: 2, kind: "precision",
    brief: "Low precision gates over the city: centre every ring" },
  { name: "GRAND CIRCUIT", parcels: 12, rings: 12, seconds: 95, lane: 1, kind: "circuit",
    brief: "Every lane, every job: timed, threaded and precise" },
];

export const TOTALS = { lanes: 3, parcels: 36, rings: 36, missions: 4 };
export const WORLD = { width: 1280, height: 720, horizon: 300, laneHalfWidth: 340 };

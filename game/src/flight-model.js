// Flight model: throttle answers at once, banked turns roll the ship,
// fuel and hull force the shortcut-vs-safe-line decision every sortie.
import { LANES } from "./config.js";
import { project, recycle } from "./world.js";

export function createFlight(lane) {
  return { x: 640, y: 500, bank: 0, spd: 612, alt: LANES[lane].alt + 380,
    hdg: 74, fuel: 100, hull: 100, lane, shake: 0 };
}
// Stream the whole field far -> near along the lane at flight speed.
export function streamField(game, dt) {
  const dz = game.flight.spd * 0.022 * dt * 60;
  const rnd = game.rnd;
  for (const r of game.field.rocks) {
    r.z -= dz; r.rot += r.vr;
    if (r.z < 55) { recycle(r, rnd, 1150, 620); if (Math.abs(r.dx) < 230) r.dx += r.dx < 0 ? -280 : 280; }
  }
  for (const d of game.field.debris) {
    d.z -= dz; d.rot += 0.008;
    if (d.z < 70) recycle(d, rnd, 700, 380);
  }
  for (const s of game.field.stars) {
    s.z -= dz * 1.15;
    if (s.z < 40) recycle(s, rnd, 1500, 900);
  }
}
export function stepFlight(game, inp, dt, events) {
  const f = game.flight;
  // Throttle: immediate speed, FOV/flame follow in the renderer.
  if (inp.boost && f.fuel > 1) { f.spd = Math.min(820, f.spd + 180 * dt); f.fuel -= 1.2 * dt; }
  else if (inp.brake) f.spd = Math.max(420, f.spd - 200 * dt);
  else f.spd += (612 - f.spd) * Math.min(1, dt * 1.5);
  if (f.fuel < 18) f.spd = Math.min(f.spd, 560); // low fuel caps throttle
  f.fuel -= dt * (0.55 + Math.max(0, f.spd - 600) / 220);
  // Banked turn: roll first, ship follows, heading swings with the bank.
  f.bank += (inp.turn * 0.24 - f.bank) * Math.min(1, dt * 8);
  f.x = Math.max(260, Math.min(1020, f.x + inp.turn * 380 * dt));
  f.y = Math.max(360, Math.min(590, f.y + inp.climb * 260 * dt));
  f.alt = Math.max(400, f.alt - inp.climb * 160 * dt);
  f.hdg = (74 + Math.round(f.bank * 220) + 360) % 360;
  f.shake = Math.max(0, f.shake - dt * 2.2);
  streamField(game, dt);
  // Rock strike: near rock overlapping the ship costs hull and speed.
  for (const r of game.field.rocks) {
    if (r.hit || r.z > 130) continue;
    const q = project(r);
    if (Math.hypot(q.x - f.x, q.y - f.y) < r.r * q.f * 0.8 + 60) {
      r.hit = true; f.hull -= 12; f.shake = 1; f.spd *= 0.72;
      events.push("strike");
    }
  }
  return f;
}
// Beam: zap/tractor the nearest junk (or rock in the belt) in range.
// Lane job decides scoring: belt close zaps x3, timed pays for speed,
// deep precision pays for centring the target in the cleanup ring.
export function fireBeam(game) {
  const f = game.flight, lane = LANES[f.lane];
  const pool = [...game.field.debris.filter((d) => !d.hit),
    ...(f.lane === 0 ? game.field.rocks.filter((r) => !r.hit) : [])];
  const target = pool.filter((o) => o.z < 460)
    .sort((a, b) => a.z - b.z)[0];
  game.beam = 12;
  if (!target) return null;
  const q = project(target);
  const centred = Math.max(0, 1 - Math.hypot(q.x - 640, q.y - 238) / 260);
  const kind = game.mission.kind;
  const bonus = Math.round(((kind === "precision" ? centred * 320 : centred * 140)
    + (kind === "timed" ? f.spd / 4 : f.spd / 9)) * lane.pay);
  target.hit = true;
  game.cleared++; game.score += 100 * lane.pay + bonus;
  game.bestBonus = Math.max(game.bestBonus, bonus);
  game.beamTarget = target;
  return bonus;
}
export function switchLane(game, lane) {
  lane = Math.max(0, Math.min(2, lane));
  if (lane === game.flight.lane) return false;
  game.flight.lane = lane;
  game.flight.alt = LANES[lane].alt + 380;
  game.flight.fuel -= 2; // lane hop burns fuel: route is a decision
  return true;
}

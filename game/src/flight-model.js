// Flight model: throttle discipline, banked turns, fuel and hull decisions.
// Fast through a ring pays more but burns fuel and widens the turn;
// hard banking bleeds speed, so the pilot trades pace against the line.
import { LANES } from "./config.js";

export function createFlight(laneIndex) {
  return {
    x: 0, y: 0, lane: laneIndex, heading: 42, throttle: 0.55, speed: 0,
    bank: 0, pitchVis: 0, fuel: 100, hull: 100, distance: 0, shake: 0,
  };
}

export function stepFlight(f, input, dt) {
  const lane = LANES[f.lane];
  if (input.throttleUp) f.throttle = Math.min(1, f.throttle + dt * 0.8);
  if (input.throttleDown) f.throttle = Math.max(0.12, f.throttle - dt * 0.8);
  const boost = input.boost && f.fuel > 1 ? 1.45 : 1;
  const targetSpeed = (90 + f.throttle * 260) * lane.drag * boost;
  // Throttle answers immediately: speed chases the lever fast.
  f.speed += (targetSpeed - f.speed) * Math.min(1, dt * 2.6);
  // Banked turn: steering rolls the mech at once; roll moves it sideways
  // and widens at high throttle, so pace trades against the line.
  f.bank += ((input.steer * 0.9) - f.bank) * Math.min(1, dt * 7);
  const turnRate = 1.9 - f.throttle * 0.7;
  f.x += f.bank * turnRate * dt * (0.6 + f.speed / 300);
  f.x = Math.max(-1.25, Math.min(1.25, f.x));
  f.heading = (f.heading + f.bank * dt * 26 + 360) % 360;
  f.y += input.pitch * dt * 1.5;
  f.y = Math.max(-1, Math.min(1, f.y));
  f.pitchVis += ((input.pitch * 0.35) - f.pitchVis) * Math.min(1, dt * 5);
  // Lane changes ride the pitch: push past the band edge to climb or dive.
  if (f.y > 0.92 && f.lane > 0) { f.lane--; f.y = -0.55; f.fuel -= 2; }
  if (f.y < -0.92 && f.lane < 2) { f.lane++; f.y = 0.55; f.fuel -= 2; }
  // Fuel is the route decision: boost and lane hops burn it fast, so the
  // pilot chooses shortcut speed now vs a depot detour later. Low fuel
  // also caps throttle — a dry mech cannot be flown hard.
  const burn = dt * (0.9 + f.throttle * f.throttle * 3.2) * (input.boost ? 2.1 : 1);
  f.fuel -= burn;
  if (f.fuel < 18) f.throttle = Math.min(f.throttle, 0.45);
  f.distance += f.speed * dt;
  f.shake = Math.max(0, f.shake - dt * 2.2);
  return f;
}

export function altitudeOf(f) {
  return Math.round(LANES[f.lane].alt + f.y * 260);
}

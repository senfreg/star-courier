// Star Courier: Mech Delivery — game loop and sortie rules.
// Chase camera behind and above the KESTREL-9 courier mech: throttle and
// banked-turn discipline, three lanes with three different jobs, fuel and
// hull decisions, readable landing / crash endings.
import { LANES, MISSIONS, WORLD } from "./config.js";
import { createInput } from "./input.js";
import { createFlight, stepFlight } from "./flight-model.js";
import { buildRoute } from "./world.js";
import { drawSky, drawStationRing, drawPlanet, drawCityGround, drawClouds,
  drawSpeedStreaks, drawLandingPad, drawLaneGuides, drawRing, drawHazard, drawDepot } from "./terrain-renderer.js";
import { drawMech } from "./mech-renderer.js";
import { drawHud, drawConsole, drawCockpitFrame } from "./hud.js";
import { drawTitle, drawBriefing, drawResult } from "./screens.js";
import { initSound, setThrottle, sfx } from "./sound.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = createInput(canvas);
const W = WORLD.width, H = WORLD.height;

const game = {
  screen: "title", missionIndex: 0, mission: MISSIONS[0], route: null,
  flight: createFlight(1), delivered: 0, score: 0, bestBonus: 0,
  timeLeft: 0, message: "", messageUntil: 0, failReason: "", won: false, endKind: "",
  cam: { x: 0, y: 0, zoom: 1 }, // smoothed chase camera, never fights pilot
  best: Number(localStorage.getItem("star-courier-best") || 0), t: 0,
};

function startMission(index, keepScore) {
  game.missionIndex = index;
  game.mission = MISSIONS[index];
  game.route = buildRoute(game.mission, index);
  game.flight = createFlight(game.mission.lane);
  game.delivered = 0; game.bestBonus = 0; game.failReason = "";
  game.timeLeft = game.mission.seconds;
  if (!keepScore) game.score = 0;
  game.screen = "briefing";
}

function say(text, seconds = 2.2) {
  game.message = text;
  game.messageUntil = game.t + seconds;
}

function endSortie(won, reason = "", kind = "") {
  game.won = won; game.failReason = reason; game.screen = "result";
  game.endKind = won ? "landed" : kind || "failed";
  if (game.score > game.best) { game.best = game.score; localStorage.setItem("star-courier-best", String(game.best)); }
  won ? sfx.win() : sfx.lose();
}

function nextRing() {
  return game.route.rings.find((r) => !r.done && !r.missed) || null;
}

function stepSortie(dt, inp) {
  const f = game.flight;
  const before = f.distance;
  stepFlight(f, inp, dt);
  game.timeLeft -= dt;
  const ring = nextRing();
  if (ring && before < ring.at && f.distance >= ring.at) {
    const dx = Math.abs(f.x - ring.x), dy = Math.abs(f.y - ring.y);
    if (f.lane === ring.lane && dx < ring.radius && dy < ring.radius) {
      const centre = Math.max(0, 1 - Math.hypot(dx, dy) / ring.radius);
      // Each lane's job scores differently: precision pays for centring,
      // timed pays for speed, threading pays the lane multiplier.
      const kind = game.mission.kind;
      const centreWeight = kind === "precision" ? 320 : 160;
      const speedWeight = kind === "timed" ? f.speed / 2.2 : f.speed / 4;
      const bonus = Math.round((speedWeight + centre * centreWeight) * LANES[f.lane].pay * (ring.urgent ? 2 : 1));
      ring.done = true; game.delivered++;
      game.score += 100 * LANES[f.lane].pay + bonus;
      game.bestBonus = Math.max(game.bestBonus, bonus);
      say(ring.urgent ? `URGENT DELIVERED +${bonus} BONUS` : `PARCEL DELIVERED +${bonus} BONUS`);
      sfx.deliver();
    } else {
      ring.missed = true;
      say(f.lane !== ring.lane ? "WRONG LANE — PARCEL MISSED" : "MISSED THE RING");
      sfx.miss();
    }
  }
  for (const hz of game.route.hazards) {
    if (!hz.hit && before < hz.at && f.distance >= hz.at && f.lane === hz.lane &&
        Math.abs(f.x - hz.x) < 0.3 * hz.size && Math.abs(f.y - hz.y) < 0.3 * hz.size) {
      hz.hit = true; f.hull -= 14; f.shake = 1; f.speed *= 0.55;
      say("ASTEROID STRIKE — HULL DOWN"); sfx.hit();
    }
  }
  for (const depot of game.route.depots) {
    if (!depot.taken && before < depot.at && f.distance >= depot.at && f.lane === depot.lane && Math.abs(f.x - depot.x) < 0.45) {
      depot.taken = true; f.fuel = Math.min(100, f.fuel + 45);
      say("FUEL DEPOT — TANKS TOPPED UP"); sfx.fuel();
    }
  }
  if (game.delivered >= game.mission.parcels) endSortie(true);
  else if (f.hull <= 0) endSortie(false, "Hull gone — the KESTREL-9 crashed in the lane.", "crash");
  else if (f.fuel <= 0) endSortie(false, "Tanks dry — the mech glided down and crashed short of the pad.", "crash");
  else if (game.timeLeft <= 0) endSortie(false, "The delivery window closed.");
  else if (!nextRing()) endSortie(game.delivered >= Math.ceil(game.mission.parcels * 0.7), "Route flown; not every parcel made it.");
}

function drawWorld(dt) {
  const f = game.flight;
  // Smoothed chase camera: lags gently behind steering, horizon tilts a
  // little with bank, FOV widens with throttle — responsive, never wild.
  const cam = game.cam;
  cam.x += (f.x - cam.x) * Math.min(1, dt * 4.5);
  cam.y += (f.y - cam.y) * Math.min(1, dt * 4.5);
  const targetZoom = 1 + Math.max(0, f.throttle - 0.45) * 0.1 + (input.state.boost ? 0.035 : 0);
  cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 3);
  const shakeX = f.shake ? (Math.random() - 0.5) * 12 * f.shake : 0;
  const shakeY = f.shake ? (Math.random() - 0.5) * 8 * f.shake : 0;
  ctx.save();
  ctx.translate(W / 2 + shakeX, 350 + shakeY);
  ctx.rotate(-f.bank * 0.045);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-W / 2 - cam.x * 26, -350 + cam.y * 18);
  drawSky(ctx, f, game.t);
  drawStationRing(ctx, f, game.t);
  drawPlanet(ctx, f, game.t);
  drawCityGround(ctx, f, game.t);   // towers + street grid below
  drawLaneGuides(ctx, f);
  if (game.route) {
    const ring = nextRing();
    const sorted = [...game.route.rings].sort((a, b) => b.at - a.at);
    for (const r of sorted) drawRing(ctx, f, r, r === ring, game.t, game.screen === "fly");
    for (const d of game.route.depots) drawDepot(ctx, f, d, game.t);
    const hazards = game.route.hazards.filter((h) => Math.abs(h.lane - f.lane) <= 1 && h.at > f.distance - 100 && h.at < f.distance + 3600)
      .sort((a, b) => b.at - a.at);
    for (const hz of hazards) drawHazard(ctx, f, hz, game.t);
  }
  if (game.screen === "result") drawLandingPad(ctx, f, game.t, game.endKind === "crash");
  drawClouds(ctx, f, game.t);
  // Chase view from behind-above: mech lower-centre, ring ahead in frame.
  const mechX = W / 2 + f.x * 150;
  const mechY = game.screen === "result" ? 408 - f.y * 52 : 452 - f.y * 52;
  const mechScale = game.screen === "result" ? 0.58 : 0.78;
  drawMech(ctx, mechX, mechY, mechScale, f.bank, f.pitchVis, f.throttle, game.t, input.state.boost, f.hull);
  drawSpeedStreaks(ctx, f, game.t);
  ctx.restore();
  drawCockpitFrame(ctx, f, game.t);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  game.t += dt;
  if (game.t > game.messageUntil) game.message = "";
  const inp = input.poll();
  if (inp.confirm) initSound();

  if (game.screen === "title" && inp.confirm) startMission(0, false);
  else if (game.screen === "briefing" && inp.confirm) game.screen = "fly";
  else if (game.screen === "result" && inp.confirm) {
    if (game.won && game.missionIndex < MISSIONS.length - 1) startMission(game.missionIndex + 1, true);
    else if (game.won) startMission(0, false);
    else startMission(game.missionIndex, true);
  }
  if (game.screen === "fly") stepSortie(dt, inp);
  setThrottle(game.flight.throttle, game.screen === "fly");

  // Fit the 1280x720 stage into the window.
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = innerWidth; canvas.height = innerHeight;
  ctx.fillStyle = "#05081f"; ctx.fillRect(0, 0, innerWidth, innerHeight);
  ctx.save();
  ctx.translate((innerWidth - W * scale) / 2, (innerHeight - H * scale) / 2);
  ctx.scale(scale, scale);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();

  drawWorld(dt);
  if (game.screen === "title") { drawTitle(ctx, game.t, game.best); drawConsole(ctx, game.flight, game); }
  else if (game.screen === "briefing") { drawHud(ctx, game.flight, game); drawBriefing(ctx, game.missionIndex, game.score); }
  else if (game.screen === "result") {
    drawHud(ctx, game.flight, game);
    drawResult(ctx, game, game.won, game.won && game.missionIndex === MISSIONS.length - 1);
  } else drawHud(ctx, game.flight, game);
  ctx.restore();
}

// Screenshot staging (?shot=cover|title|belt|result) poses real game states.
const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(game, shot, startMission, say);
requestAnimationFrame(frame);

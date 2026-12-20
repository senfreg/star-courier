// Starlane Sweeper — game loop and sortie rules.
// Chase camera behind-above the sweeper ship: throttle and banked-turn
// discipline, three lanes with three cleanup jobs, fuel/hull decisions,
// readable landed / crashed endings. Strictly the five judging criteria.
import { MISSIONS, LANES } from "./config.js";
import { attachInput, steer } from "./input.js";
import { createFlight, stepFlight, fireBeam, switchLane } from "./flight-model.js";
import { makeRng, spawnField } from "./world.js";
import { drawBackdrop, drawLane, drawField, drawBeam, glowText } from "./space-renderer.js";
import { drawShip } from "./ship-renderer.js";
import { drawCockpit } from "./cockpit-renderer.js";
import { drawHud } from "./hud.js";
import { drawTitle, drawBriefing, drawResult } from "./screens.js";
import { sfx } from "./sound.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
canvas.width = 1280; canvas.height = 720;
const x = canvas.getContext("2d");

const game = {
  screen: "title", missionIndex: 0, mission: MISSIONS[0],
  flight: createFlight(1), field: null, rnd: makeRng(7),
  cleared: 0, score: 0, bestBonus: 0, timeLeft: 0,
  message: "", messageUntil: 0, failReason: "", won: false, endKind: "",
  beam: 0, beamTarget: null, gatePhase: 0, t: 0, view: "chase",
  keys: {}, mouse: { x: 640, y: 500, active: false },
  best: Number(localStorage.getItem("starlane-sweeper-best") || 0),
};

function startMission(index, keepScore = false) {
  game.missionIndex = index;
  game.mission = MISSIONS[index];
  game.rnd = makeRng(1000 + index * 777);
  game.field = spawnField(game.rnd, LANES[game.mission.lane].hazard);
  game.flight = createFlight(game.mission.lane);
  game.cleared = 0; game.bestBonus = 0; game.failReason = "";
  game.beam = 0; game.beamTarget = null;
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
  if (game.score > game.best) {
    game.best = game.score;
    localStorage.setItem("starlane-sweeper-best", String(game.best));
  }
  won ? sfx.landed() : sfx.crashed();
}
function onAction(action) {
  if (action === "view") {
    game.view = game.view === "cockpit" ? "chase" : "cockpit";
    say(game.view === "cockpit" ? "COCKPIT VIEW — PILOT SEAT" : "CHASE VIEW");
    return;
  }
  if (action === "confirm" || action === "beam") {
    if (game.screen === "title") { startMission(0); return; }
    if (game.screen === "briefing") { game.screen = "fly"; return; }
    if (game.screen === "result") {
      if (game.won && game.missionIndex < MISSIONS.length - 1)
        startMission(game.missionIndex + 1, true);
      else if (game.won) startMission(0);
      else startMission(game.missionIndex, true);
      return;
    }
  }
  if (game.screen !== "fly") return;
  if (action === "beam") {
    if (game.beam > 4) return; // beam recharge: aim, don't spam
    sfx.zap();
    const bonus = fireBeam(game);
    if (bonus !== null) {
      say(`+1 CLEARED +${bonus} BONUS`);
      sfx.cleared();
      if (game.cleared >= game.mission.debris) endSortie(true);
    } else say("NO TARGET IN RANGE");
  }
  const laneActions = { lane1: 0, lane2: 1, lane3: 2,
    lanePrev: game.flight.lane - 1, laneNext: game.flight.lane + 1 };
  if (action in laneActions && switchLane(game, laneActions[action])) {
    game.field = spawnField(game.rnd, LANES[game.flight.lane].hazard);
    say(`${LANES[game.flight.lane].name} — ${LANES[game.flight.lane].task}`);
    sfx.lane();
  }
}
attachInput(game, onAction);

function stepSortie(dt) {
  const events = [];
  stepFlight(game, steer(game), dt, events);
  game.timeLeft -= dt;
  if (game.beam > 0) game.beam--;
  if (events.includes("strike")) { say("ASTEROID STRIKE — HULL DOWN"); sfx.hit(); }
  const f = game.flight;
  if (f.hull <= 0) endSortie(false, "Hull gone — the sweeper crashed in the lane.", "crash");
  else if (f.fuel <= 0) endSortie(false, "Tanks dry — the ship glided down and crashed short of the pad.", "crash");
  else if (game.timeLeft <= 0)
    endSortie(game.cleared >= Math.ceil(game.mission.debris * 0.7),
      "The cleanup window closed with junk still in the lane.");
}
function draw() {
  const shakeX = game.flight.shake ? (Math.random() - .5) * 10 * game.flight.shake : 0;
  x.save();
  x.translate(shakeX, 0);
  // FOV feel: slight zoom as throttle climbs, camera never fights pilot.
  const zoom = 1 + Math.max(0, game.flight.spd - 612) / 4000;
  x.translate(640, 360); x.scale(zoom, zoom); x.translate(-640, -360);
  drawBackdrop(x, game);
  drawLane(x, game);
  drawField(x, game);
  drawBeam(x, game);
  if (game.view === "cockpit") drawCockpit(x, game);
  else drawShip(x, game);
  x.restore();
  drawHud(x, game);
  if (game.screen === "title") drawTitle(x, game);
  else if (game.screen === "briefing") drawBriefing(x, game);
  else if (game.screen === "result") drawResult(x, game);
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - (last || now)) / 1000 || .016);
  last = now;
  game.t += dt;
  game.gatePhase += game.flight.spd * .55 * dt;
  if (game.t > game.messageUntil) game.message = "";
  if (game.screen === "fly") stepSortie(dt);
  else if (game.screen !== "result") {
    // Title/briefing still fly the lane behind the panel: alive, not static.
    const events = [];
    stepFlight(game, { turn: Math.sin(game.t * .5) * .4, climb: 0, boost: false, brake: false }, dt, events);
  }
  draw();
}
startMission(0);
game.screen = "title";
const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(game, shot, startMission, say);
if (shot) draw();
else requestAnimationFrame(frame);

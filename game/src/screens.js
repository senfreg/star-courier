// Title / briefing / result screens. Ship, ring and HUD stay in frame;
// landed vs crashed endings are colour- and word-readable at a glance.
import { MISSIONS } from "./config.js";
import { glowText } from "./space-renderer.js";

function panel(x, y, h) {
  x.fillStyle = "rgba(3,14,34,.82)"; x.fillRect(240, y, 800, h);
  x.strokeStyle = "#00d5ff"; x.lineWidth = 3; x.strokeRect(240, y, 800, h);
}
export function drawTitle(x, game) {
  panel(x, 176, 300);
  glowText(x, "STARLANE SWEEPER", 640, 248, 58, "#ffffff");
  glowText(x, "CLEAR THE LANE · 3 LANES · 48 DEBRIS", 640, 300, 30, "#00ff9d");
  x.fillStyle = "#dff6ff"; x.font = "800 23px Arial"; x.textAlign = "center";
  const laneLines = [
    "1 ASTEROID BELT — ZAP ROCKS x3, hull at risk",
    "2 STATION RING — TIMED SWEEP, boost burns fuel",
    "3 DEEP LANE — TRACTOR PRECISION, centre pulls",
  ];
  laneLines.forEach((line, i) => x.fillText(line, 640, 348 + i * 34));
  glowText(x, "ENTER TO FLY · SPACE ZAP · Q/E LANE · C COCKPIT", 640, 462, 26, "#ffd166");
  if (game.best) glowText(x, `BEST ${game.best}`, 640, 512, 24, "#7df9ff");
}
export function drawBriefing(x, game) {
  const m = game.mission;
  panel(x, 196, 260);
  glowText(x, `MISSION ${game.missionIndex + 1}  ${m.name}`, 640, 262, 44, "#ffffff");
  glowText(x, `CLEAR ${m.debris} DEBRIS · ${m.fields} FIELDS · ${m.seconds}s`, 640, 316, 32, "#00ff9d");
  x.fillStyle = "#dff6ff"; x.font = "800 24px Arial"; x.textAlign = "center";
  x.fillText(m.brief, 640, 362);
  x.fillText("Arrows/WASD steer · SHIFT throttle · SPACE zap · C cockpit/chase", 640, 400);
  glowText(x, "ENTER TO LAUNCH", 640, 442, 28, "#ffd166");
}
export function drawResult(x, game) {
  const won = game.won, crashed = game.endKind === "crash";
  panel(x, 186, 290);
  // Landing pad / crash site strip under the verdict.
  x.fillStyle = won ? "#00ff9d" : "#ff5533";
  x.fillRect(440, 420, 400, 14);
  glowText(x, won ? "✓ LANDED — LANE CLEAR" : crashed ? "✕ CRASHED" : "✕ SORTIE FAILED",
    640, 268, 52, won ? "#00ff9d" : "#ff5533");
  glowText(x, `CLEARED ${game.cleared}/${game.mission.debris} · SCORE ${game.score}`,
    640, 330, 36, "#ffd166");
  x.fillStyle = "#dff6ff"; x.font = "800 24px Arial"; x.textAlign = "center";
  x.fillText(won ? `${game.mission.name} complete. Best bonus +${game.bestBonus}.`
    : game.failReason, 640, 378);
  glowText(x, game.missionIndex < MISSIONS.length - 1 || !won
    ? "ENTER — NEXT SORTIE" : "ENTER — FLY AGAIN", 640, 466, 26, "#7df9ff");
}

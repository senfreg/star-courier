// Title, mission briefing and sortie result screens. Every screen keeps
// the mech, a target ring and the HUD in frame so the game reads complete.
import { LANES, MISSIONS, TOTALS, WORLD } from "./config.js";

const W = WORLD.width, H = WORLD.height;
const FONT = "system-ui, sans-serif";

export function drawTitle(ctx, t, best) {
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(4,10,28,.45)"; ctx.fillRect(0, 0, W, 250);
  ctx.fillStyle = "#ffd75c"; ctx.font = `900 92px ${FONT}`;
  ctx.shadowColor = "rgba(0,0,0,.9)"; ctx.shadowBlur = 16;
  ctx.fillText("STAR COURIER", W / 2, 108);
  ctx.fillStyle = "#ffffff"; ctx.font = `900 44px ${FONT}`;
  ctx.fillText("MECH DELIVERY", W / 2, 162);
  ctx.fillStyle = "#9fd8ff"; ctx.font = `800 27px ${FONT}`;
  ctx.fillText(`${TOTALS.lanes} SKY LANES · ${TOTALS.parcels} PARCELS · ${TOTALS.rings} DELIVERY RINGS`, W / 2, 208);
  ctx.shadowBlur = 0;
  // Lane legend with real pay multipliers.
  LANES.forEach((lane, i) => {
    const x = W / 2 - 380 + i * 380;
    ctx.fillStyle = "rgba(6,18,38,.78)";
    ctx.strokeStyle = lane.tint; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x - 168, 452, 336, 74, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lane.tint; ctx.font = `900 25px ${FONT}`;
    ctx.fillText(lane.name, x, 482);
    ctx.fillStyle = "#ffffff"; ctx.font = `800 20px ${FONT}`;
    ctx.fillText(`${lane.task} · pay x${lane.pay}`, x, 510);
  });
  ctx.fillStyle = Math.sin(t * 3) > -0.2 ? "#ffffff" : "#9fd8ff";
  ctx.font = `900 34px ${FONT}`;
  ctx.fillText("PRESS ENTER TO FLY", W / 2, 578);
  ctx.fillStyle = "#cfe6ff"; ctx.font = `700 22px ${FONT}`;
  ctx.fillText("Arrows / WASD steer and climb · SHIFT throttle · SPACE boost · mouse steers too", W / 2, 612);
  if (best > 0) { ctx.fillStyle = "#ffd75c"; ctx.fillText(`BEST SORTIE ${best} PTS`, W / 2, 644); }
}

export function drawBriefing(ctx, missionIndex, score) {
  const m = MISSIONS[missionIndex];
  ctx.fillStyle = "rgba(4,10,28,.62)"; ctx.fillRect(0, 120, W, 330);
  ctx.textAlign = "center";
  ctx.fillStyle = "#5ce1ff"; ctx.font = `900 30px ${FONT}`;
  ctx.fillText(`MISSION ${missionIndex + 1} OF ${MISSIONS.length}`, W / 2, 182);
  ctx.fillStyle = "#ffffff"; ctx.font = `900 76px ${FONT}`;
  ctx.fillText(m.name, W / 2, 258);
  ctx.fillStyle = "#ffd75c"; ctx.font = `800 32px ${FONT}`;
  ctx.fillText(`${m.parcels} PARCELS · ${m.rings} RINGS · ${m.seconds} SECONDS · START: ${LANES[m.lane].name}`, W / 2, 316);
  ctx.fillStyle = "#cfe6ff"; ctx.font = `700 27px ${FONT}`;
  ctx.fillText(m.brief, W / 2, 362);
  ctx.fillText("Fly the parcel through each ring. Fast and centred pays more.", W / 2, 400);
  ctx.fillStyle = "#ffffff"; ctx.font = `900 32px ${FONT}`;
  ctx.fillText("ENTER — LAUNCH", W / 2, 560);
  if (score > 0) { ctx.fillStyle = "#ffd75c"; ctx.font = `800 26px ${FONT}`; ctx.fillText(`SCORE ${score} PTS`, W / 2, 600); }
}

export function drawResult(ctx, game, won, campaignDone) {
  // Landing vs crash must read in one glance: green pad + LANDED, or
  // red crash banner. Colour, words and the pad below all agree.
  const crashed = !won && game.endKind === "crash";
  ctx.fillStyle = crashed ? "rgba(40,6,16,.68)" : "rgba(4,28,18,.62)";
  ctx.fillRect(0, 96, W, 420);
  ctx.textAlign = "center";
  ctx.fillStyle = won ? "#7dff9a" : "#ff5c7a"; ctx.font = `900 84px ${FONT}`;
  ctx.shadowColor = "rgba(0,0,0,.9)"; ctx.shadowBlur = 14;
  ctx.fillText(campaignDone ? "ALL POST DELIVERED!" : won ? "✓ LANDED — DELIVERED" : crashed ? "✕ CRASHED" : "SORTIE FAILED", W / 2, 196);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff"; ctx.font = `900 40px ${FONT}`;
  ctx.fillText(`PARCELS ${game.delivered}/${game.mission.parcels} · SCORE ${game.score} PTS`, W / 2, 262);
  ctx.font = `800 30px ${FONT}`; ctx.fillStyle = "#9fd8ff";
  const lines = [
    `Best ring bonus ${game.bestBonus} · Hull ${Math.max(0, Math.round(game.flight.hull))}% · Fuel ${Math.max(0, Math.round(game.flight.fuel))}%`,
    game.failReason || (won ? "Every parcel through its ring, on time." : ""),
  ];
  lines.forEach((line, i) => { if (line) ctx.fillText(line, W / 2, 318 + i * 44); });
  ctx.fillStyle = "#ffffff"; ctx.font = `900 34px ${FONT}`;
  ctx.fillText(campaignDone ? "ENTER — FLY THE CIRCUIT AGAIN" : won ? "ENTER — NEXT MISSION" : "ENTER — RETRY SORTIE", W / 2, 470);
}

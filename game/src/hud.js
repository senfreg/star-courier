// HUD: ALT / SPD / HDG giant and always on, enlarged lit gauges with
// live needles (FUEL / HULL / THR / SCAN), mission panel, cockpit frame.
import { LANES } from "./config.js";
import { glowText } from "./space-renderer.js";

function gauge(x, cx, cy, r, label, val, frac, color) {
  x.save();
  x.fillStyle = "rgba(4,18,38,.82)";
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.strokeStyle = color; x.lineWidth = 5;
  x.shadowColor = color; x.shadowBlur = 14; x.stroke();
  x.lineWidth = 7;
  x.beginPath(); x.arc(cx, cy, r - 12, 2.35, 2.35 + frac * 4.7); x.stroke();
  const a = 2.35 + frac * 4.7;
  x.beginPath(); x.moveTo(cx, cy);
  x.lineTo(cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14)); x.stroke();
  x.shadowBlur = 0; x.fillStyle = "#dff6ff"; x.textAlign = "center";
  x.font = "900 19px Arial"; x.fillText(label, cx, cy + r - 16);
  x.font = "900 26px Arial"; x.fillText(val, cx, cy + 2);
  x.restore();
}
export function drawHud(x, game) {
  const f = game.flight, lane = LANES[f.lane];
  // Cockpit frame edges.
  x.strokeStyle = "rgba(90,200,255,.55)"; x.lineWidth = 18;
  x.beginPath();
  x.moveTo(0, 720); x.lineTo(150, 560);
  x.moveTo(1280, 720); x.lineTo(1130, 560);
  x.stroke();
  // Title block, top-left, thumbnail-readable.
  glowText(x, "STARLANE", 34, 62, 54, "#ffffff", "left");
  glowText(x, "SWEEPER", 34, 118, 54, "#ffb020", "left");
  x.fillStyle = "#bfe9ff"; x.font = "800 20px Arial"; x.textAlign = "left";
  x.fillText("3 LANES · 48 DEBRIS · 12 ASTEROID FIELDS", 36, 150);
  // Mission panel: lane job + cleanup progress + clock.
  x.fillStyle = "rgba(3,16,36,.78)"; x.fillRect(884, 24, 372, 140);
  x.strokeStyle = "#00d5ff"; x.lineWidth = 3; x.strokeRect(884, 24, 372, 140);
  glowText(x, `LANE 0${f.lane + 1}  ${lane.task}`, 1070, 64, lane.task.length > 14 ? 25 : 30, "#7df9ff");
  glowText(x, `CLEARED ${game.cleared}/${game.mission.debris}`, 1070, 112, 44, "#ffd166");
  x.fillStyle = "#dff6ff"; x.font = "800 20px Arial"; x.textAlign = "center";
  x.fillText(`ZAP ROCKS · TRACTOR JUNK · ${Math.max(0, Math.ceil(game.timeLeft))}s`, 1070, 148);
  // Bottom giant HUD strip: the three hard readings, always live.
  x.fillStyle = "rgba(2,10,26,.86)"; x.fillRect(0, 606, 1280, 114);
  x.strokeStyle = "#00d5ff"; x.lineWidth = 3;
  x.beginPath(); x.moveTo(0, 606); x.lineTo(1280, 606); x.stroke();
  glowText(x, `ALT ${Math.round(f.alt)}m`, 225, 682, 56, "#ffffff");
  glowText(x, `SPD ${Math.round(f.spd)}kt`, 640, 682, 56, "#7df9ff");
  glowText(x, `HDG ${String(Math.round(f.hdg)).padStart(3, "0")}°`, 1055, 682, 56, "#ffffff");
  // Enlarged side gauges, needles move with the flight.
  gauge(x, 108, 505, 84, "FUEL", Math.round(f.fuel) + "%", Math.max(0, f.fuel) / 100, "#00ff9d");
  gauge(x, 1172, 505, 84, "HULL", Math.round(f.hull) + "%", Math.max(0, f.hull) / 100, "#ffb020");
  gauge(x, 92, 350, 62, "THR", Math.round(f.spd / 8) + "%", f.spd / 820, "#00d5ff");
  gauge(x, 1188, 350, 62, "SCAN", "LOCK", .82, "#ff7ad9");
  if (game.message)
    glowText(x, game.message, 400, 320, 30, "#ffd166");
  if (f.fuel < 18 && game.screen === "fly")
    glowText(x, "LOW FUEL — THROTTLE CAPPED", 640, 180, 28, "#ff5533");
}

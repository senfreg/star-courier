// Cockpit HUD: ALT / SPD / HDG always on screen in thumbnail-readable type,
// a lit instrument frame around the view (needles move with the flight),
// fuel/hull decision bars, lane task, and the bottom console strip.
import { LANES, TOTALS, WORLD } from "./config.js";
import { altitudeOf } from "./flight-model.js";

const W = WORLD.width, H = WORLD.height;
const FONT = "system-ui, sans-serif";

// Instrument frame: canopy struts + side gauges with live needles, so the
// cockpit reads "lit" in every screenshot, not as a static sticker.
export function drawCockpitFrame(ctx, f, t) {
  ctx.save();
  ctx.strokeStyle = "rgba(10,34,54,.85)"; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(-6, H - 90); ctx.lineTo(120, 300); ctx.lineTo(210, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W + 6, H - 90); ctx.lineTo(W - 120, 300); ctx.lineTo(W - 210, -6); ctx.stroke();
  ctx.strokeStyle = "rgba(92,225,255,.55)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(14, H - 96); ctx.lineTo(132, 302); ctx.lineTo(220, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W - 14, H - 96); ctx.lineTo(W - 132, 302); ctx.lineTo(W - 220, 0); ctx.stroke();
  // Side gauges: throttle left, vertical speed right — needles are live.
  const gauges = [
    [88, 430, "THR", f.throttle, "#ff8c3b"],
    [W - 88, 430, "V/S", 0.5 + f.pitchVis * 1.1, "#5ce1ff"],
  ];
  for (const [cx, cy, label, frac, col] of gauges) {
    ctx.fillStyle = "rgba(6,18,38,.85)";
    ctx.beginPath(); ctx.arc(cx, cy, 44, 0, 6.29); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(cx, cy, 44, 2.35, 2.35 + Math.max(0, Math.min(1, frac)) * 4.2); ctx.stroke();
    ctx.shadowBlur = 0;
    for (let i = 0; i <= 4; i++) {
      const a = 2.35 + i * 1.05;
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
      ctx.lineTo(cx + Math.cos(a) * 41, cy + Math.sin(a) * 41); ctx.stroke();
    }
    const a = 2.35 + Math.max(0, Math.min(1, frac)) * 4.2;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = `800 16px ${FONT}`; ctx.textAlign = "center";
    ctx.fillText(label, cx, cy + 62);
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(6,18,38,.72)";
  ctx.strokeStyle = "rgba(92,225,255,.65)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
}

function bar(ctx, x, y, w, frac, col, label) {
  ctx.fillStyle = "rgba(255,255,255,.16)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 16, 8); ctx.fill();
  ctx.fillStyle = frac < 0.25 ? "#ff5c7a" : col;
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(10, w * Math.max(0, Math.min(1, frac))), 16, 8); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff"; ctx.font = `800 17px ${FONT}`; ctx.textAlign = "left";
  ctx.fillText(label, x, y - 7);
}

export function drawHud(ctx, f, game) {
  // ALT left, SPD right, heading tape centre — the three flight numbers.
  panel(ctx, 24, 20, 232, 104);
  ctx.fillStyle = "#5ce1ff"; ctx.font = `800 24px ${FONT}`; ctx.textAlign = "left";
  ctx.fillText("ALT", 44, 56);
  ctx.fillStyle = "#ffffff"; ctx.font = `900 54px ${FONT}`;
  ctx.fillText(`${altitudeOf(f)}`, 44, 112);
  ctx.font = `700 20px ${FONT}`; ctx.fillStyle = "#9fd8ff";
  ctx.fillText("m", 196, 112);

  panel(ctx, W - 256, 20, 232, 104);
  ctx.fillStyle = "#ffd75c"; ctx.font = `800 24px ${FONT}`; ctx.textAlign = "left";
  ctx.fillText("SPD", W - 236, 56);
  ctx.fillStyle = "#ffffff"; ctx.font = `900 54px ${FONT}`;
  ctx.fillText(`${Math.round(f.speed * 1.94)}`, W - 236, 112);
  ctx.font = `700 20px ${FONT}`; ctx.fillStyle = "#ffe9b0";
  ctx.fillText("kt", W - 88, 112);

  panel(ctx, W / 2 - 190, 20, 380, 104);
  ctx.fillStyle = "#7dff9a"; ctx.font = `800 24px ${FONT}`; ctx.textAlign = "center";
  ctx.fillText(`HDG ${String(Math.round(f.heading)).padStart(3, "0")}°`, W / 2, 56);
  for (let d = -60; d <= 60; d += 15) {
    const x = W / 2 + d * 2.6 - ((f.heading % 15) * 2.6);
    const label = ((Math.round(f.heading / 15) * 15 + d) % 360 + 360) % 360;
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 72); ctx.lineTo(x, d % 45 === 0 ? 92 : 84); ctx.stroke();
    if (d % 45 === 0) {
      ctx.fillStyle = "#ffffff"; ctx.font = `800 19px ${FONT}`;
      ctx.fillText(label === 0 ? "N" : label === 90 ? "E" : label === 180 ? "S" : label === 270 ? "W" : `${label}`, x, 114);
    }
  }
  ctx.fillStyle = "#ffd75c";
  ctx.beginPath(); ctx.moveTo(W / 2 - 9, 64); ctx.lineTo(W / 2 + 9, 64); ctx.lineTo(W / 2, 78); ctx.closePath(); ctx.fill();

  // Lane banner + that lane's distinct job, under the heading tape.
  ctx.fillStyle = LANES[f.lane].tint; ctx.font = `900 30px ${FONT}`; ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = 8;
  ctx.fillText(`${LANES[f.lane].name} — ${LANES[f.lane].task}`, W / 2, 162);
  ctx.shadowBlur = 0;

  // Fuel / hull decision bars.
  panel(ctx, 24, 150, 232, 118);
  bar(ctx, 44, 196, 192, f.fuel / 100, "#7dff9a", `FUEL ${Math.max(0, Math.round(f.fuel))}%`);
  bar(ctx, 44, 248, 192, f.hull / 100, "#5ce1ff", `HULL ${Math.max(0, Math.round(f.hull))}%`);

  // Mission card right.
  panel(ctx, W - 256, 150, 232, 118);
  ctx.textAlign = "left"; ctx.fillStyle = "#ffd75c"; ctx.font = `900 25px ${FONT}`;
  ctx.fillText(game.mission.name, W - 236, 188);
  ctx.fillStyle = "#ffffff"; ctx.font = `800 30px ${FONT}`;
  ctx.fillText(`PARCELS ${game.delivered}/${game.mission.parcels}`, W - 236, 228);
  ctx.fillStyle = game.timeLeft < 15 ? "#ff5c7a" : "#9fd8ff"; ctx.font = `800 21px ${FONT}`;
  ctx.fillText(`TIME ${Math.max(0, Math.ceil(game.timeLeft))}s · ${game.score} PTS`, W - 236, 260);

  drawConsole(ctx, f, game);
}

export function drawConsole(ctx, f, game) {
  // Bottom instrument console: giant title, real content numbers, lit dials.
  const y = H - 96;
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, "#10263f"); g.addColorStop(1, "#060f22");
  ctx.fillStyle = g; ctx.fillRect(0, y, W, 96);
  ctx.fillStyle = "#ff8c3b"; ctx.fillRect(0, y, W, 5);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff"; ctx.font = `900 46px ${FONT}`;
  ctx.fillText("STAR COURIER", 30, y + 52);
  ctx.fillStyle = "#ffd75c"; ctx.font = `800 25px ${FONT}`;
  ctx.fillText(`${TOTALS.lanes} SKY LANES · ${TOTALS.parcels} PARCELS · ${TOTALS.rings} RINGS · ${TOTALS.missions} MISSIONS`, 30, y + 86);
  // Throttle lever and dials, lit like flown instruments.
  const dials = [
    ["THR", f ? f.throttle : 0.55, "#ff8c3b"],
    ["FUEL", f ? f.fuel / 100 : 1, "#7dff9a"],
    ["HULL", f ? f.hull / 100 : 1, "#5ce1ff"],
  ];
  dials.forEach(([label, frac, col], i) => {
    const cx = W - 330 + i * 112, cy = y + 42;
    ctx.fillStyle = "#0d2136"; ctx.beginPath(); ctx.arc(cx, cy, 36, 0, 6.29); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(cx, cy, 36, 2.35, 2.35 + Math.max(0, Math.min(1, frac)) * 4.2); ctx.stroke();
    ctx.shadowBlur = 0;
    const a = 2.35 + Math.max(0, Math.min(1, frac)) * 4.2;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 27, cy + Math.sin(a) * 27); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = `800 16px ${FONT}`; ctx.textAlign = "center";
    ctx.fillText(label, cx, cy + 50);
  });
  if (game && game.message) {
    ctx.fillStyle = "#ffffff"; ctx.font = `900 34px ${FONT}`; ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,0,0,.85)"; ctx.shadowBlur = 10;
    ctx.fillText(game.message, W / 2, y - 26);
    ctx.shadowBlur = 0;
  }
}

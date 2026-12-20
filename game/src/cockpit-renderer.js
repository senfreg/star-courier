// Cockpit renderer: the pilot's own seat. Canopy pillars, a lit
// dashboard with live MFDs, stick and throttle, ship nose peeking
// into frame, and a tractor reticle — criterion 1 from inside.
import { poly, glowText } from "./space-renderer.js";

function mfd(x, cx, cy, w, h, title, draw) {
  x.fillStyle = "rgba(2,14,30,.94)";
  x.fillRect(cx - w / 2, cy - h / 2, w, h);
  x.strokeStyle = "#00d5ff"; x.lineWidth = 3;
  x.shadowColor = "#00d5ff"; x.shadowBlur = 10;
  x.strokeRect(cx - w / 2, cy - h / 2, w, h);
  x.shadowBlur = 0;
  x.fillStyle = "#7df9ff"; x.font = "900 17px Arial"; x.textAlign = "center";
  x.fillText(title, cx, cy - h / 2 + 24);
  draw(cx, cy + 12, w, h);
}
function bar(x, cx, cy, w, frac, color, label) {
  x.fillStyle = "rgba(120,180,220,.25)"; x.fillRect(cx - w / 2, cy, w, 16);
  x.fillStyle = color; x.shadowColor = color; x.shadowBlur = 8;
  x.fillRect(cx - w / 2, cy, w * Math.max(0, Math.min(1, frac)), 16);
  x.shadowBlur = 0; x.fillStyle = "#dff6ff";
  x.font = "800 15px Arial"; x.textAlign = "left";
  x.fillText(label, cx - w / 2, cy - 6);
}

export function drawCockpit(x, game) {
  const f = game.flight, t = game.t;
  x.save();
  // Whole cockpit leans a touch against the bank: seated, not floating.
  x.translate(640, 720); x.rotate(-f.bank * .35); x.translate(-640, -720);

  // Ship nose + collector arms peeking into the lower frame.
  poly(x, [[588, 606], [640, 522], [692, 606]], "#26365f", "#67e8ff", 3);
  poly(x, [[620, 606], [640, 548], [660, 606]], "#ff7a1a", null);
  x.strokeStyle = "#ffb020"; x.lineWidth = 12;
  x.beginPath();
  x.moveTo(300, 606); x.lineTo(492, 538);
  x.moveTo(980, 606); x.lineTo(788, 538);
  x.stroke();
  for (const px of [500, 780]) {
    x.fillStyle = "#2a3552";
    x.beginPath(); x.ellipse(px, 532, 34, 22, px < 640 ? -.4 : .4, 0, 7); x.fill();
    x.strokeStyle = "#ffd166"; x.lineWidth = 3; x.stroke();
    x.fillStyle = "#7df9ff"; x.shadowColor = "#7df9ff"; x.shadowBlur = 14;
    x.beginPath(); x.arc(px, 532, 9, 0, 7); x.fill(); x.shadowBlur = 0;
  }

  // Dashboard mass across the bottom, above the giant HUD strip.
  const dg = x.createLinearGradient(0, 440, 0, 606);
  dg.addColorStop(0, "#16294d"); dg.addColorStop(1, "#060f22");
  poly(x, [[0, 606], [0, 520], [260, 462], [1020, 462], [1280, 520], [1280, 606]], dg, "#67e8ff", 3);
  x.strokeStyle = "rgba(103,232,255,.35)"; x.lineWidth = 2;
  x.beginPath(); x.moveTo(260, 462); x.lineTo(1020, 462); x.stroke();

  // Three lit MFDs: radar sweep, lane schematic, ship systems.
  mfd(x, 400, 540, 210, 118, "SCAN", (cx, cy) => {
    x.strokeStyle = "#00ff9d"; x.lineWidth = 2;
    for (const r of [16, 30, 44]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); }
    const a = t * 2.4;
    x.beginPath(); x.moveTo(cx, cy);
    x.lineTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44); x.stroke();
    x.fillStyle = "#ffd166";
    for (const [dx, dy] of [[-26, -14], [18, 22], [30, -26]]) {
      x.beginPath(); x.arc(cx + dx, cy + dy, 5, 0, 7); x.fill();
    }
  });
  mfd(x, 640, 540, 210, 118, "LANE", (cx, cy) => {
    x.strokeStyle = "#00d5ff"; x.lineWidth = 3;
    for (const off of [-52, 0, 52]) {
      x.beginPath(); x.moveTo(cx + off * .3, cy - 34);
      x.lineTo(cx + off, cy + 36); x.stroke();
    }
    x.fillStyle = "#ffb020";
    x.beginPath();
    x.moveTo(cx, cy + 8); x.lineTo(cx - 13, cy + 34); x.lineTo(cx + 13, cy + 34);
    x.closePath(); x.fill();
  });
  mfd(x, 880, 540, 210, 118, "SYSTEMS", (cx, cy) => {
    bar(x, cx, cy - 28, 160, f.fuel / 100, "#00ff9d", `FUEL ${Math.round(f.fuel)}%`);
    bar(x, cx, cy + 8, 160, f.hull / 100, f.hull < 35 ? "#ff5533" : "#ffb020",
      `HULL ${Math.round(f.hull)}%`);
  });

  // Warning / status lamps row on the coaming.
  const lamps = f.hull < 35
    ? ["#ff5533", "#ff5533", "#ffd166", "#ff5533"]
    : ["#00ff9d", "#ffd166", "#00d5ff", "#00ff9d"];
  lamps.forEach((c, i) => {
    x.fillStyle = c; x.shadowColor = c; x.shadowBlur = 14;
    x.beginPath(); x.arc(560 + i * 54, 478, 10, 0, 7); x.fill();
  });
  x.shadowBlur = 0;

  // Stick (centre, tilts with bank) and throttle quadrant (right).
  x.save(); x.translate(640, 606); x.rotate(f.bank * .8);
  x.strokeStyle = "#0b1733"; x.lineWidth = 20;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -30); x.stroke();
  x.fillStyle = "#1b2c55";
  x.beginPath(); x.ellipse(0, -38, 24, 17, 0, 0, 7); x.fill();
  x.strokeStyle = "#67e8ff"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "#ff5533"; x.shadowColor = "#ff5533"; x.shadowBlur = 12;
  x.beginPath(); x.arc(0, -43, 7, 0, 7); x.fill(); x.shadowBlur = 0;
  x.restore();
  const thr = Math.max(0, Math.min(1, (f.spd - 380) / 440));
  x.fillStyle = "#0b1733"; x.fillRect(1012, 500, 26, 96);
  x.strokeStyle = "#67e8ff"; x.lineWidth = 2; x.strokeRect(1012, 500, 26, 96);
  x.fillStyle = "#ffb020"; x.shadowColor = "#ffb020"; x.shadowBlur = 10;
  x.fillRect(1002, 588 - thr * 84, 46, 18); x.shadowBlur = 0;
  x.fillStyle = "#dff6ff"; x.font = "900 16px Arial"; x.textAlign = "center";
  x.fillText("THR", 1025, 490);

  // Canopy pillars + top arch framing the lane ahead.
  poly(x, [[0, 0], [120, 0], [250, 462], [0, 520]], "#0a1830", "#67e8ff", 3);
  poly(x, [[1280, 0], [1160, 0], [1030, 462], [1280, 520]], "#0a1830", "#67e8ff", 3);
  poly(x, [[120, 0], [1160, 0], [1100, 54], [180, 54]], "#0a1830", "#67e8ff", 3);
  x.fillStyle = "#7df9ff";
  for (const [px, py] of [[70, 120], [118, 300], [1210, 120], [1162, 300]]) {
    x.shadowColor = "#7df9ff"; x.shadowBlur = 12;
    x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill();
  }
  x.shadowBlur = 0;
  glowText(x, "COCKPIT VIEW · C CHASE", 640, 38, 24, "#7df9ff");
  x.restore();

  // Tractor reticle dead ahead: what the pilot is aiming at.
  x.save(); x.strokeStyle = "#00ff9d"; x.lineWidth = 4;
  x.shadowColor = "#00ff9d"; x.shadowBlur = 12;
  x.beginPath(); x.arc(640, 322, 46, 0, 7); x.stroke();
  x.beginPath();
  x.moveTo(640, 252); x.lineTo(640, 292); x.moveTo(640, 352); x.lineTo(640, 392);
  x.moveTo(570, 322); x.lineTo(610, 322); x.moveTo(670, 322); x.lineTo(710, 322);
  x.stroke(); x.shadowBlur = 0;
  x.fillStyle = "#00ff9d";
  x.beginPath(); x.arc(640, 322, 5, 0, 7); x.fill();
  x.restore();
}

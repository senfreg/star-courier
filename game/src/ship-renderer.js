// Ship renderer: original KESTREL-9 sweeper ship from behind-above.
// Built structure — wing panels, seams, intakes, collector pods, lit
// rear instruments — so it reads as a flown machine, not a colour block.
import { poly } from "./space-renderer.js";

export function drawShip(x, game) {
  const f = game.flight, t = game.t;
  x.save(); x.translate(f.x, f.y); x.rotate(f.bank); x.scale(1.28, 1.28);
  // Engine glow grows with throttle: speed you can see.
  const fl = 54 + Math.sin(t * 18) * 10 + (f.spd - 560) * .12;
  const g = x.createRadialGradient(0, 72, 4, 0, 95, 95);
  g.addColorStop(0, "rgba(255,255,255,.95)");
  g.addColorStop(.25, "rgba(80,220,255,.9)");
  g.addColorStop(1, "rgba(0,80,255,0)");
  x.fillStyle = g;
  x.beginPath(); x.ellipse(0, 92, 58, fl + 38, 0, 0, 7); x.fill();
  // Swept wings with orange tips and lit panel lights.
  poly(x, [[-28,18],[-205,92],[-238,58],[-118,-8],[-42,-22]], "#1b2c55", "#67e8ff", 3);
  poly(x, [[28,18],[205,92],[238,58],[118,-8],[42,-22]], "#1b2c55", "#67e8ff", 3);
  poly(x, [[-118,28],[-205,88],[-150,90],[-70,48]], "#ff7a1a", null);
  poly(x, [[118,28],[205,88],[150,90],[70,48]], "#ff7a1a", null);
  x.fillStyle = "#7df9ff";
  for (const px of [-185, -145, 145, 185]) {
    x.shadowColor = "#7df9ff"; x.shadowBlur = 16;
    x.beginPath(); x.arc(px, 72, 7, 0, 7); x.fill();
  }
  x.shadowBlur = 0;
  // Fuselage, chase view: spine seam, glowing canopy, twin intakes.
  const fg = x.createLinearGradient(-70, 0, 70, 0);
  fg.addColorStop(0, "#26365f"); fg.addColorStop(.5, "#d9e6ff"); fg.addColorStop(1, "#26365f");
  poly(x, [[-58,72],[-72,-8],[-38,-78],[0,-118],[38,-78],[72,-8],[58,72],[24,88],[-24,88]], fg, "#a5f3ff", 3);
  const cg = x.createRadialGradient(0, -62, 4, 0, -48, 58);
  cg.addColorStop(0, "#e0fbff"); cg.addColorStop(.45, "#22b8ff"); cg.addColorStop(1, "#073763");
  x.fillStyle = cg;
  x.beginPath(); x.ellipse(0, -48, 36, 54, 0, 0, 7); x.fill();
  x.strokeStyle = "#bffcff"; x.lineWidth = 3; x.stroke();
  x.strokeStyle = "rgba(10,25,55,.7)"; x.lineWidth = 3;
  x.beginPath(); x.moveTo(0, -108); x.lineTo(0, 78); x.stroke();
  for (const px of [-46, 46]) {
    x.fillStyle = "#0b1733";
    x.beginPath(); x.ellipse(px, 34, 20, 34, 0, 0, 7); x.fill();
    x.strokeStyle = "#67e8ff"; x.stroke();
  }
  // Sweeper arms + collector pods: the cleanup job is on the airframe.
  x.strokeStyle = "#ffb020"; x.lineWidth = 10;
  x.beginPath();
  x.moveTo(-58, 52); x.lineTo(-132, 18);
  x.moveTo(58, 52); x.lineTo(132, 18);
  x.stroke();
  for (const px of [-142, 142]) {
    x.fillStyle = "#2a3552";
    x.beginPath(); x.ellipse(px, 12, 30, 20, px < 0 ? -.4 : .4, 0, 7); x.fill();
    x.strokeStyle = "#ffd166"; x.lineWidth = 3; x.stroke();
    x.fillStyle = "#7df9ff";
    x.beginPath(); x.arc(px, 12, 8, 0, 7); x.fill();
  }
  // Rear instrument panel, lit; hull damage turns its lamps red.
  x.fillStyle = "#071426"; x.fillRect(-56, 52, 112, 34);
  x.strokeStyle = "#67e8ff"; x.lineWidth = 3; x.strokeRect(-56, 52, 112, 34);
  const lamps = f.hull < 35
    ? ["#ff5533", "#ff5533", "#ff5533", "#ffd166"]
    : ["#00ff9d", "#ffd166", "#ff5533", "#00d5ff"];
  lamps.forEach((c, i) => {
    x.fillStyle = c; x.shadowColor = c; x.shadowBlur = 12;
    x.beginPath(); x.arc(-36 + i * 24, 69, 8, 0, 7); x.fill();
  });
  x.restore();
}

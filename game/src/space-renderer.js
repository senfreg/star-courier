// Space renderer: planet with ring, nebula, star streaks radiating from
// the vanishing point, lane gates and the big cleanup ring ahead.
// Recognisable terrain for a starlane: planet, station ring, asteroid field.
import { project } from "./world.js";

export function poly(x, p, fill, stroke, lw = 2) {
  x.beginPath();
  p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]));
  x.closePath();
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
export function glowText(x, txt, px, py, size, color, align = "center") {
  x.save();
  x.font = `900 ${size}px Arial Black,Arial`;
  x.textAlign = align; x.shadowColor = color; x.shadowBlur = 18;
  x.fillStyle = color; x.fillText(txt, px, py);
  x.restore();
}
export function drawBackdrop(x, game) {
  const bg = x.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, "#030716"); bg.addColorStop(.55, "#071735"); bg.addColorStop(1, "#160b33");
  x.fillStyle = bg; x.fillRect(0, 0, 1280, 720);
  for (const n of [[240,150,"rgba(0,180,255,.20)"],[620,90,"rgba(160,80,255,.16)"],[420,520,"rgba(255,110,40,.10)"]]) {
    const g = x.createRadialGradient(n[0], n[1], 10, n[0], n[1], 330);
    g.addColorStop(0, n[2]); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, 1280, 720);
  }
  // Star streaks stream far -> near along the lane.
  for (const st of [...game.field.stars].sort((a, b) => b.z - a.z)) {
    const q = project(st), q2 = project({ ...st, z: st.z + 90 });
    x.strokeStyle = st.c; x.globalAlpha = Math.min(1, q.f * 1.6);
    x.lineWidth = Math.max(.6, q.f * 2.4);
    x.beginPath(); x.moveTo(q2.x, q2.y); x.lineTo(q.x, q.y); x.stroke();
  }
  x.globalAlpha = 1;
  drawPlanet(x);
}
function drawPlanet(x) {
  const g = x.createRadialGradient(1010, 120, 30, 1080, 180, 340);
  g.addColorStop(0, "#9be7ff"); g.addColorStop(.35, "#2f7fd0");
  g.addColorStop(.72, "#173a7d"); g.addColorStop(1, "rgba(10,20,60,0)");
  x.fillStyle = g; x.beginPath(); x.arc(1085, 165, 255, 0, 7); x.fill();
  x.save(); x.beginPath(); x.arc(1085, 165, 238, 0, 7); x.clip();
  x.strokeStyle = "rgba(190,240,255,.35)";
  for (let i = 0; i < 9; i++) {
    x.lineWidth = 8 + i * 3;
    x.beginPath(); x.ellipse(1085, 70 + i * 34, 270, 42, -.18, 0, 7); x.stroke();
  }
  x.fillStyle = "rgba(80,255,190,.28)";
  for (const e of [[960,110,90,34],[1110,220,120,42],[1010,300,80,28]]) {
    x.beginPath(); x.ellipse(e[0], e[1], e[2], e[3], -.4, 0, 7); x.fill();
  }
  x.restore();
  x.save(); x.translate(1085, 190); x.rotate(-.22);
  x.strokeStyle = "rgba(140,220,255,.55)"; x.lineWidth = 10;
  x.beginPath(); x.ellipse(0, 0, 355, 72, 0, 0, 7); x.stroke();
  x.strokeStyle = "rgba(255,190,90,.5)"; x.lineWidth = 4;
  x.beginPath(); x.ellipse(0, 0, 390, 84, 0, 0, 7); x.stroke();
  x.restore();
}
export function drawLane(x, game) {
  // Lane boundary lines converge on the vanishing point.
  x.strokeStyle = "rgba(103,232,255,.55)"; x.lineWidth = 2; x.setLineDash([14, 16]);
  x.beginPath();
  for (const c of [[-430,300],[430,300],[-430,-230],[430,-230]]) {
    const a = project({ dx: c[0], dy: c[1], z: 55 });
    const b = project({ dx: c[0], dy: c[1], z: 1150 });
    x.moveTo(a.x, a.y); x.lineTo(b.x, b.y);
  }
  x.stroke(); x.setLineDash([]);
  // Gate frames stream toward camera: the depth cue.
  for (let i = 0; i < 4; i++) {
    const z = 260 + ((i * 280 + game.gatePhase) % 1120), f = 320 / (z + 90);
    x.strokeStyle = `rgba(0,255,157,${Math.min(.4, f * .55)})`;
    x.lineWidth = Math.max(1, 5 * f);
    x.beginPath(); x.ellipse(640, 252, 430 * f, 265 * f, 0, 0, 7); x.stroke();
  }
  // Cleanup target ring: big, bright, midground ahead — cover-readable.
  x.save(); x.translate(640, 238);
  x.shadowColor = "#00ff9d"; x.shadowBlur = 30;
  x.strokeStyle = "#00ff9d"; x.lineWidth = 10;
  x.beginPath(); x.ellipse(0, 0, 150, 112, 0, 0, 7); x.stroke();
  x.strokeStyle = "rgba(255,209,102,.9)"; x.lineWidth = 4; x.setLineDash([18, 12]);
  x.beginPath(); x.ellipse(0, 0, 178, 132, 0, 0, 7); x.stroke();
  x.restore();
  glowText(x, "CLEAR THE LANE", 640, 105, 30, "#00ff9d");
}
export function drawRock(x, r) {
  const q = project(r);
  x.save(); x.translate(q.x, q.y); x.rotate(r.rot); x.scale(q.f, q.f);
  const pts = r.pts.map((m, i) => {
    const a = i / r.pts.length * 6.283;
    return [Math.cos(a) * r.r * m, Math.sin(a) * r.r * m * .82];
  });
  const g = x.createLinearGradient(-r.r, -r.r, r.r, r.r);
  g.addColorStop(0, "#a8a29a"); g.addColorStop(.5, "#5d5a63"); g.addColorStop(1, "#24232e");
  poly(x, pts, g, "rgba(200,220,255,.45)", 2);
  x.strokeStyle = "rgba(20,18,28,.65)"; x.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    x.beginPath();
    x.arc((i - 1.5) * r.r * .28, (i % 2 ? -.25 : .25) * r.r, r.r * .16, 0, 7);
    x.stroke();
  }
  x.fillStyle = "rgba(255,170,70,.8)";
  x.beginPath(); x.arc(r.r * .35, -r.r * .3, Math.max(2, r.r * .06), 0, 7); x.fill();
  x.restore();
}
export function drawDebris(x, d) {
  const q = project(d);
  x.save(); x.translate(q.x, q.y); x.rotate(d.rot);
  x.scale(Math.max(.22, q.f), Math.max(.22, q.f));
  x.shadowColor = "#ffb020"; x.shadowBlur = 12;
  if (d.k === 0) { // dead satellite with solar wings
    x.fillStyle = "#c7d2e8"; x.fillRect(-26, -7, 52, 14);
    x.fillStyle = "#2b6cff"; x.fillRect(-52, -16, 24, 32); x.fillRect(28, -16, 24, 32);
    x.strokeStyle = "#9fdcff"; x.strokeRect(-52, -16, 24, 32); x.strokeRect(28, -16, 24, 32);
  } else if (d.k === 1) { // torn hull plate
    poly(x, [[-28,16],[0,-24],[30,14],[8,24],[-16,22]], "#8d99b5", "#ffd166", 3);
    x.fillStyle = "#ff5533"; x.fillRect(-4, -8, 9, 18);
  } else { // spent docking ring
    x.strokeStyle = "#d7e6ff"; x.lineWidth = 7;
    x.beginPath(); x.arc(0, 0, 24, 0, 7); x.stroke();
    x.fillStyle = "#ffb020"; x.fillRect(-6, -30, 12, 16);
  }
  x.restore();
  // Scanner target bracket: junk reads as the job at thumbnail size.
  x.strokeStyle = "rgba(255,209,102,.95)"; x.lineWidth = 3;
  const s = Math.max(16, 44 * q.f);
  for (const c of [[-s,-s,1,1],[s,-s,-1,1],[-s,s,1,-1],[s,s,-1,-1]]) {
    x.beginPath();
    x.moveTo(q.x + c[0] + c[2] * 16, q.y + c[1]);
    x.lineTo(q.x + c[0], q.y + c[1]);
    x.lineTo(q.x + c[0], q.y + c[1] + c[3] * 16);
    x.stroke();
  }
}
export function drawField(x, game) {
  // Far first, near last: near rocks occlude far ones, depth holds.
  for (const r of [...game.field.rocks].sort((a, b) => b.z - a.z)) drawRock(x, r);
  for (const d of game.field.debris.filter((d) => !d.hit).sort((a, b) => b.z - a.z)) drawDebris(x, d);
}
export function drawBeam(x, game) {
  if (game.beam <= 0 || !game.beamTarget) return;
  const q = project(game.beamTarget), f = game.flight;
  x.save();
  x.strokeStyle = "rgba(125,249,255,.9)"; x.lineWidth = 5;
  x.shadowColor = "#00d5ff"; x.shadowBlur = 22;
  x.beginPath();
  x.moveTo(f.x - 132, f.y + 12); x.lineTo(q.x, q.y);
  x.moveTo(f.x + 132, f.y + 12); x.lineTo(q.x, q.y);
  x.stroke(); x.restore();
}

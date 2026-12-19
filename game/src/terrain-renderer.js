// Terrain and sky: three recognisable lanes in one style — asteroid belt
// above, the great station ring across the middle, a lit planet below.
import { LANES, WORLD } from "./config.js";

const W = WORLD.width, H = WORLD.height;

export function project(f, obj) {
  const dz = obj.at - f.distance;
  if (dz < -120 || dz > 5200) return null;
  const s = 950 / (dz + 260);
  const laneLift = (f.lane - obj.lane) * 150 * Math.min(1, s);
  return {
    x: W / 2 + (obj.x - f.x * 0.72) * 540 * s,
    y: WORLD.horizon + 40 - obj.y * 190 * s + laneLift - f.y * 60 * s,
    s, dz,
  };
}

export function drawSky(ctx, f, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#05081f"); g.addColorStop(0.45, "#12245e");
  g.addColorStop(0.72, "#2b4a8f"); g.addColorStop(1, "#0a2e4a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Stars with parallax drift from heading.
  for (let i = 0; i < 170; i++) {
    const sx = ((i * 173.3 - f.heading * 3.2) % W + W) % W;
    const sy = (i * 97.7) % 430;
    ctx.globalAlpha = 0.35 + ((i * 37) % 10) / 16;
    ctx.fillStyle = i % 9 === 0 ? "#ffe9b0" : "#cfe6ff";
    ctx.fillRect(sx, sy, i % 11 === 0 ? 3 : 2, i % 11 === 0 ? 3 : 2);
  }
  ctx.globalAlpha = 1;
  // Distant moon.
  const mx = 1090 - f.heading * 0.6, my = 105;
  const mg = ctx.createRadialGradient(mx - 14, my - 14, 6, mx, my, 52);
  mg.addColorStop(0, "#ffffff"); mg.addColorStop(0.7, "#b9cdea"); mg.addColorStop(1, "#7d97c4");
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 48, 0, 6.29); ctx.fill();
  ctx.fillStyle = "rgba(90,115,160,.35)";
  for (const [cx, cy, cr] of [[-16, 8, 10], [14, -12, 7], [20, 18, 5]]) { ctx.beginPath(); ctx.arc(mx + cx, my + cy, cr, 0, 6.29); ctx.fill(); }
}

export function drawStationRing(ctx, f, t) {
  // The great ring station arcs across the whole sky: the mid lane landmark.
  ctx.save();
  ctx.translate(W / 2 - f.x * 40, 760);
  ctx.rotate(-0.06 - f.bank * 0.03);
  for (const [r, wdt, col] of [[700, 46, "#31456e"], [700, 30, "#4a669c"], [672, 6, "#5ce1ff"], [728, 6, "#ffb35c"]]) {
    ctx.strokeStyle = col; ctx.lineWidth = wdt;
    ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }
  for (let i = 0; i < 26; i++) {
    const a = Math.PI * (1.1 + i * 0.032);
    const x = Math.cos(a) * 700, y = Math.sin(a) * 700;
    ctx.fillStyle = i % 3 === 0 ? "#ffe9b0" : "#9fd8ff";
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 2 + i);
    ctx.fillRect(x - 4, y - 3, 8, 6);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawPlanet(ctx, f, t) {
  // Curved planet limb filling the bottom of frame, city lights below.
  const cx = W / 2 - f.x * 60, cy = 1420, r = 1080;
  const g = ctx.createRadialGradient(cx, cy - r, 80, cx, cy, r);
  g.addColorStop(0, "#3fae8a"); g.addColorStop(0.35, "#1f7d7a");
  g.addColorStop(0.7, "#14507a"); g.addColorStop(1, "#0a2c52");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "rgba(125,255,200,.85)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, r - 2, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
  ctx.strokeStyle = "rgba(92,225,255,.35)"; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.arc(cx, cy, r + 8, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
  // Continents and city-light clusters scrolling with distance.
  for (let i = 0; i < 60; i++) {
    const px = ((i * 211.7 - f.distance * 0.05) % (W + 200) + W + 200) % (W + 200) - 100;
    const py = 492 + ((i * 53.3) % 128);
    ctx.fillStyle = i % 4 === 0 ? "rgba(255,233,176,.9)" : "rgba(160,255,220,.55)";
    ctx.fillRect(px, py, i % 5 === 0 ? 5 : 3, 2);
  }
  // Cloud bands.
  ctx.fillStyle = "rgba(255,255,255,.16)";
  for (let i = 0; i < 7; i++) {
    const px = ((i * 340 - f.distance * 0.12 - t * 6) % (W + 420) + W + 420) % (W + 420) - 210;
    ctx.beginPath(); ctx.ellipse(px, 478 + i * 22, 150, 13, 0, 0, 6.29); ctx.fill();
  }
}

export function drawLaneGuides(ctx, f) {
  // Perspective guide rails for the active lane, tinted per lane.
  const tint = LANES[f.lane].tint;
  const vx = W / 2 - f.x * 90, vy = WORLD.horizon + 30 - f.y * 40;
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.strokeStyle = tint; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.moveTo(vx + side * 46, vy); ctx.lineTo(W / 2 + side * 560 - f.x * 160, H - 70); ctx.stroke();
    ctx.globalAlpha = 0.28; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(vx + side * 46, vy); ctx.lineTo(W / 2 + side * 560 - f.x * 160, H - 70); ctx.stroke();
    ctx.lineWidth = 3; ctx.globalAlpha = 1;
  }
  // Cross ticks rushing past sell the speed.
  for (let i = 0; i < 9; i++) {
    const p = ((i / 9) + (f.distance % 160) / 160 / 9) % 1;
    const y = vy + Math.pow(p, 2.1) * (H - 80 - vy);
    const half = 46 + Math.pow(p, 2.1) * 514;
    ctx.strokeStyle = tint; ctx.globalAlpha = 0.16 + p * 0.4; ctx.lineWidth = 2 + p * 3;
    ctx.beginPath(); ctx.moveTo(W / 2 - half - f.x * 90 * p, y); ctx.lineTo(W / 2 + half - f.x * 90 * p, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawRing(ctx, f, ring, isNext, t, labelled = true) {
  const p = project(f, ring);
  if (!p || p.dz < -60) return;
  const r = 265 * p.s * ring.radius * 2.1;
  const col = ring.done ? "#7dff9a" : ring.missed ? "#5a6a8a" : ring.urgent ? "#ff5c7a" : "#ffd75c";
  ctx.save();
  if (isNext && !ring.done && !ring.missed) {
    // Big soft halo so the target ring reads in the cover thumbnail.
    const halo = ctx.createRadialGradient(p.x, p.y, r * 0.55, p.x, p.y, r * 1.75);
    halo.addColorStop(0, "rgba(255,215,92,0)");
    halo.addColorStop(0.72, "rgba(255,215,92,.34)");
    halo.addColorStop(1, "rgba(255,215,92,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.75, 0, 6.29); ctx.fill();
    // Pulsing outer guide ring.
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = Math.max(2, 5 * p.s);
    ctx.setLineDash([18 * p.s, 14 * p.s]); ctx.lineDashOffset = -t * 60 * p.s;
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.22 + Math.sin(t * 3) * 5 * p.s, 0, 6.29); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.shadowColor = col; ctx.shadowBlur = isNext ? 44 : 14;
  ctx.strokeStyle = col; ctx.lineWidth = Math.max(4, 17 * p.s);
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.29); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = Math.max(1.5, 4 * p.s);
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.29); ctx.stroke();
  // Beacon studs around the ring.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.29 + t * (isNext ? 1.6 : 0.5);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, Math.max(2, 7 * p.s), 0, 6.29); ctx.fill();
  }
  if (isNext && labelled && p.dz > 0) {
    ctx.fillStyle = "#ffffff"; ctx.font = `800 ${Math.max(15, 30 * p.s)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    if (p.y - r - 16 * p.s > 178) ctx.fillText(ring.urgent ? "URGENT PARCEL" : "DELIVERY RING", p.x, p.y - r - 16 * p.s);
    ctx.font = `700 ${Math.max(13, 24 * p.s)}px system-ui, sans-serif`;
    ctx.fillStyle = col;
    ctx.fillText(`${Math.max(0, Math.round(p.dz))} m · ${LANES[ring.lane].name}`, p.x, p.y + r + 34 * p.s);
  }
  ctx.restore();
}

export function drawHazard(ctx, f, hz, t) {
  const p = project(f, hz);
  if (!p || p.dz < -40) return;
  const r = 34 * p.s * hz.size;
  if (r < 2) return;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(hz.spin + t * 0.25);
  ctx.fillStyle = hz.hit ? "#3a3f52" : "#6e5a4a";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.29, rr = r * (0.72 + ((i * 37) % 10) / 22);
    i === 0 ? ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,200,150,.5)";
  ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.3, r * 0.34, 0, 6.29); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.arc(r * 0.3, r * 0.25, r * 0.22, 0, 6.29); ctx.fill();
  ctx.restore();
}

export function drawDepot(ctx, f, depot, t) {
  const p = project(f, depot);
  if (!p || depot.taken || p.dz < -40) return;
  const s = p.s;
  ctx.save(); ctx.translate(p.x, p.y);
  ctx.shadowColor = "#7dff9a"; ctx.shadowBlur = 24;
  ctx.fillStyle = "#123d2e"; ctx.strokeStyle = "#7dff9a"; ctx.lineWidth = Math.max(2, 5 * s);
  const w = 120 * s, h = 64 * s;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12 * s); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#d8ffe6"; ctx.font = `800 ${Math.max(12, 30 * s)}px system-ui, sans-serif`;
  ctx.textAlign = "center"; ctx.fillText("FUEL", 0, 10 * s);
  ctx.restore();
}

// Recognisable terrain below the chase camera: a lit city grid with towers
// scrolling past (strongest in the low lane), so flight and motion read at
// a glance. Buildings pass on both sides with parallax by distance.
export function drawCityGround(ctx, f, t) {
  const depth = f.lane === 2 ? 1 : f.lane === 1 ? 0.55 : 0.28;
  const baseY = 468 + f.y * 26;
  ctx.save();
  ctx.globalAlpha = 0.35 + depth * 0.65;
  // Ground plane with perspective street grid rushing underneath.
  const g = ctx.createLinearGradient(0, baseY, 0, H);
  g.addColorStop(0, "#0d2c46"); g.addColorStop(1, "#06182e");
  ctx.fillStyle = g; ctx.fillRect(0, baseY, W, H - baseY);
  const vx = W / 2 - f.x * 110;
  ctx.strokeStyle = "rgba(92,225,255,.5)"; ctx.lineWidth = 2;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(vx + i * 42, baseY);
    ctx.lineTo(W / 2 + i * 190 - f.x * 180, H); ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const p = ((i / 7) + (f.distance % 220) / 220 / 7) % 1;
    const y = baseY + Math.pow(p, 2) * (H - baseY);
    ctx.globalAlpha = (0.2 + p * 0.7) * (0.35 + depth * 0.65);
    ctx.strokeStyle = "#ffd75c";
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.globalAlpha = 0.35 + depth * 0.65;
  // Towers with lit windows, scrolling with distance on both sides.
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const cycle = ((i * 613 - f.distance * 1.4) % 2400 + 2400) % 2400;
    const p = 1 - cycle / 2400;
    const bw = 26 + p * 120, bh = (60 + ((i * 71) % 130)) * (0.35 + p) * depth + 24;
    const bx = W / 2 + side * (300 + p * 430) - f.x * 120 * p - bw / 2;
    const by = H - 96 - bh * p - 10;
    ctx.fillStyle = i % 3 === 0 ? "#16324f" : "#10263f";
    ctx.fillRect(bx, by, bw, bh * p + 60);
    ctx.fillStyle = "#5ce1ff"; ctx.fillRect(bx, by, bw, 3);
    ctx.fillStyle = "rgba(255,233,176,.9)";
    const cols = Math.max(2, Math.floor(bw / 18)), rows = Math.max(2, Math.floor(bh * p / 22));
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      if ((c * 7 + r * 13 + i) % 3 !== 0) ctx.fillRect(bx + 7 + c * 18, by + 10 + r * 22, 7, 9);
    }
  }
  ctx.restore();
}

// Cloud layer streaming past the camera: sells altitude and speed.
export function drawClouds(ctx, f, t) {
  ctx.save();
  for (let i = 0; i < 12; i++) {
    const cycle = ((i * 887 - f.distance * 2.1 - t * 30) % 2600 + 2600) % 2600;
    const p = 1 - cycle / 2600;
    const cx = ((i * 349.7) % W) - f.x * 160 * p;
    const cy = 430 + ((i * 61) % 190) + p * 70 - f.y * 30;
    const rx = 70 + p * 190, ry = 13 + p * 26;
    ctx.fillStyle = `rgba(230,244,255,${0.1 + p * 0.24})`;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + rx * 0.4, cy - ry * 0.5, rx * 0.55, ry * 0.8, 0, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}

// Speed streaks: FOV feel — longer and brighter as throttle rises.
export function drawSpeedStreaks(ctx, f, t) {
  const amt = Math.max(0, (f.throttle - 0.35)) * (f.speed / 420);
  if (amt < 0.04) return;
  ctx.save();
  ctx.strokeStyle = "rgba(190,235,255,.85)"; ctx.lineCap = "round";
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * 6.29 + ((i * 37) % 10) / 22;
    const cycle = ((i * 271 - f.distance * 3.4) % 900 + 900) % 900;
    const p = cycle / 900;
    const r0 = 190 + p * 520, len = (26 + amt * 130) * p;
    const cx = W / 2 - f.x * 60, cy = 350 - f.y * 30;
    ctx.globalAlpha = amt * p * 0.85;
    ctx.lineWidth = 1.5 + p * 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.62);
    ctx.lineTo(cx + Math.cos(a) * (r0 + len), cy + Math.sin(a) * (r0 + len) * 0.62);
    ctx.stroke();
  }
  ctx.restore();
}

// Landing pad / crash site marker for readable sortie endings.
export function drawLandingPad(ctx, f, t, crashed) {
  ctx.save();
  const cx = W / 2 - f.x * 60, cy = 560;
  ctx.fillStyle = crashed ? "#3d1420" : "#0f3527";
  ctx.strokeStyle = crashed ? "#ff5c7a" : "#7dff9a"; ctx.lineWidth = 5;
  ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 22;
  ctx.beginPath(); ctx.ellipse(cx, cy, 300, 62, 0, 0, 6.29); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, cy, 190, 38, 0, 0, 6.29); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 34px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(crashed ? "✕ CRASH SITE" : "H  LANDING PAD", cx, cy + 12);
  if (crashed) { // smoke columns
    for (let i = 0; i < 8; i++) {
      const py = cy - 30 - ((t * 46 + i * 34) % 190);
      ctx.fillStyle = `rgba(60,64,78,${0.5 - (cy - py) / 420})`;
      ctx.beginPath(); ctx.arc(cx - 90 + i * 26 + Math.sin(t * 2 + i) * 12, py, 20 + i * 3, 0, 6.29); ctx.fill();
    }
  }
  ctx.restore();
}

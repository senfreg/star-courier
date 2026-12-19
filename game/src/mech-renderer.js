// The KESTREL-9 courier mech from the chase camera: behind and above,
// looking down its back toward the ring ahead. We see the built structure —
// wing backpack with panel seams and rivets, parcel crate strapped on the
// back, shoulder armour, leg thrusters with live flame, blinking nav lights
// and a lit status strip. Original design, teal courier livery, orange trim.

function plate(ctx, pts, fill, stroke) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
}

function seam(ctx, x1, y1, x2, y2) {
  ctx.strokeStyle = "rgba(6,32,44,.65)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function rivets(ctx, pts) {
  ctx.fillStyle = "rgba(220,245,255,.85)";
  for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.29); ctx.fill(); }
}

export function drawMech(ctx, cx, cy, scale, bank, pitch, throttle, t, boost, hull = 100) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(bank * 0.62); // banked turn reads instantly
  // Slight foreshortening when pitching: camera above, mech below centre.
  ctx.scale(scale, scale * (0.94 - Math.abs(pitch) * 0.1));
  ctx.translate(0, Math.sin(t * 3.1) * 4);

  // Thruster flames streaming toward camera (down-frame), length = throttle.
  for (const side of [-1, 1]) {
    const fl = (64 + throttle * 150) * (boost ? 1.55 : 1) * (1 + Math.sin(t * 31 + side) * 0.15);
    const fg = ctx.createLinearGradient(0, 132, 0, 132 + fl);
    fg.addColorStop(0, "rgba(255,255,255,.95)"); fg.addColorStop(0.25, "rgba(92,225,255,.92)");
    fg.addColorStop(0.65, "rgba(255,150,60,.78)"); fg.addColorStop(1, "rgba(255,80,40,0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(side * 58 - 26, 130); ctx.lineTo(side * 58 + 26, 130); ctx.lineTo(side * 58, 132 + fl);
    ctx.closePath(); ctx.fill();
    // Exhaust particles shed with speed.
    ctx.fillStyle = "rgba(174,244,255,.8)";
    for (let i = 0; i < 5; i++) {
      const py = 140 + ((t * 420 + i * 47 + side * 20) % 130);
      ctx.globalAlpha = Math.max(0, 0.8 - (py - 140) / 160);
      ctx.beginPath(); ctx.arc(side * 58 + Math.sin(t * 9 + i) * 9, py, 3.5, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Swept wing backpack (the big silhouette), panelled and riveted.
  for (const side of [-1, 1]) {
    plate(ctx, [[side * 52, -78], [side * 252, -150], [side * 268, -96], [side * 88, -8]], "#14586b", "#082a3a");
    plate(ctx, [[side * 84, -74], [side * 238, -134], [side * 248, -104], [side * 108, -34]], "#1d7d96");
    plate(ctx, [[side * 150, -104], [side * 252, -150], [side * 262, -122], [side * 168, -70]], "#ff8c3b");
    seam(ctx, side * 96, -66, side * 236, -126);
    seam(ctx, side * 110, -38, side * 244, -102);
    rivets(ctx, [[side * 100, -70], [side * 160, -96], [side * 220, -122], [side * 120, -40], [side * 200, -84]]);
    // Wingtip nav light: red left, green right, blinking.
    const on = Math.sin(t * 4 + (side < 0 ? 0 : 1.6)) > -0.25;
    ctx.fillStyle = on ? (side < 0 ? "#ff5c7a" : "#7dff9a") : "#33404f";
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = on ? 20 : 0;
    ctx.beginPath(); ctx.arc(side * 258, -122, 9, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
  }

  // Legs trailing below, thruster bells and armour seams.
  for (const side of [-1, 1]) {
    plate(ctx, [[side * 30, 44], [side * 84, 44], [side * 92, 112], [side * 38, 112]], "#175e75", "#082a3a");
    plate(ctx, [[side * 38, 80], [side * 86, 80], [side * 90, 108], [side * 42, 108]], "#ff8c3b");
    seam(ctx, side * 36, 62, side * 88, 62);
    plate(ctx, [[side * 34, 110], [side * 90, 110], [side * 98, 140], [side * 26, 140]], "#2b3448", "#141a29");
    ctx.fillStyle = "#0d2136";
    ctx.beginPath(); ctx.ellipse(side * 58, 138, 24, 8, 0, 0, 6.29); ctx.fill();
  }

  // Back torso: broad armoured back, spine channel, lit status strip.
  plate(ctx, [[-98, -104], [98, -104], [84, 56], [-84, 56]], "#1d7d96", "#082a3a");
  plate(ctx, [[-98, -104], [98, -104], [92, -52], [-92, -52]], "#27a3c2");
  seam(ctx, -92, -52, 92, -52); seam(ctx, -88, 6, 88, 6); seam(ctx, -84, 40, 84, 40);
  plate(ctx, [[-16, -104], [16, -104], [13, 56], [-13, 56]], "#14586b");
  rivets(ctx, [[-84, -92], [84, -92], [-80, -20], [80, -20], [-74, 48], [74, 48]]);
  // Lit status strip: segments chase with throttle, red when hull is low.
  for (let i = 0; i < 7; i++) {
    const lit = hull < 30 ? Math.sin(t * 8) > 0 : i / 7 < throttle + 0.15;
    ctx.fillStyle = hull < 30 ? "#ff5c7a" : i < 5 ? "#7dff9a" : "#ffd75c";
    ctx.globalAlpha = lit ? 1 : 0.22;
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = lit ? 12 : 0;
    ctx.fillRect(-8, -96 + i * 20, 16, 12);
  }
  ctx.globalAlpha = 1; ctx.shadowBlur = 0;

  // Shoulder armour and arms swept back along the body.
  for (const side of [-1, 1]) {
    plate(ctx, [[side * 90, -112], [side * 166, -94], [side * 158, -24], [side * 92, -36]], "#175e75", "#082a3a");
    plate(ctx, [[side * 102, -104], [side * 154, -90], [side * 150, -68], [side * 100, -80]], "#ff8c3b");
    seam(ctx, side * 98, -60, side * 156, -48);
    plate(ctx, [[side * 146, -30], [side * 108, 34], [side * 80, 20], [side * 112, -44]], "#14586b", "#082a3a");
    ctx.fillStyle = "#2b3448";
    ctx.beginPath(); ctx.arc(side * 92, 30, 16, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#082a3a"; ctx.lineWidth = 3; ctx.stroke();
  }

  // Parcel crate strapped on the back — the delivery, centre-frame.
  ctx.shadowColor = "#ffd75c"; ctx.shadowBlur = 24;
  plate(ctx, [[-66, -44], [66, -44], [66, 30], [-66, 30]], "#8a5a24", "#5c3a12");
  ctx.shadowBlur = 0;
  plate(ctx, [[-66, -44], [66, -44], [66, -24], [-66, -24]], "#b57e35");
  ctx.fillStyle = "#ffd75c"; ctx.fillRect(-7, -44, 14, 74); ctx.fillRect(-66, -12, 132, 12);
  ctx.fillStyle = "#3a2c14";
  ctx.fillRect(-66, -44, 10, 74); ctx.fillRect(56, -44, 10, 74); // straps
  ctx.fillStyle = "#fff7dd"; ctx.font = "800 20px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("PARCEL", 0, 22);
  ctx.fillStyle = "#5c3a12"; ctx.font = "800 14px system-ui, sans-serif";
  ctx.fillText("KESTREL POST", 0, -28);

  // Back of the helmet: crown plate, rear light bar, antenna.
  plate(ctx, [[-42, -176], [42, -176], [50, -108], [-50, -108]], "#1d7d96", "#082a3a");
  plate(ctx, [[-42, -176], [42, -176], [45, -152], [-45, -152]], "#ff8c3b");
  seam(ctx, -46, -132, 46, -132);
  ctx.shadowColor = "#5ce1ff"; ctx.shadowBlur = 16;
  ctx.fillStyle = "#aef4ff"; ctx.fillRect(-30, -126, 60, 9); // rear light bar, lit
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#9fd8ff"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(32, -176); ctx.lineTo(56, -230); ctx.stroke();
  ctx.fillStyle = Math.sin(t * 4) > 0 ? "#ff5c7a" : "#7a2436";
  ctx.shadowColor = "#ff5c7a"; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(56, -232, 7, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
  ctx.restore();
}

// Input: keyboard + mouse steering, low latency, no smoothing lag.
export function attachInput(game, onAction) {
  const keys = game.keys;
  addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === " ") { e.preventDefault(); onAction("beam"); }
    if (e.key === "Enter") onAction("confirm");
    if (["1", "2", "3"].includes(e.key)) onAction("lane" + e.key);
    if (e.key.toLowerCase() === "q") onAction("lanePrev");
    if (e.key.toLowerCase() === "e") onAction("laneNext");
    if (["c", "v"].includes(e.key.toLowerCase())) onAction("view");
  });
  addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
  addEventListener("pointermove", (e) => {
    game.mouse.x = e.clientX / innerWidth * 1280;
    game.mouse.y = e.clientY / innerHeight * 720;
    game.mouse.active = true;
  });
  addEventListener("pointerdown", () => onAction("beam"));
}
export function steer(game) {
  const k = game.keys, f = game.flight;
  let turn = 0, climb = 0;
  if (k.arrowleft || k.a) turn -= 1;
  if (k.arrowright || k.d) turn += 1;
  if (k.arrowup || k.w) climb -= 1;
  if (k.arrowdown || k.s) climb += 1;
  if (game.mouse.active && !turn && !climb) {
    turn = Math.max(-1, Math.min(1, (game.mouse.x - f.x) / 220));
    climb = Math.max(-1, Math.min(1, (game.mouse.y - f.y) / 220));
  }
  return { turn, climb, boost: !!k.shift, brake: !!k.control };
}

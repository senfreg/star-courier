// Keyboard and mouse flight controls: steer, pitch, throttle, boost.
export function createInput(canvas) {
  const keys = new Set();
  const state = { steer: 0, pitch: 0, throttleUp: false, throttleDown: false, boost: false, confirm: false, mouseX: null, mouseY: null };
  addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    if (e.code === "Enter" || e.code === "Space") state.confirm = true;
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    state.mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.mouseY = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  canvas.addEventListener("pointerdown", () => { state.confirm = true; state.boost = true; });
  addEventListener("pointerup", () => { state.boost = false; });
  return {
    state,
    poll() {
      state.steer = (keys.has("ArrowRight") || keys.has("KeyD") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("KeyA") ? 1 : 0);
      state.pitch = (keys.has("ArrowUp") || keys.has("KeyW") ? 1 : 0) - (keys.has("ArrowDown") || keys.has("KeyS") ? 1 : 0);
      if (state.steer === 0 && state.mouseX !== null && Math.abs(state.mouseX) > 0.12) state.steer = state.mouseX;
      if (state.pitch === 0 && state.mouseY !== null && Math.abs(state.mouseY) > 0.12) state.pitch = -state.mouseY;
      state.throttleUp = keys.has("ShiftLeft") || keys.has("ShiftRight") || keys.has("Equal");
      state.throttleDown = keys.has("ControlLeft") || keys.has("Minus");
      state.boost = state.boost || keys.has("Space");
      const c = state.confirm; state.confirm = false;
      return { ...state, confirm: c };
    },
  };
}

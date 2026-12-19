// Screenshot staging: poses genuine game states (same renderer, same HUD)
// so the cover shows the climax — mech centred, ring ahead, instruments lit.

export function stageShot(game, shot, startMission, say) {
  if (shot === "title") {
    startMission(0, false);
    game.screen = "title";
    pose(game, { lane: 1, distance: 500, throttle: 0.72, bank: 0.22, x: 0.1 });
  } else if (shot === "belt") {
    startMission(1, false);
    game.screen = "fly";
    pose(game, { lane: 0, distance: 2350, throttle: 0.88, bank: -0.38, x: -0.18, fuel: 68, hull: 86 });
    game.delivered = 3; game.score = 2140; game.timeLeft = 47;
    say("BELT RUN — TRIPLE PAY IN THE ROCKS", 999);
  } else if (shot === "result") {
    startMission(3, false);
    game.screen = "result"; game.won = true; game.endKind = "landed";
    pose(game, { lane: 2, distance: 9000, throttle: 0.32, bank: 0.08, fuel: 34, hull: 72, y: -0.2 });
    game.delivered = 12; game.score = 9860; game.bestBonus = 940; game.timeLeft = 18;
  } else {
    // Cover: chase view behind-above, target ring big in the midground
    // ahead of the mech, city and clouds below, instruments lit.
    startMission(0, false);
    game.screen = "fly";
    const ring = game.route.rings[2];
    game.route.rings[0].done = true; game.route.rings[1].done = true;
    ring.lane = 1; ring.x = 0.22; ring.y = 0.62;
    game.route.rings.forEach((r, i) => { if (i > 2) r.at += 7000; });
    pose(game, {
      lane: 1, distance: ring.at - 880, throttle: 0.86,
      bank: 0.34, x: -0.06, y: 0.05, fuel: 76, hull: 94,
    });
    game.cam.x = game.flight.x; game.cam.y = game.flight.y; game.cam.zoom = 1.04;
    game.delivered = 2; game.score = 1280; game.timeLeft = 52;
    say("PARCEL DELIVERED +420 BONUS", 999);
  }
}

function pose(game, p) {
  Object.assign(game.flight, p);
  game.flight.speed = 90 + game.flight.throttle * 260;
  game.flight.heading = 42 + game.flight.bank * 30;
}

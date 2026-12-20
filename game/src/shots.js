// Screenshot staging: poses genuine game states (same renderer, same HUD)
// so each frame proves a criterion — cover climax, three lane jobs,
// belt cleanup under fire, readable landed ending.
export function stageShot(game, shot, startMission, say) {
  game.t = 2.4; game.gatePhase = 200;
  if (shot === "title") {
    startMission(0); game.screen = "title";
    pose(game, { lane: 1, spd: 612, bank: .1, fuel: 88, hull: 96 });
    game.cleared = 0;
  } else if (shot === "cockpit") {
    startMission(1); game.screen = "fly"; game.view = "cockpit";
    pose(game, { lane: 0, spd: 688, bank: -.12, fuel: 68, hull: 86, x: 640 });
    game.cleared = 7; game.score = 2140; game.timeLeft = 47;
    game.beam = 12;
    game.beamTarget = game.field.debris[0];
    say("ROCK ZAPPED +450 x3", 999);
  } else if (shot === "belt") {
    startMission(1); game.screen = "fly";
    pose(game, { lane: 0, spd: 688, bank: -.16, fuel: 68, hull: 86, x: 560 });
    game.cleared = 7; game.score = 2140; game.timeLeft = 47;
    game.beam = 12;
    game.beamTarget = game.field.debris[0];
    say("ROCK ZAPPED +450 x3", 999);
  } else if (shot === "result") {
    startMission(3); game.screen = "result";
    game.won = true; game.endKind = "landed";
    pose(game, { lane: 2, spd: 430, bank: .04, fuel: 34, hull: 72, y: 470 });
    game.cleared = 16; game.score = 9860; game.bestBonus = 940; game.timeLeft = 18;
  } else { // cover: ship centred, ring ahead, beam on junk, gauges lit
    startMission(0); game.screen = "fly";
    pose(game, { lane: 1, spd: 612, bank: 0, fuel: 68, hull: 86 });
    game.cleared = 9; game.score = 1840; game.timeLeft = 52;
    game.beam = 12;
    game.beamTarget = game.field.debris
      .filter((d) => !d.hit).sort((a, b) => a.z - b.z)[0];
    say("+1 CLEARED", 999);
  }
}
function pose(game, p) {
  Object.assign(game.flight, p);
  game.flight.alt = [3200, 2100, 900][game.flight.lane] + 380;
  game.flight.hdg = 74;
}

# Starlane Sweeper

Entry for the make.fun bounty
[Make the best flight game](https://make.fun/c/best-flight-game-20261219-1200).

![make.fun bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)
![rank](https://make.fun/badge/best-flight-game-20261219-1200/senfreg/star-courier/rank.svg)
![reward](https://make.fun/badge/best-flight-game-20261219-1200/senfreg/star-courier/reward.svg)

One concept throughout: starlane cleanup. From a chase camera behind and
above the original KESTREL-9 sweeper ship — or from the pilot's own
cockpit seat, canopy pillars, lit dashboard MFDs, stick and throttle in
frame (press C to toggle) — clear rocks and space junk
from three starlanes, each a different job — asteroid belt (zap rocks
up close, pay x3), station ring (timed sweep), deep lane (tractor
precision). 3 lanes, 48 debris, 12 asteroid fields, 4 missions.
Everything streams far to near along the lane in true depth: planet
with ring, nebula, unordered asteroids, scanner-bracketed junk.

- **Complete flight game**: chase and cockpit views, recognisable space terrain
  (ringed planet, station lane gates, asteroid field), the built ship
  in frame — wing panels, seams, collector pods — with lit enlarged
  instruments, a big cleanup ring ahead, ALT / SPD / HDG always on HUD.
- **Fun and depth**: throttle answers at once (engine glow, FOV, star
  streaks), banked turns, three different lane jobs, fuel burn vs lane
  hops and hull damage turning each sortie into decisions.
- **Feel and polish**: smoothed chase camera that never fights the
  pilot, readable cleared / strike states, green LANDED vs red CRASHED
  endings, procedural cockpit audio.
- **Look and originality**: original ship, livery, names and art;
  planet, nebula and lane in one sci-fi style.
- **Structure**: source split by single responsibility under `game/src/`
  (flight model, world generation, space renderer, ship renderer, HUD,
  screens, input, sound).

Play offline: serve this directory statically and open `game/index.html`,
or run `node serve.ts` and open http://localhost:8080. Controls: arrows /
WASD steer and climb, SHIFT throttle up, CTRL throttle down, SPACE
zap/tractor, Q/E or 1/2/3 change lane, C cockpit/chase view, mouse
steers too, ENTER confirms.

MIT licensed. No network requests; no libraries.

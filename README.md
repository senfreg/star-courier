# Star Courier: Mech Delivery

Entry for the make.fun bounty
[Make the best flight game](https://make.fun/c/best-flight-game-20261219-1200).

![make.fun bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)
![rank](https://make.fun/badge/best-flight-game-20261219-1200/senfreg/star-courier/rank.svg)
![reward](https://make.fun/badge/best-flight-game-20261219-1200/senfreg/star-courier/reward.svg)

One concept throughout: mech delivery. From a chase camera behind and
above the KESTREL-9 courier mech, fly parcels through glowing target
rings across three sky lanes, each a different job — asteroid belt
(thread the rocks, pay x3), station ring (timed express), atmosphere
(low precision gates over the city). 3 sky lanes, 36 parcels, 36 delivery
rings, 4 missions.

- **Complete flight game**: chase view over recognisable terrain (city
  towers and street grid, cloud layer, station ring, planet), the mech's
  built back in frame — wing backpack, panel seams, parcel crate — with
  lit instruments, a big target ring ahead, ALT / SPD / HDG always on HUD.
- **Fun and depth**: throttle answers at once (speed streaks, FOV, flame),
  banked turns, three different lane jobs, urgent parcels, fuel burn vs
  depot detours and hull damage turning each sortie into decisions.
- **Feel and polish**: smoothed chase camera that never fights the pilot,
  readable delivery / miss / strike states, green LANDED pad vs red
  CRASHED endings, procedural cockpit audio.
- **Look and originality**: original mech, livery, names and art; terrain,
  station ring and sky in one style.
- **Structure**: source split by single responsibility under `game/src/`
  (flight model, world generation, terrain renderer, mech renderer, HUD,
  screens, input, sound).

Play offline: serve this directory statically and open `game/index.html`,
or run `node serve.ts` and open http://localhost:8080. Controls: arrows /
WASD steer and climb, SHIFT throttle up, CTRL throttle down, SPACE boost,
mouse steers too, ENTER confirms.

MIT licensed. No network requests; no libraries.
